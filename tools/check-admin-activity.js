/* 后台「谁在用」统计（server/admin-activity.js）：打印天数、打分、状态、单人纸列表。node tools/check-admin-activity.js */
var pass = 0, fail = 0
function check(name, ok, info) {
  if (ok) { pass++; console.log('✓ ' + name) } else { fail++; console.log('✗ ' + name + (info === undefined ? '' : ' → ' + JSON.stringify(info))) }
}

import('../server/admin-activity.js').then(function (M) {
  var DAY = M.DAY_MS
  var now = 1796100000000
  function row(uid, rec) { return { user_id: uid, value: JSON.stringify(rec) } }
  var rows = [
    row('a', { module: 'kousuan', date: '2026-12-01', printedAt: now - 1000, rating: { all: { level: 'good', at: now - 500 } }, wrong: [] }),
    row('a', { module: 'shizi', date: '2026-12-01', printedAt: now - 2000 }),
    row('a', { module: 'kousuan', date: '2026-11-29', printedAt: now - 2 * DAY, doneAt: now - 2 * DAY + 10, wrong: ['3', '7'] }),
    row('a', { module: 'aoshu', date: '2026-11-15', printedAt: now - 16 * DAY }),
    row('a', { module: 'pinyin', date: '2026-10-01', printedAt: now - 40 * DAY }),
    row('b', { module: 'fuxi', date: '2026-11-22', printedAt: now - 9 * DAY, rating: null }),
    { user_id: 'c', value: '不是 JSON' },
    row('c', null)
  ]
  var act = M.activityByUser(rows, now)
  var a = act.a
  check('近 7 天：3 张纸、2 天、2 张打过分', a.sheets7 === 3 && a.days7 === 2 && a.marked7 === 2, a)
  check('近 30 天：4 张、3 天，40 天前的不算', a.sheets30 === 4 && a.days30 === 3, a)
  check('近 30 天用过的板块（排好序、不重复）', JSON.stringify(a.modules30) === JSON.stringify(['aoshu', 'kousuan', 'shizi']), a.modules30)
  check('最近一次打印取最新', a.lastPrint === now - 1000, a.lastPrint)
  check('只在 7～30 天前打印过：7 天数为 0', act.b.sheets7 === 0 && act.b.sheets30 === 1 && act.b.marked7 === 0, act.b)
  check('坏数据不报错、不计数', !act.c || (act.c.sheets30 === 0), act.c)

  var evil = M.activityByUser([row('e', { module: '<img src=x onerror=alert(1)>', date: '<b>', printedAt: now - 1000 })], now).e
  check('板块名不认识的一律记成 other，日期不合格式不记（防后台被塞脚本）', JSON.stringify(evil.modules30) === '["other"]' && evil.days7 === 0, evil)
  var fut = M.activityByUser([row('f', { module: 'kousuan', date: '2026-12-01', printedAt: now + 30 * DAY })], now).f
  check('时钟快了的打印时间最多算到现在', fut.lastPrint === now, fut.lastPrint)
  var onlyMark = M.activityByUser([row('g', { module: 'kousuan', date: '2026-11-01', printedAt: now - 20 * DAY, doneAt: now - DAY })], now).g
  check('只打分、没印新纸：最近动静算打分时间', onlyMark.lastAct === now - DAY && M.userStatus(now - 30 * DAY, onlyMark.lastAct, now) === 'active', onlyMark)
  check('状态：7 天内打印过 = 在用', M.userStatus(now - 30 * DAY, now - DAY, now) === 'active')
  check('状态：7～14 天 = 冷了', M.userStatus(now - 30 * DAY, now - 10 * DAY, now) === 'cooling')
  check('状态：14 天以上 = 没在用', M.userStatus(now - 30 * DAY, now - 20 * DAY, now) === 'gone')
  check('状态：注册 3 天内还没打印 = 新来', M.userStatus(now - DAY, 0, now) === 'new')
  check('状态：注册超过 3 天从没打印 = 没在用', M.userStatus(now - 5 * DAY, 0, now) === 'gone')

  var list = M.sheetList(rows.filter(function (r) { return r.user_id === 'a' }), now)
  check('单人纸列表：近 30 天 4 张，新的在前', list.length === 4 && list[0].printedAt === now - 1000 && list[3].module === 'aoshu', list.map(function (x) { return x.module }))
  check('单人纸列表：带打分时间和错题数', list[0].markedAt === now - 500 && list[2].wrong === 2 && list[1].markedAt === 0, list)
  check('单人纸列表不带题目内容（只给标题、板块、时间）', Object.keys(list[0]).sort().join(',') === 'date,markedAt,module,printedAt,skipped,title,wrong', Object.keys(list[0]))

  /* ---------- 奥数视频（2026-12-01） ---------- */
  function vrow(uid, key, log) { return { user_id: uid, key: key, value: JSON.stringify(log) } }
  var vrows = [
    vrow('a', 'sumsum:aoshu:videos:v1', { xulie: { n: 2, first: now - 9 * DAY, last: now - DAY, max: 95, done: true }, tuxing: { n: 1, first: now - 10 * DAY, last: now - 10 * DAY, max: 40, done: false } }),
    vrow('a', 'sumsum:kid2:aoshu:videos:v1', { xulie: { n: 1, first: now - 2 * DAY, last: now - 2 * DAY, max: 30 } }),
    vrow('b', 'sumsum:aoshu:videos:v1', { '<img src=x>': { n: 9, max: 100, done: true }, dengliang: { n: 1, last: now + 9 * DAY, max: 500 } }),
    { user_id: 'c', key: 'sumsum:aoshu:videos:v1', value: '坏的' }
  ]
  var vu = M.videoByUser(vrows, now)
  check('每户：看过 3 条（两个孩子各算）、看完 1、近 7 天 2、播放 4 次', vu.a.watched === 3 && vu.a.done === 1 && vu.a.watched7 === 2 && vu.a.plays === 4, vu.a)
  check('课 id 不合格式的丢掉；时间不超过现在、进度不超过 100', vu.b.watched === 1 && vu.b.lastWatch === now, vu.b)
  var vv = M.videoViews(vrows, now, new Set(['b']))
  check('摊平给后台汇总，跳过不算的账号', vv.length === 3 && vv.every(function (x) { return x.uid === 'a' }), vv)
  check('进度夹在 0～100', M.videoViews(vrows, now).find(function (x) { return x.id === 'dengliang' }).max === 100)
  var vl = M.videoList([vrows[0]], now)
  check('点开一个人：最近看的在前', vl.length === 2 && vl[0].id === 'xulie', vl)

  console.log('\n' + pass + ' passed, ' + fail + ' failed')
  if (fail) process.exit(1)
})
