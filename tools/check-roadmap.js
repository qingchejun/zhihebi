/* 路线图「我想要」（server/roadmap.js + roadmap.html，2026-12-23）。node 直跑。
 * 规矩：登录才能点；每个账号每项一次、能取消；只认名单里的功能；票数只有管理员能看；页面上的功能和服务端名单一致。 */
'use strict'

var fs = require('fs')
var path = require('path')
var ok = 0, bad = 0
function check(name, cond, extra) {
  if (cond) { ok++; console.log('✓', name) }
  else { bad++; console.log('✗', name, extra === undefined ? '' : JSON.stringify(extra)) }
}

function memRepo() {
  var rows = []
  var users = {
    a: { id: 'a', email: 'a@x.co', pwver: 1 },
    b: { id: 'b', email: 'b@x.co', pwver: 1 },
    boss: { id: 'boss', email: 'boss@x.co', pwver: 1, admin: 1 }
  }
  return {
    rows: rows,
    async userById(id) { return users[id] || null },
    async roadmapOf(uid) { return rows.filter(function (r) { return r.uid === uid }).map(function (r) { return r.item }) },
    async roadmapAdd(uid, item, now) {
      if (!rows.some(function (r) { return r.uid === uid && r.item === item })) rows.push({ uid: uid, item: item, created_at: now })
    },
    async roadmapRemove(uid, item) {
      for (var i = rows.length - 1; i >= 0; i--) if (rows[i].uid === uid && rows[i].item === item) rows.splice(i, 1)
    },
    async roadmapAll() { return rows.map(function (r) { return { item: r.item, uid: r.uid, email: users[r.uid].email } }) }
  }
}

import('../server/roadmap.js').then(async function (R) {
  var A = { uid: 'a', pwver: 1 }, B = { uid: 'b', pwver: 1 }, BOSS = { uid: 'boss', pwver: 1 }
  var repo = memRepo()
  var first = R.ITEMS[0].id, second = R.ITEMS[1].id

  check('没登录：查和点都是 401', (await R.myVotes(repo, null)).status === 401 && (await R.setVote(repo, null, 1, { item: first, on: true })).status === 401)
  var r = await R.setVote(repo, A, 1, { item: first, on: true })
  check('点了「我想要」→ 记下', r.status === 200 && r.body.items.join() === first, r)
  await R.setVote(repo, A, 2, { item: first, on: true })
  check('重复点只算一次', repo.rows.length === 1, repo.rows)
  await R.setVote(repo, B, 3, { item: first, on: true })
  await R.setVote(repo, B, 3, { item: second, on: true })
  check('各人记各人的', (await R.myVotes(repo, A)).body.items.join() === first && (await R.myVotes(repo, B)).body.items.length === 2)
  check('家长拿到的结果里没有票数', JSON.stringify(Object.keys((await R.myVotes(repo, A)).body)) === '["ok","items"]')
  check('名单外的功能、缺字段、on 不是真假 → 422，不落库', (await Promise.all([{ item: 'nope', on: true }, {}, null, { item: first }, { item: first, on: 'yes' }, { item: ['x'], on: true }]
    .map(function (b) { return R.setVote(repo, A, 4, b) }))).every(function (x) { return x.status === 422 }) && repo.rows.length === 3)
  check('不是管理员看票数 → 拦下', [401, 403].indexOf((await R.listVotes(repo, A)).status) >= 0 && (await R.listVotes(repo, null)).status === 401)
  var l = await R.listVotes(repo, BOSS)
  check('管理员：每项都列、带谁点的', l.status === 200 && l.body.items.length === R.ITEMS.length &&
    l.body.items.find(function (x) { return x.id === first }).users.map(function (u) { return u.email }).join() === 'a@x.co,b@x.co', l)
  r = await R.setVote(repo, A, 5, { item: first, on: false })
  check('取消 → 只去掉自己的', r.body.items.length === 0 && repo.rows.length === 2, repo.rows)

  var html = fs.readFileSync(path.join(__dirname, '../roadmap.html'), 'utf8')
  var ids = [], m, re = /data-item="([^"]+)"/g
  while ((m = re.exec(html))) ids.push(m[1])
  check('页面上的功能和服务端名单一致、顺序相同', ids.join() === R.ITEMS.map(function (x) { return x.id }).join(), ids)
  check('页面上的功能名和后台显示的一致', R.ITEMS.every(function (x) { return html.indexOf('<h4>' + x.name + '</h4>') > 0 }))
  check('不收录；写明以现有功能为准', /name="robots" content="noindex"/.test(html) && html.indexOf('以现在已有的功能为准') > 0)

  console.log('\n' + ok + ' passed, ' + bad + ' failed')
  process.exit(bad ? 1 : 0)
}).catch(function (e) { console.error(e); process.exit(1) })
