/**
 * 使用说明跟得上侧栏吗（2026-11-29）。用法：node tools/check-help.js
 *
 * 侧栏每个入口（tools/rail.py 生成，从页面里的 data-module 读）在 js/help.js 里都要有一节：
 * SLUG 里有它，指向的那一节在 SECTIONS 里存在。新加板块忘了写说明，这里会报出来（提交钩子在跑）。
 * 另外核对：别的页面链到的说明锚点（#print、#backup、#changelog）都还在。
 */
'use strict'
var fs = require('fs')
var path = require('path')
var ROOT = path.join(__dirname, '..')
var help = fs.readFileSync(path.join(ROOT, 'js/help.js'), 'utf8')

var bad = []
var ids = {}
var re = /\[\s*'[^']*',\s*'([a-z-]+)',\s*'[^']+',/g
var m
while ((m = re.exec(help))) ids[m[1]] = 1
var slugSrc = /var SLUG = \{([\s\S]*?)\}/.exec(help)
var slug = {}
if (!slugSrc) bad.push('js/help.js 里找不到 SLUG')
else {
  var r2 = /'([^']+)':\s*'([a-z-]+)'/g
  while ((m = r2.exec(slugSrc[1]))) slug[m[1]] = m[2]
}

var modules = {}
fs.readdirSync(ROOT).filter(function (f) { return /\.html$/.test(f) }).forEach(function (f) {
  var t = fs.readFileSync(path.join(ROOT, f), 'utf8')
  var r3 = /class="rail-link[^"]*"[^>]*data-module="([^"]+)"/g
  while ((m = r3.exec(t))) modules[m[1]] = 1
})
var skip = { '使用说明': 1 }
var names = Object.keys(modules).filter(function (k) { return !skip[k] })
if (names.length < 10) bad.push('侧栏入口读到的太少（' + names.length + ' 个），读法可能坏了')
names.forEach(function (k) {
  if (!slug[k]) bad.push('侧栏「' + k + '」在 js/help.js 的 SLUG 里没有对应的一节')
  else if (!ids[slug[k]]) bad.push('侧栏「' + k + '」指向的 #' + slug[k] + ' 在 SECTIONS 里不存在')
})
;['print', 'backup', 'changelog', 'start'].forEach(function (id) {
  if (!ids[id]) bad.push('别的页面会链到 #' + id + '，说明里不能没有这一节')
})

if (bad.length) {
  bad.forEach(function (b) { console.log('✗ ' + b) })
  process.exit(1)
}
console.log('✓ 使用说明：侧栏 ' + names.length + ' 个入口都有对应的一节，共 ' + Object.keys(ids).length + ' 节')
