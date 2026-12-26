/**
 * 奥数课数、讲解视频数写在好几个页面的文案里（首页、会员页、使用说明、「今天」页），
 * 加课、加视频以后很容易忘了改（2026-12-22 首页还写着 73 课、30 课有视频，实际 110 课、82 课）。
 * 数字一律从大纲（OUTLINE）和视频登记表算出来，写回文案。
 *
 *   node tools/sync-aoshu-count.js          写回（改了 js 记得再跑 stamp-assets）
 *   node tools/sync-aoshu-count.js --check  只检查，对不上就报错（提交钩子用）
 */
'use strict'

var fs = require('fs')
var path = require('path')
var ROOT = path.join(__dirname, '..')

require(path.join(ROOT, 'js/aoshu-topics.js'))
require(path.join(ROOT, 'js/aoshu-videos.js'))
var O = globalThis.SumSum.aoshu.OUTLINE
var V = globalThis.SumSum.aoshuVideos
var lessons = O.length
function book(c) { return O.filter(function (o) { return o.stage === c }).length }
var videos = O.filter(function (o) { return V.of(o.id) }).length

/* [文件, 正则, 换成什么]；每条规则在文件里至少要命中一次，命中不到说明文案被改了、规则要跟着改 */
var RULES = [
  ['welcome.html', /(<span data-aoshu-count>)\d+(<\/span>)/g, '$1' + lessons + '$2'],
  ['welcome.html', /(<span data-video-count>)\d+(<\/span>)/g, '$1' + videos + '$2'],
  ['huiyuan.html', /全部 \d+ 课/g, '全部 ' + lessons + ' 课'],
  /* 会员页：都有视频就写「每课都有」，以后加了还没视频的课，自动换回「其中几课有」 */
  ['huiyuan.html', /每课都有讲解视频|其中 \d+ 课有讲解视频，其余陆续补上/g, videos >= lessons ? '每课都有讲解视频' : '其中 ' + videos + ' 课有讲解视频，其余陆续补上'],
  ['js/help.js', /全部 \d+ 课/g, '全部 ' + lessons + ' 课'],
  ['js/today.js', /全部 \d+ 课/g, '全部 ' + lessons + ' 课'],
  /* 奥数页自己的文案（2026-12-24）：总课数、有视频的课数、常见问题里二年级几课 */
  ['aoshu.html', /\d+ 课思维知识点/g, lessons + ' 课思维知识点'],
  ['aoshu.html', /一共 \d+ 课/g, '一共 ' + lessons + ' 课'],
  ['aoshu.html', /\d+ 课(配(?:了)? 3～8 分钟)/g, videos + ' 课$1'],
  ['aoshu.html', /二年级上 \d+ 课，从「乘法的意义」/g, '二年级上 ' + book('L2A') + ' 课，从「乘法的意义」'],
  ['aoshu.html', /二年级下 \d+ 课，从「有余数的除法」/g, '二年级下 ' + book('L2B') + ' 课，从「有余数的除法」'],
  ['aoshu.html', /三年级上 \d+ 课，从「乘法竖式」/g, '三年级上 ' + book('L3A') + ' 课，从「乘法竖式」'],
  ['aoshu.html', /三年级下 \d+ 课，从「认识小数」/g, '三年级下 ' + book('L3B') + ' 课，从「认识小数」']
]

var check = process.argv.indexOf('--check') >= 0
var stale = []
var texts = {}
RULES.forEach(function (r) {
  var f = path.join(ROOT, r[0])
  var s = texts[r[0]] != null ? texts[r[0]] : fs.readFileSync(f, 'utf8')
  if (!r[1].test(s)) {
    console.error('✗ ' + r[0] + ' 里找不到 ' + r[1] + '（文案改过了？规则要跟着改）')
    process.exit(1)
  }
  r[1].lastIndex = 0
  var t = s.replace(r[1], r[2])
  if (t !== s) stale.push(r[0])
  texts[r[0]] = t
})

if (check) {
  if (stale.length) {
    console.error('✗ 奥数课数 / 视频数和文案对不上（现在 ' + lessons + ' 课、' + videos + ' 课有视频）：' + stale.join('、'))
    console.error('请先运行：node tools/sync-aoshu-count.js，再跑 stamp-assets，把改动加进这次提交。')
    process.exit(1)
  }
  console.log('✓ 奥数课数 / 视频数和文案一致（' + lessons + ' 课、' + videos + ' 课有视频）')
} else {
  Object.keys(texts).forEach(function (k) { fs.writeFileSync(path.join(ROOT, k), texts[k]) })
  console.log((stale.length ? '已更新：' + stale.join('、') : '都是最新的') + '（' + lessons + ' 课、' + videos + ' 课有视频）')
}
