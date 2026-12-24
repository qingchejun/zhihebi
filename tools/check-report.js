/* 「有错？」用户报错（server/report.js + js/report.js，2026-12-24）。node 直跑。
 * 规矩：登录才能报；只认名单里的问题；每人每天限次；超长截断；只有管理员能看、能收起；收起时不带走新来的；各处的问题名字一致。 */
'use strict'

var fs = require('fs')
var path = require('path')
var ok = 0, bad = 0
function check(name, cond, extra) {
  if (cond) { ok++; console.log('✓', name) }
  else { bad++; console.log('✗', name, extra === undefined ? '' : JSON.stringify(extra)) }
}
function read(f) { return fs.readFileSync(path.join(__dirname, '..', f), 'utf8') }

function memRepo() {
  var rows = [], n = {}
  var users = {
    a: { id: 'a', email: 'a@x.co', pwver: 1 },
    b: { id: 'b', email: 'b@x.co', pwver: 1 },
    boss: { id: 'boss', email: 'boss@x.co', pwver: 1, admin: 1 }
  }
  return {
    rows: rows,
    async userById(id) { return users[id] || null },
    async counterBump(scope, kind, start, max) {
      var k = scope + '/' + kind + '/' + start
      if ((n[k] || 0) >= max) return false
      n[k] = (n[k] || 0) + 1
      return true
    },
    async reportAdd(r) { rows.push(Object.assign({ status: 'open' }, r)) },
    async reportsOpen() {
      return rows.filter(function (r) { return r.status === 'open' }).sort(function (x, y) { return y.created_at - x.created_at })
        .map(function (r) { return Object.assign({}, r, { email: users[r.uid].email }) })
    },
    async reportsClose(g) {
      rows.forEach(function (r) {
        if (r.status === 'open' && r.module === g.module && r.spot === g.spot && r.kind === g.kind && r.word === g.word && r.created_at <= g.last) r.status = g.status
      })
    }
  }
}

import('../server/report.js').then(async function (R) {
  var A = { uid: 'a', pwver: 1 }, B = { uid: 'b', pwver: 1 }, BOSS = { uid: 'boss', pwver: 1 }
  var repo = memRepo()
  var T = 1798000000000
  var say = { module: '识字卡片', spot: '统编一上 · 谁', kind: 'sound', word: '谁 shéi', note: '', ref: { url: '/shizi?tab=learn', file: 'shei2', text: 'shéi' } }
  function but(o) { return Object.assign({}, say, o) }

  check('没登录 → 401，不落库', (await R.addReport(repo, null, T, say)).status === 401 && !repo.rows.length)
  check('报一条 → 记下', (await R.addReport(repo, A, T, say)).status === 200 && repo.rows.length === 1 && repo.rows[0].uid === 'a', repo.rows)
  var bads = [null, {}, 'x', but({ module: '' }), but({ kind: 'nope' }), but({ kind: 'toString' }), but({ kind: ['sound'] }), but({ kind: 'other', note: '  ' })]
  check('缺板块、名单外的问题、「其他」没写字 → 422，不落库',
    (await Promise.all(bads.map(function (b) { return R.addReport(repo, B, T, b) }))).every(function (x) { return x.status === 422 }) && repo.rows.length === 1)

  await R.addReport(repo, B, T + 1, but({ spot: 5, note: '好'.repeat(500), ref: { url: 'https://evil.example/', file: '../../x', set: {}, text: 'x'.repeat(9999), more: 'y' } }))
  var last = repo.rows[1], ref = JSON.parse(last.ref)
  check('超长截断，不是文字的当空', last.spot === '' && last.note.length === 200 && ref.text.length === 4000 && ref.set === '')
  check('站外地址、乱写的录音名、多余的字段不收', ref.url === '' && ref.file === '' && !('more' in ref), ref)
  await R.addReport(repo, B, T + 2, but({ ref: { url: '//evil.example' } }))
  check('// 开头的地址也不收', JSON.parse(repo.rows[2].ref).url === '')
  check('一条最多多大（存得下）', last.ref.length < 8000)

  check('不是管理员：看和收起都拦下', [401, 403].indexOf((await R.listReports(repo, A)).status) >= 0 && (await R.listReports(repo, null)).status === 401 &&
    [401, 403].indexOf((await R.closeReport(repo, A, T, but({ last: T, status: 'fixed' }))).status) >= 0 && (await R.closeReport(repo, null, T, {})).status === 401)
  await R.addReport(repo, B, T + 3, but({ note: '再说一次' }))
  var l = (await R.listReports(repo, BOSS)).body.groups
  check('同一处同一问题合成一条，按几个人算，人多的在前', l.length === 2 && l[0].people === 2 && l[0].items.length === 3 && l[0].spot === say.spot && l[1].people === 1, l)

  await R.addReport(repo, A, T + 9, say)
  check('收起参数不对 → 422', (await R.closeReport(repo, BOSS, T, but({ last: 'x', status: 'fixed' }))).status === 422 && (await R.closeReport(repo, BOSS, T, but({ last: T, status: 'open' }))).status === 422)
  await R.closeReport(repo, BOSS, T + 10, Object.assign({ status: 'fixed' }, l[0]))
  l = (await R.listReports(repo, BOSS)).body.groups
  var g = l.find(function (x) { return x.spot === say.spot })
  check('收起后不再列；看的时候新来的还在', l.length === 2 && g && g.items.length === 1 && g.last === T + 9, l)

  var lim = memRepo(), st = []
  for (var i = 0; i <= R.DAY_MAX; i++) st.push((await R.addReport(lim, A, T, say)).status)
  check('每人每天最多 ' + R.DAY_MAX + ' 条，超了 429；别人、第二天不受影响', st.pop() === 429 && st.every(function (x) { return x === 200 }) &&
    (await R.addReport(lim, B, T, say)).status === 200 && (await R.addReport(lim, A, T + 86400000, say)).status === 200)

  /* 三处写着同一份问题名字 */
  function kinds(src, name) { return Function('return ' + new RegExp('(?:var|const) ' + name + ' = (\\{[\\s\\S]*?\\})').exec(src)[1])() }
  var want = JSON.stringify(R.KINDS)
  check('页面、后台、服务端的问题名字一致', JSON.stringify(kinds(read('js/report.js'), 'KINDS')) === want && JSON.stringify(kinds(read('js/admin-main.js'), 'KIND')) === want)

  var pages = fs.readdirSync(path.join(__dirname, '..')).filter(function (f) { return /\.html$/.test(f) && read(f).indexOf('class="work-head') > 0 })
  var miss = pages.filter(function (f) { return ['admin.html', 'locked.html'].indexOf(f) < 0 && !/js\/report\.js/.test(read(f)) })
  check('有顶栏的页面都带着入口（' + pages.length + ' 页）', pages.length > 15 && !miss.length, miss)
  check('删账号一起删；迁移脚本和 schema 都有这张表', /DELETE FROM reports WHERE uid/.test(read('server/repo-d1.js')) &&
    /EXISTS reports\(/.test(read('server/schema.sql')) && /EXISTS reports\(/.test(read('tools/migrate-20261224-reports.sql')))
  check('隐私说明写了', read('privacy.html').indexOf('有错？') > 0)

  console.log('\n' + ok + ' passed, ' + bad + ' failed')
  process.exit(bad ? 1 : 0)
}).catch(function (e) { console.error(e); process.exit(1) })
