/* 邀请积分（server/points-core.js + repo-d1.js 的 SQL + auth-core 的接入）：真 SQLite 内存库，node 直跑。 */
'use strict'
var fs = require('fs')
var path = require('path')
var DatabaseSync = require('node:sqlite').DatabaseSync
var bad = 0
function check(name, cond, extra) {
  if (cond) console.log('✓', name)
  else { bad++; console.log('✗', name, extra === undefined ? '' : JSON.stringify(extra)) }
}
function d1(db) {
  function stmt(sql, args) {
    return {
      bind: function () { return stmt(sql, Array.prototype.slice.call(arguments)) },
      run: async function () { return this._run() },
      _run: function () { var q = db.prepare(sql); return { meta: { changes: Number(q.run.apply(q, args || []).changes) } } },
      first: async function () { var q = db.prepare(sql); return q.get.apply(q, args || []) || null },
      all: async function () { var q = db.prepare(sql); return { results: q.all.apply(q, args || []) } }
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
var read = function (f) { return fs.readFileSync(path.join(__dirname, f), 'utf8') }

Promise.all([import('../server/repo-d1.js'), import('../server/auth-core.js'), import('../server/points-core.js'), import('../server/admin-core.js'), import('../server/session.js')]).then(async function (m) {
  var A = m[1], P = m[2], ADM = m[3], S = m[4], DAY = 86400000, HOUR = 3600000
  var T = Date.parse('2026-12-25T02:00:00Z') /* 北京 10 点 */
  var PW = 'a'.repeat(64)
  var db, R
  function fresh() { db = new DatabaseSync(':memory:'); db.exec(read('../server/schema.sql')); R = m[0].repo(d1(db)) }
  var one = function (sql) { return db.prepare(sql).get() }
  var ses = function (u) { return { uid: u.id, pwver: u.pwver } }
  async function signup(email, t, opts, ctx) {
    db.exec('DELETE FROM limits WHERE kind LIKE \'mail%\'')
    var r = await A.register(R, t, Object.assign({ email: email, password: PW }, opts), ctx)
    return r
  }
  async function join(email, t, opts, ctx) {
    var r = await signup(email, t, opts, ctx)
    if (r.status !== 200) return r
    var v = await A.verify(R, t + 1000, { email: email, code: r.dev.code })
    return Object.assign(await R.userByEmail(email), { _v: v })
  }
  var n = 0
  function push(u, t, mod, key) {
    n++
    return A.dataPush(R, u.id, [{ key: key || 'sumsum:sheet:v1:p' + n, value: JSON.stringify({ id: 'p' + n, module: mod || 'kousuan' }), updated_at: t }], t)
  }
  var ref = function (u) { return R.refGet(u.id) }
  async function use2(u, t) { await push(u, t); return push(u, t + DAY) }

  /* 小件 */
  check('推荐码规整', P.normRef(' qx7m-3k ') === 'QX7M3K' && !P.normRef('QX7M3') && !P.normRef('QX7M30') && !P.normRef('K7M2QF9W') && !P.normRef(null))
  check('北京日期：零点前后', P.bjDay(Date.parse('2026-12-25T15:59:59Z')) === '2026-12-25' && P.bjDay(Date.parse('2026-12-25T16:00:00Z')) === '2026-12-26')
  check('邮箱打码', P.maskEmail('lily@qq.com') === 'li***@qq.com' && P.maskEmail('ab@qq.com') === 'a***@qq.com' && P.maskEmail('') === '***')

  /* 主流程 */
  fresh()
  var a = await join('a@qq.com', T - 30 * DAY)
  var sa = (await P.summary(R, ses(a), T)).body
  check('邀请页：有 6 位推荐码、0 分', P.normRef(sa.code) === sa.code && sa.points === 0 && sa.link.endsWith('?r=' + sa.code) && !sa.friends.length, sa)
  check('推荐码固定不变', (await P.summary(R, ses(a), T)).body.code === sa.code)
  check('没登录看不了、换不了', (await P.summary(R, null, T)).status === 401 && (await P.redeemPoints(R, null, T, {})).status === 401)
  var b = await join('b@qq.com', T, { invite: sa.code.toLowerCase() })
  check('填推荐码注册：体验 14 天', b.full_until === T + 1000 + 14 * DAY && b._v.body.trial === true, b)
  check('记下邀请人、等着用', (await ref(b)).inviter === a.id && (await ref(b)).status === 'pending' && (await ref(b)).verified_at === T + 1000)
  await A.dataPush(R, b.id, [{ key: 'sumsum:settings:v1', value: '{}', updated_at: T }], T + HOUR)
  await push(b, T + HOUR, 'shudu')
  check('只改设置、只打游戏：不算用过', !(await ref(b)).day1)
  await push(b, T + HOUR)
  await push(b, T + 2 * HOUR, 'aoshu')
  check('同一天打几张只算一天', (await ref(b)).day1 === '2026-12-25' && !(await ref(b)).day2 && (await R.pointsBalance(a.id)) === 0)
  check('邀请页：用了 1 天', (await P.summary(R, ses(a), T + DAY)).body.friends[0].days === 1)
  await A.dataPush(R, b.id, [{ key: 'sumsum:sheet:v1:p' + n, value: '{"module":"kousuan"}', updated_at: 5 }], T + DAY)
  check('没真正写进去的旧记录：不算一天', !(await ref(b)).day2)
  var p2 = await push(b, T + DAY, 'pinyin', 'sumsum:kid2:sheet:v1:zz')
  check('第二天（二宝的纸也算）：到账 200', (await R.pointsBalance(a.id)) === 200 && (await ref(b)).status === 'credited')
  check('给邀请人发信，写还差多少，朋友邮箱打码', p2.mail && p2.mail.to === 'a@qq.com' && /800 分/.test(p2.mail.text) && !/b@qq/.test(p2.mail.text), p2.mail)
  check('同步返回照旧', p2.status === 200 && p2.body.ok && p2.body.applied === 1)
  await push(b, T + 2 * DAY)
  check('以后再用不重复给分', (await R.pointsBalance(a.id)) === 200)

  /* 跨北京零点 */
  var c = await join('c@qq.com', T, {}, { ref: sa.code })
  var night = Date.parse('2026-12-25T15:59:00Z')
  await push(c, night); await push(c, night + 2 * 60000)
  check('链接带来的也认；跨北京零点算两天', (await ref(c)).status === 'credited')

  /* 注册框里的码 */
  check('推荐码写错：422，不注册', (await signup('x@qq.com', T, { invite: 'ZZZZZZ' })).status === 422 && !(await R.userByEmail('x@qq.com')))
  check('链接里的码是坏的：照常注册', (await join('x@qq.com', T, {}, { ref: 'ZZZZZZ' })).full_until === T + 1000 + 7 * DAY)
  await R.inviteInsert({ id: 'v1', code: 'K7M2QF9W', note: '', created_at: T })
  var both = await join('both@qq.com', T, { invite: 'K7M2-QF9W' }, { ref: sa.code })
  check('同时带会员邀请码：一年，不另加体验，推荐照记', both.full_until === T + 1000 + 365 * DAY && (await ref(both)).status === 'pending' && both._v.body.trial === false, both)
  var r1 = await signup('re@qq.com', T, {}, { ref: sa.code })
  var other = await join('other@qq.com', T - 20 * DAY)
  var oc = (await P.summary(R, ses(other), T)).body.code
  await signup('re@qq.com', T + HOUR, { invite: oc })
  check('没验证就重新注册：以最后一次填的为准', r1.status === 200 && (await ref(await R.userByEmail('re@qq.com'))).inviter === other.id)
  await R.purgeUnverified(T + 60 * HOUR, T + 60 * HOUR)
  check('48 小时没验证：账号和推荐一起清', !(await R.userByEmail('re@qq.com')) && !one("SELECT 1 FROM referrals WHERE inviter='" + other.id + "'"))

  /* 不算的几种：照常注册，体验一样 14 天 */
  var s1 = await join('s1@qq.com', T, { invite: sa.code }, { seen: ['zzz', a.id] })
  check('同一浏览器登录过邀请人：不算，朋友看不出来', (await ref(s1)).status === 'rejected' && (await ref(s1)).reason === 'browser' && s1.full_until === T + 1000 + 14 * DAY)
  await use2(s1, T + HOUR)
  check('不算的用了也不给分', (await R.pointsBalance(a.id)) === 400)
  var gm = await join('mom.a@gmail.com', T - 30 * DAY)
  var gc = (await P.summary(R, ses(gm), T)).body.code
  check('邮箱换写法：不算', (await ref(await join('moma+2@gmail.com', T, { invite: gc }))).reason === 'email')
  var d = await join('d@qq.com', T)
  await R.deleteUser(d.id)
  check('删号重来：不算', (await ref(await join('d@qq.com', T + HOUR, { invite: sa.code }))).reason === 'again')
  var fr = (await P.summary(R, ses(a), T)).body.friends.filter(function (x) { return x.state === 'no' })
  check('邀请人只看到没算，看不到原因', fr.length === 2 && fr.every(function (x) { return !('reason' in x) }), fr)
  await R.setBanned(other.id, 1)
  check('邀请人停用：码不认', (await signup('y@qq.com', T, { invite: oc })).status === 422)

  /* 过期 */
  var e = await join('e@qq.com', T, { invite: sa.code })
  await push(e, T + HOUR)
  await push(e, T + 15 * DAY)
  check('超过 14 天才用第二天：过期，不给分', (await ref(e)).status === 'expired' && (await R.pointsBalance(a.id)) === 400)
  var e2 = await join('e2@qq.com', T, { invite: sa.code })
  await P.summary(R, ses(a), T + 20 * DAY)
  check('看邀请页时顺带把过期的改掉', (await ref(e2)).status === 'expired')

  /* 谷歌 */
  await A.googleLogin(R, T, { email: 'g@gmail.com' }, { ref: sa.code })
  var g = await R.userByEmail('g@gmail.com')
  check('谷歌注册：认推荐码、14 天', g.full_until === T + 14 * DAY && (await ref(g)).verified_at === T, g)
  await A.googleLogin(R, T + DAY, { email: 'other2@gmail.com' }, {})
  var g2 = await R.userByEmail('other2@gmail.com')
  await A.googleLogin(R, T + DAY, { email: 'other2@gmail.com' }, { ref: sa.code })
  check('谷歌登录老账号：不会补上邀请人', g2.full_until === T + 8 * DAY && !(await ref(g2)))

  /* 忘记密码完成验证 */
  await signup('f@qq.com', T, { invite: sa.code })
  db.exec("DELETE FROM limits WHERE kind LIKE 'mail%'")
  var fg = await A.forgot(R, T + 1, { email: 'f@qq.com' })
  await A.reset(R, T + 2, { email: 'f@qq.com', code: fg.dev.code, password: PW })
  var f = await R.userByEmail('f@qq.com')
  check('没验证就走忘记密码：体验、推荐照样生效', f.verified === 1 && f.full_until === T + 2 + 14 * DAY && (await ref(f)).verified_at === T + 2, f)

  /* 补填 */
  var h = await join('h@qq.com', T)
  var bind = function (u, code, t, ctx) { return A.redeemInvite(R, ses(u), t, { invite: code }, ctx) }
  var hc = (await P.summary(R, ses(h), T)).body.code
  check('补填自己的码：不行', (await bind(h, hc, T + DAY)).status === 422)
  var hb = await bind(h, sa.code, T + DAY)
  check('7 天内补填：加 7 天', hb.status === 200 && hb.body.days === 7 && hb.body.full_until === h.full_until + 7 * DAY && hb.body.trial === true, hb)
  check('再填：不行，不再加', (await bind(h, gc, T + DAY)).status === 409 && (await R.userById(h.id)).full_until === h.full_until + 7 * DAY)
  check('邀请人不能反过来填朋友的码', (await bind(gm, hc, T)).status === 409)
  var h2 = await join('h2@qq.com', T)
  check('注册超过 7 天：不能补填', (await bind(h2, sa.code, T + 8 * DAY)).status === 409 && !(await ref(h2)))
  await use2(h, T + 2 * DAY)
  check('补填的用两天也到账', (await ref(h)).status === 'credited' && (await R.pointsBalance(a.id)) === 600)
  var h3 = await join('h3@qq.com', T)
  check('补填：同一浏览器照样不算', (await bind(h3, sa.code, T + HOUR, { seen: [a.id] })).status === 200 && (await ref(h3)).reason === 'browser')

  /* 兑换 */
  var id = function (k) { return String(k).padStart(32, '0') }
  var no = await P.redeemPoints(R, ses(a), T, { id: id(1) })
  check('不够 1000：不给换，说差多少', no.status === 409 && /400 分/.test(no.body.error) && (await R.pointsBalance(a.id)) === 600, no)
  function give(u, k, t) { for (var i = 0; i < k; i++) db.prepare("INSERT INTO points(id,uid,delta,kind,ref,created_at) VALUES(?,?,200,'invite',?,?)").run('t' + (++n), u.id, 'tt' + n, t || T) }
  give(a, 2)
  var au = (await R.userById(a.id)).full_until
  var two = await Promise.all([P.redeemPoints(R, ses(a), T, { id: id(1) }), P.redeemPoints(R, ses(a), T, { id: id(1) }), P.redeemPoints(R, ses(a), T, { id: id(2) })])
  check('连点、两台设备同时换：只成功一次', (await R.pointsBalance(a.id)) === 0 && two[0].status === 200 && two[1].status === 200 && two[2].status === 409, two.map(function (x) { return x.status }))
  check('过期的从今天算一年，仍不是永久', au < T && (await R.userById(a.id)).full_until === T + 365 * DAY && (await R.userById(a.id)).plan === 'free', [au, T])
  check('同一编号重试：算成功，不再扣', (await P.redeemPoints(R, ses(a), T + 9, { id: id(1) })).status === 200 && (await R.userById(a.id)).full_until === T + 365 * DAY)
  check('编号乱写：422', (await P.redeemPoints(R, ses(a), T, { id: "'x" })).status === 422 && (await P.redeemPoints(R, ses(a), T, null)).status === 422)
  give(a, 10)
  check('没到期接着加', (await P.redeemPoints(R, ses(a), T + DAY, { id: id(3) })).status === 200 && (await R.userById(a.id)).full_until === T + 730 * DAY)
  var third = await P.redeemPoints(R, ses(a), T + 2 * DAY, { id: id(4) })
  check('一年里第 3 次：不给换，分还在', third.status === 409 && /最多换 2 次/.test(third.body.error) && (await R.pointsBalance(a.id)) === 1000, third)
  check('告诉哪天能再换', (await P.summary(R, ses(a), T + 2 * DAY)).body.next_at === T + 365 * DAY)
  check('满一年后又能换', (await P.redeemPoints(R, ses(a), T + 366 * DAY, { id: id(4) })).status === 200)
  await R.setBanned(gm.id, 1); give(gm, 5)
  check('停用的账号不能换', (await P.redeemPoints(R, ses(gm), T, { id: id(5) })).status === 401)

  /* 永久会员 */
  var v = await join('v@qq.com', T - 30 * DAY); await R.setPlan(v.id, 'full'); v = await R.userById(v.id); give(v, 5)
  var vr = await P.redeemPoints(R, ses(v), T, { id: id(6) })
  var vc = vr.body.log[0]
  check('永久会员：换到一张一年的邀请码', vr.status === 200 && vr.body.forever && /^[A-Z2-9]{8}$/.test(vc.code) && !vc.used && vr.body.points === 0 && (await R.inviteGetByCode(vc.code)).days === 365, vr.body)
  var w = await join('w@qq.com', T, { invite: vc.code })
  check('码给朋友能用，积分页标用掉了', w.full_until === T + 1000 + 365 * DAY && (await P.summary(R, ses(v), T)).body.log[0].used)

  /* 后台 */
  var q = await join('q@qq.com', T, { invite: (await P.summary(R, ses(v), T)).body.code }); await use2(q, T + HOUR)
  await R.deleteUser(w.id)
  db.prepare('UPDATE users SET admin=1 WHERE id=?').run(v.id)
  check('后台：不是管理员看不了', (await ADM.adminReferrals(R, ses(a), T)).status === 403 && (await ADM.adminCancelReferral(R, ses(a), T, { invitee: q.id })).status === 403)
  var lr = (await ADM.adminReferrals(R, ses(v), T)).body
  var pv = lr.people.find(function (x) { return x.uid === v.id })
  check('后台：漏斗、每人积分、换出天数', lr.funnel.signed === lr.refs.length && lr.funnel.credited >= 4 && lr.funnel.used >= lr.funnel.credited && pv.points === 200 && pv.days === 365 && lr.days === 4 * 365, lr.funnel)
  give(v, 4); await P.redeemPoints(R, ses(v), T, { id: id(7) })
  check('后台取消：扣 200，余额可以是负的', (await ADM.adminCancelReferral(R, ses(v), T, { invitee: q.id })).status === 200 && (await R.pointsBalance(v.id)) === -200 && (await ref(q)).status === 'cancelled')
  check('再取消一次：不重复扣', (await ADM.adminCancelReferral(R, ses(v), T, { invitee: q.id })).status === 409 && (await R.pointsBalance(v.id)) === -200)
  await push(q, T + 3 * DAY)
  check('取消后再用不会又到账', (await R.pointsBalance(v.id)) === -200)
  var us = (await ADM.listUsers(R, ses(v), T)).body.users.find(function (x) { return x.id === a.id })
  check('后台用户：积分换的一年算会员，不算体验', us.member && !us.trial, us)

  /* 删号 */
  var bal = await R.pointsBalance(a.id)
  await R.deleteUser(b.id); await R.deleteUser(h3.id)
  check('朋友删号：已到账的分留着，编号换掉', (await R.pointsBalance(a.id)) === bal && !one("SELECT 1 FROM points WHERE ref='" + b.id + "'") && !(await ref(b)) && (await P.summary(R, ses(a), T)).body.friends.some(function (x) { return x.mail === '已注销的账号' && x.state === 'credited' }))
  check('朋友删号：没到账的推荐删掉', !(await ref(h3)))
  await R.deleteUser(a.id)
  check('邀请人删号：码、分、推荐都删', !one("SELECT 1 FROM refcodes WHERE uid='" + a.id + "'") && !one("SELECT 1 FROM points WHERE uid='" + a.id + "'") && !one("SELECT 1 FROM referrals WHERE inviter='" + a.id + "'"))

  /* 表还没建时：注册、同步照常 */
  fresh(); var z0 = await join('z0@qq.com', T - DAY); db.exec('DROP TABLE referrals; DROP TABLE refcodes; DROP TABLE points')
  var err = console.error; console.error = function () {}
  check('积分表坏了不影响同步', (await push(z0, T)).body.applied === 1)
  console.error = err

  /* 登录过的账号 cookie */
  var rq = function (c) { return new Request('http://x/', { headers: c ? { Cookie: c } : {} }) }
  var ck = ''
  for (var i = 1; i <= 7; i++) ck = (await S.seenCookie(rq(ck), 'k', 'u' + i)).split(';')[0]
  check('浏览器登录过的账号：最多 5 个，新的在前', (await S.readSeen(rq(ck), 'k')).join() === 'u7,u6,u5,u4,u3')
  check('改过、密钥不对的不认', !(await S.readSeen(rq(ck + '0'), 'k')).length && !(await S.readSeen(rq(ck), 'k2')).length && !(await S.readSeen(rq(''), 'k')).length)
  check('这个 cookie 不能冒充登录', (await S.verify(ck.split('=')[1], 'k', T)) === null)

  /* 迁移脚本和 schema.sql 建出来的一样 */
  var cols = function (x) { return JSON.stringify(['refcodes', 'referrals', 'points'].map(function (t) { return x.prepare('PRAGMA table_info(' + t + ')').all() })) }
  var o1 = new DatabaseSync(':memory:'), o2 = new DatabaseSync(':memory:')
  o1.exec(read('migrate-20261225-points.sql')); o2.exec(read('../server/schema.sql'))
  check('迁移脚本和 schema.sql 一致', cols(o1) === cols(o2))

  console.log(bad ? '---- 有 ' + bad + ' 条没过' : '✓ 邀请积分全部通过')
  process.exit(bad ? 1 : 0)
}).catch(function (e) { console.error(e); process.exit(1) })
