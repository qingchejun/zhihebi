/*
 * 重新生成 aoshu.html「全部课程」里各册的课程列表（读 OUTLINE、视频登记表、免费课）。
 * 用法：node tools/build-aoshu-lessons-list.js   （改完大纲、登记视频后跑一次，再 stamp-assets）
 * 只替换 <h3 data-book="…"> 到下一个 <h3 data-book / <h2> 之间的内容；册标题里的课数一起更新。
 */
'use strict'
var fs = require('fs')
var path = require('path')
var ROOT = path.join(__dirname, '..')
globalThis.window = undefined
require(path.join(ROOT, 'js/aoshu-topics.js'))
require(path.join(ROOT, 'js/aoshu-videos.js'))
var A = globalThis.SumSum.aoshu
var V = globalThis.SumSum.aoshuVideos || A.videos
function hasVideo(id) {
  try { return !!(V && V.of && V.of(id)) } catch (e) { return false }
}
function li(o) {
  return '<li><span>' + o.no + '</span>' + (o.adv ? o.name.replace(/（进阶）$/, '') : o.name) +
    (o.adv ? '<small class="adv">进阶</small>' : '') +
    (hasVideo(o.id) ? '<small>有视频</small>' : '') +
    (A.FREE.indexOf(o.id) >= 0 ? '<small class="free">免费</small>' : '') + '</li>'
}
var file = path.join(ROOT, 'aoshu.html')
var html = fs.readFileSync(file, 'utf8')
A.STAGES.forEach(function (st) {
  var B = A.OUTLINE.filter(function (o) { return o.stage === st.code })
  var re = new RegExp('<h3 data-book="' + st.code + '">[^<]*</h3>[\\s\\S]*?(?=\\n\\s*<h3 data-book|\\n\\s*<h2>)')
  if (!re.test(html)) return
  var body = '<h3 data-book="' + st.code + '">' + st.name + '（' + B.length + ' 课）</h3>\n'
  if (B.some(function (o) { return o.theme })) {
    var themes = []
    B.forEach(function (o) { if (themes.indexOf(o.theme) < 0) themes.push(o.theme) })
    body += themes.map(function (t) {
      var T = B.filter(function (o) { return o.theme === t })
      return '        <h4>' + t + '（' + T[0].no + '～' + T[T.length - 1].no + '）</h4>\n        <ol class="bi-lessons">' + T.map(li).join('') + '</ol>'
    }).join('\n')
  } else body += '        <ol class="bi-lessons">' + B.map(li).join('') + '</ol>'
  html = html.replace(re, body)
})
fs.writeFileSync(file, html)
console.log('aoshu.html 课程列表已重新生成')
