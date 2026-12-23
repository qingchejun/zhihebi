/* 口算默认排版（2026-12-23 站长定：每行 2 题、每页 20 题，可以自己改）和奥数综合卷题目右边的课号。
   用法：node tools/check-kousuan-layout.js */
var bad = 0
function ok(name, cond, got) {
  if (!cond) bad++
  console.log((cond ? '✓ ' : '✗ ') + name + (cond ? '' : '　实际 ' + JSON.stringify(got)))
}
var mem = {}
globalThis.location = { search: '', pathname: '/kousuan' }
globalThis.history = { replaceState: function (a, b, u) { globalThis.location.search = u.indexOf('?') === 0 ? u : '' } }
globalThis.SumSum = { store: {
  getString: function (k) { return k in mem ? mem[k] : null },
  set: function (k, v) { mem[k] = JSON.stringify(v) }
} }
require('../js/settings.js')
var K = globalThis.SumSum.settings
var KEY = 'sumsum:settings:v1'
function fresh(stored, search) {
  mem = {}
  if (stored) mem[KEY] = JSON.stringify(stored)
  globalThis.location.search = search || ''
  return K.load()
}
var s = fresh(null)
ok('没用过的：每行 2 题、20 题', s.columns === 2 && s.count === 20, s)
s = fresh({ mode: 'addsub', count: 20, columns: 3, min: 5 })
ok('老用户没改过排版（20 题 3 列）：换成 2 列，别的不动', s.columns === 2 && s.min === 5, s)
ok('老用户改过题量的：列数不动', fresh({ count: 40, columns: 3 }).columns === 3)
ok('老用户选过 4 列的：不动', fresh({ count: 20, columns: 4 }).columns === 4)
ok('横向的：不动', fresh({ count: 20, columns: 3, paper: 'landscape' }).columns === 3)
s = fresh(null)
K.save(Object.assign({}, s, { columns: 3 }))
globalThis.location.search = ''
ok('自己改回 3 列：下次打开还是 3 列', K.load().columns === 3)
ok('分享的网址写着 3 列就是 3 列', fresh(null, '?columns=3').columns === 3)

require('../js/aoshu-render.js')
var t = globalThis.SumSum.aoshu.render.topicText
ok('综合卷课号', t && t('一上 06 巧填算符') === '一上 · 第 6 课 · 巧填算符' && t('二年级 12 倒推法') === '二年级 · 第 12 课 · 倒推法', t && t('一上 06 巧填算符'))
ok('以前定死的卷（没写册）', t && t('06 巧填算符') === '第 6 课 · 巧填算符')
ok('认不出的原样印', t && t('别的') === '别的')
if (bad) { console.log('✗ ' + bad + ' 处不对'); process.exit(1) }
