/* 奥数讲解视频的门槛（functions/v）：公开课的视频谁都能看，其余只给会员。node 直跑。 */
'use strict'
var ok = 0, bad = 0
function check(name, cond, extra) {
  if (cond) { ok++; console.log('✓', name) } else { bad++; console.log('✗', name, extra === undefined ? '' : String(extra)) }
}
globalThis.caches = { default: { match: async function () { return null }, put: async function () {} } }
var bucket = {
  get: async function (k) { return { body: 'video:' + k, size: 10, httpEtag: '"e"' } },
  head: async function () { return { size: 10 } }
}
function ctx(path) {
  return { request: new Request('https://zhihebi.com' + path), env: { VIDEO: bucket, SESSION_SECRET: 's' }, waitUntil: function () {} }
}
Promise.all([import('../functions/v/[[path]].js'), import('fs')]).then(async function (m) {
  var V = m[0]
  /* 用登记表里真实的文件名测（视频重做会换文件名，2026-12-06 以前写死旧文件名，公开课视频重做后 403） */
  global.window = globalThis
  require('../js/aoshu-topics.js')
  require('../js/aoshu-videos.js')
  require('../js/pinyin-videos.js')
  var AV = globalThis.SumSum.aoshuVideos
  function file(id) { return AV.of(id).src.replace(/^\/v\//, '/v/') }
  var pub = await V.onRequestGet(ctx(file('yiduobushao')))
  check('第 04 课（公开课）的视频（' + file('yiduobushao') + '）没登录也能看', pub.status === 200, pub.status)
  var dx = await V.onRequestGet(ctx(file('daxiao')))
  check('第 01 课（公开课）的视频没登录也能看', dx.status === 200, dx.status)
  var co = await V.onRequestGet(ctx(file('coushi')))
  check('第 03 课（公开课）的视频没登录也能看', co.status === 200, co.status)
  var dj = await V.onRequestGet(ctx(file('dijige')))
  check('第 02 课（公开课）的视频没登录也能看', dj.status === 200, dj.status)
  var sd = await V.onRequestGet(ctx(file('shudufa')))
  check('「数独」视频（整课公开，数独游戏页也用）没登录也能看', sd.status === 200, sd.status)
  var redo = await V.onRequestGet(ctx('/v/aoshu/shudufa-9.mp4'))
  check('放开的视频以后重做换文件名（-9）照样放开', redo.status === 200, redo.status)
  var priv = await V.onRequestGet(ctx(file('xulie')))
  check('其他课的视频没登录 → 403', priv.status === 403, priv.status)
  var odd = await V.onRequestGet(ctx(file('yiduobushao2')))
  check('名字相近的课（' + file('yiduobushao2') + '）不会被误放行', odd.status === 403, odd.status)
  var odd2 = await V.onRequestGet(ctx('/v/aoshu/shudufa2.mp4'))
  check('shudufa2 这种名字不会被误放行', odd2.status === 403, odd2.status)
  check('页面上能找到「数独」放开了', AV.free('shudufa') && AV.free('yiduobushao') && !AV.free('xulie'))
  /* 服务器放开的 = 公开的课里有视频的 + 单独放开的视频（两边对得上） */
  var want = globalThis.SumSum.aoshu.FREE.filter(function (id) { return !!AV.of(id) }).concat(AV.freeIds, globalThis.SumSum.pinyinVideos.ALL.filter(function (v) { return v.free }).map(function (v) { return v.id })).filter(function (id, i, a) { return a.indexOf(id) === i })
  check('服务器放开的视频 = 公开课里有视频的 + 单独放开的', JSON.stringify(want.slice().sort()) === JSON.stringify(V.FREE_VIDEO_IDS.slice().sort()), want)
  globalThis.SumSum.pinyinVideos.ALL.forEach(function (v) {
    var sec = v.dur.split(':').reduce(function (a, b) { return a * 60 + +b }, 0)
    check('拼音视频 ' + v.id + '：章节从小到大、不超过总长；第 1～3 课免费', v.chapters.every(function (c, i) { return c[0] < sec && (!i || c[0] > v.chapters[i - 1][0]) }) && !!v.free === v.ke <= 3)
  })
  console.log(bad ? '\n✗ 有 ' + bad + ' 项没通过' : '\n✓ 视频门槛全部通过（' + ok + ' 项）')
  process.exit(bad ? 1 : 0)
}).catch(function (e) { console.error(e); process.exit(1) })
