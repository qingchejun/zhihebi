/* 新手引导（js/newcomer.js、server/admin-activity.js guideStats）。用法：node tools/check-newcomer.js */
'use strict'
require('../js/newcomer.js')
require('../js/today-list.js')
var N = globalThis.SumSum.newcomer
var L = globalThis.SumSum.todayList
var bad = 0
var good = 0
function same(name, a, b) {
  if (JSON.stringify(a) === JSON.stringify(b)) { good++; return }
  bad++
  console.log('✗ ' + name + '　实际 ' + JSON.stringify(a) + '　应为 ' + JSON.stringify(b))
}
function brief(v) { return v && [v.mode, v.cur, v.steps.map(function (x) { return x.st }).join(',')] }
function F(o) { return Object.assign({ isNew: true, full: true, trial: true, profile: false, printed: false, rated: false }, o) }
var T = 1800000000000
var DAY = 86400000

same('刚注册：从档案开始', brief(N.view(null, F())), ['card', 'profile', 'todo,todo,todo'])
same('老用户看不到', N.view(null, F({ isNew: false })), null)
same('填了档案：到打印', brief(N.view(null, F({ profile: true }))), ['card', 'print', 'done,todo,todo'])
same('先打印、没填档案：还是整张卡片，停在档案', brief(N.view(null, F({ printed: true }))), ['card', 'profile', 'todo,done,todo'])
same('打印后缩成一行', brief(N.view(null, F({ profile: true, printed: true }))), ['line', 'mark', 'done,done,todo'])
same('记过打印的（游戏没有纸记录）也算', brief(N.view({ printed: T }, F({ profile: true }))), ['line', 'mark', 'done,done,todo'])
same('打过分：收尾一句', brief(N.view(null, F({ profile: true, printed: true, rated: true }))), ['done', '', 'done,done,done'])
same('收尾看过：没了', N.view({ fin: T }, F({ profile: true, printed: true, rated: true })), null)

var s1 = N.skip(null, 'profile', T)
same('跳过档案：到打印', brief(N.view(s1, F())), ['card', 'print', 'skip,todo,todo'])
same('跳过的又补上了：打勾', brief(N.view(s1, F({ profile: true }))), ['card', 'print', 'done,todo,todo'])
var s2 = N.skip(s1, 'print', T)
same('跳过打印：打分那步还在卡片里', brief(N.view(s2, F())), ['card', 'mark', 'skip,skip,todo'])
same('三步都跳过：没了', N.view(N.skip(s2, 'mark', T), F()), null)
same('跳过不改原来那份', s1.skip, { profile: T })

var o = N.off(s1, 'print', T)
same('不再显示', N.view(o, F()), null)
same('不再显示：记下关在哪一步', [o.off, o.offAt], [T, 'print'])
var a = N.again(o, T + 1)
same('重新打开：跳过的摆回来', brief(N.view(a, F())), ['card', 'profile', 'todo,todo,todo'])
same('老用户重新打开、都做过了：整张卡片全打勾', brief(N.view(N.again(null, T), F({ isNew: false, profile: true, printed: true, rated: true }))), ['card', '', 'done,done,done'])
same('重新打开后能再关掉', N.view(N.off(a, '', T), F({ isNew: false })), null)

same('体验到期没打过分：只剩两步', brief(N.view(null, F({ full: false }))), ['card', 'profile', 'todo,todo'])
same('体验到期、打印过：没了', N.view(null, F({ full: false, profile: true, printed: true })), null)
same('坏数据当没有', brief(N.view([1], F())), ['card', 'profile', 'todo,todo,todo'])

same('还剩 4 天不提醒', N.warnDays(null, F(), T + 4 * DAY, T), 0)
same('还剩 3 天提醒', N.warnDays(null, F(), T + 3 * DAY - 5, T), 3)
same('打过分、看过提醒、不再显示、老用户、一年会员、已到期都不提醒', [
  N.warnDays(null, F({ rated: true }), T + DAY, T), N.warnDays({ warned: 1 }, F(), T + DAY, T), N.warnDays({ off: 1 }, F(), T + DAY, T),
  N.warnDays(null, F({ isNew: false }), T + DAY, T), N.warnDays(null, F({ trial: false }), T + DAY, T), N.warnDays(null, F(), T - 1, T)], [0, 0, 0, 0, 0, 0])

same('一年级默认两样', L.active(L.read(null, false, N.starter(1))), ['pinyin', 'kousuan'])
same('二年级把拼音换成识字', L.active(L.read(null, false, N.starter(2))), ['kousuan', 'shizi'])
same('没填档案按一年级', N.starter(undefined), ['kousuan', 'pinyin'])
same('自己配过的不动', L.active(L.read({ order: ['migong'], on: ['migong'] }, false, N.starter(1))), ['migong'])
same('老用户默认不变', L.active(L.read(null, false)), ['pinyin', 'aoshu', 'kousuan', 'migong'])

import('../server/admin-activity.js').then(function (M) {
  function row(uid, key, v) { return { user_id: uid, key: key, value: typeof v === 'string' ? v : JSON.stringify(v) } }
  var rows = [
    row('a', 'sumsum:profile:v1', { kids: [{ grade: 1 }] }), row('a', N.KEY, { printed: T, rated: T }),
    row('b', 'sumsum:profile:v1', { kids: [] }), row('b', N.KEY, { skip: { profile: 1, print: 1, '<b>': 1 }, off: T, offAt: 'mark' }),
    row('c', N.KEY, '坏的')
  ]
  var g = M.guideByUser(rows, { c: { printed: true, rated: false } })
  same('做完两步的', g.a, { profile: true, printed: true, rated: true, skip: [], off: false })
  same('空档案不算；跳过只认三步；关掉', g.b, { profile: false, printed: false, rated: false, skip: ['profile', 'print'], off: true })
  same('坏数据不报错，纸记录补上打印', g.c, { profile: false, printed: true, rated: false, skip: [], off: false })
  console.log(bad ? '---- ' + bad + ' 条没过' : '✓ 新手引导 ' + good + ' 条全部通过')
  process.exit(bad ? 1 : 0)
})
