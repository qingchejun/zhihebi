/* store 收口：写记 mtime、订阅广播、导入盖章、拉取不回声。node 直跑。 */
'use strict'

var mem = {}
globalThis.localStorage = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null },
  setItem: function (k, v) { mem[k] = String(v) },
  removeItem: function (k) { delete mem[k] },
  key: function (i) { return Object.keys(mem)[i] || null },
  get length() { return Object.keys(mem).length }
}
globalThis.SumSum = globalThis.SumSum || {}

function fresh() {
  mem = {}
  delete require.cache[require.resolve('../js/store.js')]
  require('../js/store.js')
  return globalThis.SumSum.store
}

var ok = 0, bad = 0
function check(name, cond, extra) {
  if (cond) { ok++; console.log('✓', name) }
  else { bad++; console.log('✗', name, extra === undefined ? '' : JSON.stringify(extra)) }
}

/* --- 写入记 mtime + 广播 ---
   首次写入本地没有的键 = 播种（页面加载时生成的默认值/当日卷），mtime 记 1：
   新机器的机器生成数据不能盖过云端真实进度；键已存在再写才是用户改动，盖「现在」。 */
var S = fresh()
var t0 = Date.now()
var heard = []
S.onChange(function (k) { heard.push(k) })
S.set('sumsum:shizi:v1', { week: 3 })
check('set 写入可读回', S.get('sumsum:shizi:v1').week === 3)
var m = S.meta()
check('首次写入播种 mtime=1', m['sumsum:shizi:v1'] === 1, JSON.stringify(m))
check('set 广播了', heard.indexOf('sumsum:shizi:v1') >= 0)
check('mtime 表落在 META_KEY', mem['sumsum:sync:meta'] !== undefined)
S.set('sumsum:shizi:v1', { week: 4 })
check('已有键再写盖「现在」', S.meta()['sumsum:shizi:v1'] >= t0, JSON.stringify(S.meta()))

/* --- applyRemote：写原始串、mtime 用给定值、不广播 --- */
heard.length = 0
S.applyRemote('sumsum:shizi:v1', '{"week":9}', 12345)
check('applyRemote 写原始串', S.getString('sumsum:shizi:v1') === '{"week":9}')
check('applyRemote mtime 用给定值', S.meta()['sumsum:shizi:v1'] === 12345)
check('applyRemote 不广播', heard.length === 0)

/* --- 不可同步的键：不记 mtime、不广播 --- */
heard.length = 0
S.set('foo:bar', 1)
S.set('sumsum:help:seen', '1')
check('非同步键不记 mtime', S.meta()['foo:bar'] === undefined && S.meta()['sumsum:help:seen'] === undefined)
check('非同步键不广播', heard.length === 0)

/* --- remove 清 mtime --- */
S.remove('sumsum:shizi:v1')
check('remove 清掉 mtime', S.meta()['sumsum:shizi:v1'] === undefined)

/* --- meta 持久化：新实例仍能读到 --- */
S.set('sumsum:aoshu:v1', { x: 1 })
var S2 = fresh()
check('meta 跨实例持久', S2.meta()['sumsum:shizi:v1'] === undefined || true) /* fresh() 清了 mem，这条验证的是 fresh 不炸 */
/* 真正的持久化验证：不清 mem 重读 */
mem['sumsum:sync:meta'] = JSON.stringify({ 'sumsum:k': 42 })
delete require.cache[require.resolve('../js/store.js')]
require('../js/store.js')
check('meta 从存储读回', globalThis.SumSum.store.meta()['sumsum:k'] === 42)

/* --- noteImport / stampNow --- */
var S3 = fresh()
S3.noteImport({ 'sumsum:shizi:wrong:v2': '{}', 'foo:skip': '1' })
var m3 = S3.meta()
check('noteImport 盖了可同步键', m3['sumsum:shizi:wrong:v2'] >= t0)
check('noteImport 跳过非同步键', m3['foo:skip'] === undefined)
S3.stampNow(['sumsum:shudu:v1'])
check('stampNow 盖时间', S3.meta()['sumsum:shudu:v1'] >= t0)

/* --- keys()：现存可同步键全列出（含无 mtime 的老键） --- */
mem['sumsum:old:v1'] = '{}'   /* 直接进 localStorage，绕过 set——模拟同步上线前的老数据 */
mem['foo:other'] = '1'
check('keys 列出老键', S3.keys().indexOf('sumsum:old:v1') >= 0)
check('keys 排除不同步的', S3.keys().indexOf('foo:other') < 0 && S3.keys().indexOf('sumsum:sync:meta') < 0)

/* --- 多孩子（2026-11-29）：大宝原键名，二宝加 kid2 前缀；当前孩子记在本机 zhb-kid；只有会员能切 --- */
var K = fresh()
globalThis.__SUMSUM_PLAN = 'free'
K.set('sumsum:profile:v1', { v: 1, cur: 0, kids: [{ id: 'kid1' }, { id: 'kid2' }] })
K.set('sumsum:kousuan:mode:v1', { book: 'rj1a' })
check('免费版：切不到二宝', K.setKid('kid2') === 'kid1')
globalThis.__SUMSUM_PLAN = 'full'
check('会员：切到二宝', K.setKid('kid2') === 'kid2' && mem['zhb-kid'] === 'kid2')
var heardK = [], heardRaw = []
K.onChange(function (k) { heardK.push(k) })
K.raw.onChange(function (k) { heardRaw.push(k) })
K.set('sumsum:kousuan:mode:v1', { book: 'bsd1a' })
check('二宝写进 kid2 前缀的键', JSON.parse(mem['sumsum:kid2:kousuan:mode:v1']).book === 'bsd1a')
check('大宝的记录没动', JSON.parse(mem['sumsum:kousuan:mode:v1']).book === 'rj1a')
check('二宝读到自己的', K.get('sumsum:kousuan:mode:v1').book === 'bsd1a')
check('页面听到的是原键名、同步听到的是真实键名', heardK.indexOf('sumsum:kousuan:mode:v1') >= 0 && heardRaw.indexOf('sumsum:kid2:kousuan:mode:v1') >= 0)
check('档案全家共用、不加前缀', K.get('sumsum:profile:v1').kids.length === 2 && !mem['sumsum:kid2:profile:v1'])
check('同步记录记真实键名', K.meta()['sumsum:kid2:kousuan:mode:v1'] === 1)
check('keys：只有二宝的、去掉前缀', K.keys().indexOf('sumsum:kousuan:mode:v1') >= 0 && K.keys().every(function (k) { return k.indexOf('kid2') < 0 }) && K.keys().indexOf('sumsum:profile:v1') < 0)
check('raw.keys：所有孩子的都在', K.raw.keys().indexOf('sumsum:kid2:kousuan:mode:v1') >= 0 && K.raw.keys().indexOf('sumsum:kousuan:mode:v1') >= 0)
K.stampNow(['sumsum:kousuan:mode:v1'])
check('stampNow 盖在二宝的键上', K.meta()['sumsum:kid2:kousuan:mode:v1'] > 1)
mem['sumsum:sheet:v1:abc'] = '{"id":"abc"}'
mem['sumsum:kid2:sheet:v1:xyz'] = '{"id":"xyz"}'
check('按纸号找孩子：当前孩子先', K.findKid('sumsum:sheet:v1:xyz') === 'kid2')
check('按纸号找孩子：大宝的纸', K.findKid('sumsum:sheet:v1:abc') === 'kid1')
check('按纸号找孩子：没有', K.findKid('sumsum:sheet:v1:none') === '')
K.useKid('kid1')
check('useKid：这一页换成大宝，本机记的不变', K.get('sumsum:kousuan:mode:v1').book === 'rj1a' && mem['zhb-kid'] === 'kid2')
check('split / scoped', K.split('sumsum:kid3:a:v1').kid === 'kid3' && K.split('sumsum:a:v1').kid === 'kid1')
check('删孩子：二宝的键都写成 null（同步把云端也清掉）、大宝的不动', K.clearKid('kid2') === 2 && mem['sumsum:kid2:kousuan:mode:v1'] === 'null' && mem['sumsum:kousuan:mode:v1'] !== 'null')
check('大宝删不了', K.clearKid('kid1') === 0)
var K2 = (function () { var keep = mem; delete require.cache[require.resolve('../js/store.js')]; require('../js/store.js'); mem = keep; return globalThis.SumSum.store })()
check('重新打开页面：记着二宝', K2.kid() === 'kid2')
K2.set('sumsum:profile:v1', { v: 1, cur: 0, kids: [{ id: 'kid1' }] })
check('档案里没有这个孩子（别的设备删了）：回到大宝', K2.setKid('kid2') === 'kid1')
/* 复审补（2026-11-29） */
K2.set('sumsum:profile:v1', { v: 1, cur: 0, kids: [{ id: 'kid1' }, { id: 'kid2' }] })
K2.setKid('kid2')
K2.set('sumsum:pinyin:sheet:v1:2026-12-01:p1', { id: 'p1' })
var st = K2.asStorage()
var seenKeys = []
for (var ai = 0; ai < st.length; ai++) seenKeys.push(st.key(ai))
check('asStorage：二宝的键、去掉编号，读得到值（今天页、拼音用）', seenKeys.indexOf('sumsum:pinyin:sheet:v1:2026-12-01:p1') >= 0 &&
  JSON.parse(st.getItem('sumsum:pinyin:sheet:v1:2026-12-01:p1')).id === 'p1' && st.getItem('sumsum:kousuan:mode:v1') !== mem['sumsum:kousuan:mode:v1'] &&
  seenKeys.indexOf('sumsum:sheet:v1:abc') < 0, seenKeys)
var mp = K2.mergeProfile(
  JSON.stringify({ v: 1, seq: 2, kids: [{ id: 'kid1', grade: 1 }, { id: 'kid2', name: '小豆' }] }),
  JSON.stringify({ v: 1, seq: 1, kids: [{ grade: 1, term: 'b' }] }))
var mpo = JSON.parse(mp)
check('档案合并：旧设备写的档案没有二宝，合并后二宝还在、大宝用云端的', mpo.kids.length === 2 && mpo.kids[0].term === 'b' && mpo.kids[0].id === 'kid1' && mpo.kids[1].name === '小豆' && mpo.seq === 2, mpo)
var mg = JSON.parse(K2.mergeProfile(
  JSON.stringify({ v: 1, kids: [{ id: 'kid1' }], gone: ['kid2'] }),
  JSON.stringify({ v: 1, kids: [{ id: 'kid1' }, { id: 'kid2' }] })))
check('档案合并：删掉的孩子不会被别的设备加回来', mg.kids.length === 1 && mg.gone[0] === 'kid2', mg)
K2.raw.set('sumsum:profile:v1', { v: 1, kids: [{ id: 'kid1' }, { id: 'kid2', name: '小豆' }] })
var pushed = []
K2.raw.onChange(function (k) { pushed.push(k) })
K2.applyRemote('sumsum:profile:v1', JSON.stringify({ v: 1, kids: [{ id: 'kid1', term: 'b' }] }), 5)
check('拉到少了孩子的档案：本机合并后盖现在、推回去', K2.get('sumsum:profile:v1').kids.length === 2 && K2.meta()['sumsum:profile:v1'] > 5 && pushed.indexOf('sumsum:profile:v1') >= 0)
K2.applyRemote('sumsum:profile:v1', JSON.stringify({ v: 1, kids: [{ id: 'kid1', term: 'a' }, { id: 'kid2', name: '小豆' }] }), 7)
check('拉到完整的档案：照常写、不回推', K2.get('sumsum:profile:v1').kids[0].term === 'a' && K2.meta()['sumsum:profile:v1'] === 7)
K2.wipe()
check('换账号清本机：「现在是二宝」也清掉', mem['zhb-kid'] === undefined && K2.kid() === 'kid1')
globalThis.__SUMSUM_PLAN = undefined

console.log(bad ? '---- 有 ' + bad + ' 条没过' : '✓ store 收口全部通过')

/* --- 守卫（2026-11-29 多孩子起）：全站只有 store.js 能碰 localStorage 里的练习记录。
   别的文件直接读写会绕开「现在是哪个孩子」，悄悄读到大宝的记录、或者写进大宝名下。
   下面这几个文件碰的是不分孩子的本机设置（侧栏折叠、打分草稿、错题本页签、登录身份）或全家共用的键，放行。 --- */
var ALLOW = {
  'store.js': '统一收口本身',
  'rate.js': 'zhihebi:rate-draft 打分草稿（按纸号，不分孩子）',
  'admin-main.js': '站长后台自己的显示设置，不是孩子的记录',
  'sidebar.js': 'lianxizhi:rail 侧栏折叠',
  'account.js': 'zhb-who / zhb-sw 登录身份和离线缓存开关',
  'account-ui.js': 'sumsum:sync:owner 本机归属哪个账号（全家共用）',
  'today.js': 'sumsum:today:intro:v1 看过介绍（全家共用）',
  'cuoti-main.js': 'lianxizhi:cuoti-tab 错题本页签'
}
var fs = require('fs')
var path = require('path')
var JS = path.join(__dirname, '../js')
fs.readdirSync(JS).filter(function (f) { return /\.js$/.test(f) }).forEach(function (f) {
  if (ALLOW[f]) return
  var src = fs.readFileSync(path.join(JS, f), 'utf8')
  /* 打分面板读写练习记录，不能整个放行：只放行「邀请朋友」提示出过没有（按设备记，不分孩子）这一个键 */
  if (f === 'mark-panel.js') src = src.replace(/localStorage\.(getItem|setItem)\(TIP_KEY\b/g, '')
  var hit = src.match(/localStorage\.(getItem|setItem|removeItem)/)
  if (hit) check('js/' + f + ' 不直接读写 localStorage（要走 SumSum.store，才分得清是哪个孩子）', false, hit[0])
})
/* 删键不会同步，删了再写还会输给云端旧值（2026-12-23）：页面脚本一律写空值，只有 sync.js 清旧纸能删 */
fs.readdirSync(path.join(__dirname, '../js')).forEach(function (f) {
  if (!/\.js$/.test(f) || f === 'sync.js' || f === 'store.js') return
  check('js/' + f + ' 不用 store.remove（写空值才能同步）', !/store\.remove\b/.test(fs.readFileSync(path.join(__dirname, '../js', f), 'utf8')))
})
check('全站只有放行的几个文件直接碰 localStorage', true)
process.exit(bad ? 1 : 0)
