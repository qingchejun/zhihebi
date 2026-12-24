/* 邀请码开通的数据库语句：拿真的 SQLite 跑 server/repo-d1.js（内存库），node 直跑。
 * 纯逻辑在 check-invite-core.js；那边的假 repo 是手写的，SQL 写错了测不出来，所以这里单独测。 */
'use strict'
var fs = require('fs')
var path = require('path')
var DatabaseSync = require('node:sqlite').DatabaseSync

var bad = 0
function check(name, cond, extra) {
  if (cond) console.log('✓', name)
  else { bad++; console.log('✗', name, extra === undefined ? '' : JSON.stringify(extra)) }
}

/* D1 接口的最小替身：prepare().bind().run/first/all，batch = 一个事务 */
function d1(db) {
  function stmt(sql, args) {
    return {
      bind: function () { return stmt(sql, Array.prototype.slice.call(arguments)) },
      run: async function () { return this._run() },
      _run: function () { var r = db.prepare(sql).run.apply(db.prepare(sql), args || []); return { meta: { changes: Number(r.changes) } } },
      first: async function () { return db.prepare(sql).get.apply(db.prepare(sql), args || []) || null },
      all: async function () { return { results: db.prepare(sql).all.apply(db.prepare(sql), args || []) } }
    }
  }
  return {
    prepare: function (sql) { return stmt(sql) },
    batch: async function (list) {
      db.exec('BEGIN')
      try { var out = list.map(function (s) { return s._run() }); db.exec('COMMIT'); return out } catch (e) { db.exec('ROLLBACK'); throw e }
    }
  }
}

import('../server/repo-d1.js').then(async function (m) {
  var DAY = 86400000, T = 1800000000000
  var read = function (f) { return fs.readFileSync(path.join(__dirname, f), 'utf8') }
  var db = new DatabaseSync(':memory:')
  db.exec(read('../server/schema.sql'))
  var R = m.repo(d1(db))
  var user = function (id, plan, until) { return R.insertUser({ id: id, email: id + '@x.co', pw_hash: 'h', pw_salt: 's', pwver: 1, verified: 1, created_at: T, plan: plan, full_until: until || 0 }) }
  var code = async function (id, days) {
    await R.inviteInsert({ id: id, code: id, note: '', created_at: T })
    if (days != null) db.prepare('UPDATE invites SET days=? WHERE id=?').run(days, id)
  }
  var U = function (id) { return R.userById(id) }

  await user('a', 'free'); await code('c1'); await code('c2')
  check('新生成的码是 365 天', (await R.inviteGetById('c1')).days === 365)
  check('补填：开通 365 天，账号仍是 free', (await R.redeemInvite('c1', 'a', T)) === true && (await U('a')).full_until === T + 365 * DAY && (await U('a')).plan === 'free')
  check('补填：码占住、记开通时间、账号记下用的码', (await R.inviteGetById('c1')).claimed_by === 'a' && (await R.inviteGetById('c1')).activated_at === T && (await U('a')).invite_id === 'c1')
  check('同一个码再填：不加天数', (await R.redeemInvite('c1', 'a', T + 1)) === false && (await U('a')).full_until === T + 365 * DAY)
  check('没到期再填新码：接着加', (await R.redeemInvite('c2', 'a', T + DAY)) === true && (await U('a')).full_until === T + 730 * DAY)
  await user('b', 'free')
  check('别人用过的码：不给', (await R.redeemInvite('c1', 'b', T)) === false && (await U('b')).full_until === 0)
  await user('late', 'free', T - 100 * DAY); await code('c3')
  await R.redeemInvite('c3', 'late', T)
  check('早就过期的：从现在算', (await U('late')).full_until === T + 365 * DAY)

  await user('p', 'full'); await code('c4')
  check('永久会员：不耗码', (await R.redeemInvite('c4', 'p', T)) === false && !(await R.inviteGetById('c4')).claimed_by)
  await R.inviteRevoke('c4', T)
  check('作废的码：不给', (await R.redeemInvite('c4', 'b', T)) === false && (await U('b')).full_until === 0)
  await code('c5', 0)
  check('days=0 的码：永久', (await R.redeemInvite('c5', 'b', T)) === true && (await U('b')).plan === 'full')

  /* 注册带码：先占、验证后开通 */
  await user('r', 'free'); await code('c6')
  await R.inviteClaim('c6', 'r', T); await R.setInvite('r', 'c6')
  check('占着没验证：还不是会员', (await U('r')).full_until === 0 && (await U('r')).invite_id === 'c6')
  check('别人不能替他开通', (await R.inviteGrant('c6', 'b', T)) === false)
  check('验证后开通，从验证时算', (await R.inviteGrant('c6', 'r', T + 5)) === true && (await U('r')).full_until === T + 5 + 365 * DAY)
  check('重复开通只算一次', (await R.inviteGrant('c6', 'r', T + 9)) === false && (await U('r')).full_until === T + 5 + 365 * DAY)

  /* 迁移：从没有 days 列的老库升上来 */
  var old = new DatabaseSync(':memory:')
  old.exec('CREATE TABLE invites(id TEXT PRIMARY KEY, code TEXT, note TEXT, created_at INTEGER, revoked_at INTEGER, claimed_by TEXT, claimed_at INTEGER, activated_at INTEGER)')
  old.exec("INSERT INTO invites(id,activated_at) VALUES('used',1),('new',NULL)")
  old.exec(read('migrate-20261224-invite-days.sql'))
  check('迁移：用过的记永久，没用的 365 天', old.prepare("SELECT days FROM invites WHERE id='used'").get().days === 0 && old.prepare("SELECT days FROM invites WHERE id='new'").get().days === 365)

  console.log(bad ? '---- 有 ' + bad + ' 条没过' : '✓ 邀请码数据库语句全部通过')
  process.exit(bad ? 1 : 0)
}).catch(function (e) { console.error(e); process.exit(1) })
