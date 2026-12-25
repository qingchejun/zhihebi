#!/usr/bin/env node
/*
 * 列出一课题库里的全部变式（2026-12-25）：写分镜前先看，免得为了时长悄悄漏讲。在仓库根目录跑：
 *   node tools/video/themes.js <课 id>          每个变式一道例题 + 可以贴进 scenes.js 的 S.jiang 模板
 *   node tools/video/themes.js <课 id> --json   只出 { '题型:变式': '例题' }（new.sh 写进工作文件夹 themes.json，make.py check 用它核对）
 * 变式 = 出题器给每道题标的 theme；没标的题型只列题型本身。「入 / 提 / 挑」是哪几档会出。
 */
'use strict'
const path = require('path')
const JS = path.resolve(__dirname, '../../js')
globalThis.window = globalThis
require(path.join(JS, 'render.js'))
require(path.join(JS, 'aoshu-topics.js'))
const id = process.argv[2]
if (!id) { console.error('用法：node tools/video/themes.js <课 id> [--json]'); process.exit(1) }
/* 有的课借用前面课的画图函数（二下 22 借 21 的），按大纲顺序都载一遍 */
for (const o of SumSum.aoshu.OUTLINE) { try { require(path.join(JS, 'aoshu-topic-' + o.id + '.js')) } catch (e) { if (o.id === id) throw e } }
const T = SumSum.aoshu.topics[id]
const D = [['L1', '入'], ['L2', '提'], ['L3', '挑']]
const M = {}
for (const v of T.variants) {
  for (const [d, n] of D) for (let i = 0; i < 300; i++) {
    let q = null
    try { q = v.gen({ difficulty: d }) } catch (e) {}
    if (!q) continue
    const k = v.id + (q.theme ? ':' + q.theme : '')
    const m = M[k] = M[k] || { v, lv: {}, stem: '' }
    m.lv[n] = 1
    const s = String(q.stem || q.expr || q.html || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ')
    if (!m.stem || (s && s.length < m.stem.length)) m.stem = s
  }
  if (!Object.keys(M).some(k => k.split(':')[0] === v.id)) M[v.id] = { v, lv: {}, stem: '（没出出来，看出题器）' }
}
if (process.argv[3] === '--json') {
  console.log(JSON.stringify(Object.fromEntries(Object.entries(M).map(([k, m]) => [k, m.stem]))))
} else {
  for (const [k, m] of Object.entries(M)) console.log(`${k}（${m.v.label}，${Object.keys(m.lv).join('')}）${m.stem.slice(0, 110)}`)
  console.log('\n  /* 变式讲没讲：写「第几场 + 例题 / 你来试 / 挑战」，和别的变式同一步的写「同 xx」，不讲的写「不讲：理由」，上线前告诉站长 */\n  S.jiang = {\n' + Object.keys(M).map(k => `    '${k}': ''`).join(',\n') + '\n  }')
}
