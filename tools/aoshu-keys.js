#!/usr/bin/env node
/*
 * 每个题型每档能出多少道不同的题（2026-12-24）。做完新课、改完出题器跑一下，不够 8 道的想办法补。
 *   node tools/aoshu-keys.js <id> [<id>…]     列出这几课每个题型每档的不同题数、单出 10 道能出几道、返回 null 的比例、耗时
 *   node tools/aoshu-keys.js --all            二年级旧课以外全部课，只列不够 8 道的（几分钟）
 * 只是数一数，不拦上线。图形固定的题型（大方格、星形图）和入门档天生少的，心里有数就行。
 */
'use strict'
var fs = require('fs'), path = require('path')
var ROOT = path.resolve(__dirname, '..')
globalThis.window = globalThis
require(path.join(ROOT, 'js/render.js'))
require(path.join(ROOT, 'js/aoshu-topics.js'))
fs.readdirSync(path.join(ROOT, 'js')).filter(function (f) { return /^aoshu-topic-/.test(f) }).forEach(function (f) { require(path.join(ROOT, 'js', f)) })
var A = globalThis.SumSum.aoshu, args = process.argv.slice(2), all = args[0] === '--all'
if (!args.length) { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]); process.exit(1) }
var ids = all ? A.OUTLINE.filter(function (o) { return o.stage !== 'L2' }).map(function (o) { return o.id }) : args
ids.forEach(function (id) {
  var t = A.topics[id]
  if (!t) { console.log('没有这一课：' + id); process.exitCode = 1; return }
  t.variants.forEach(function (v) {
    ;['L1', 'L2', 'L3'].forEach(function (d) {
      var keys = new Set(), nul = 0, n = 0, t0 = Date.now()
      while (n < 3000 && Date.now() - t0 < 2000 && !(all && keys.size >= 8)) { n++; var q = v.gen({ difficulty: d }); q ? keys.add(q.key) : nul++ }
      if (all && keys.size >= 8) return
      var set = { difficulty: d, count: 10 }; set[v.setting] = true
      var t1 = Date.now(), r = A.util.generateFrom([v], set)
      console.log((keys.size < 8 ? '✗ ' : '  ') + id + ' ' + v.id + ' ' + d + '「' + v.label + '」不同的题 ' + keys.size + '，单出 10 道出 ' + (r.questions || r).length + '，null ' + Math.round(100 * nul / n) + '%，出一组 ' + (Date.now() - t1) + ' 毫秒' + (v.def === false ? '（默认不出）' : ''))
    })
  })
})
