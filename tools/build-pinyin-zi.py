#!/usr/bin/env python3
"""拼音课用的「音节 → 汉字和词」表：js/pinyin-zi.js（2026-12-25）。改了 js/pinyin-words.js 或 js/shizi-ci-data.js 后重跑。

  pip install pypinyin && python3 tools/build-pinyin-zi.py

音节和字从两张词表里拆出来（拼音词库、二年级词语表），听写时家长照着念「爬坡的爬」。
每个字带上它别的读音（去掉声调），选读音的题不拿这些当错的选项。真有的「音节 + 声调」照抄 js/fuxi-yw.js 的 REAL_TONES。
"""
import json, os, re, subprocess
from pypinyin import pinyin, Style

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
NODE = r'''
for (const f of ['shizi-rj-data','pinyin-syllables','pinyin-words','shizi-ci-data']) require('./js/' + f + '.js')
const S = globalThis.SumSum, out = { chars: [], words: [] }
S.shiziRjData.BOOKS.rj1a.units.forEach(u => u.lessons.forEach(l => [...l[2]].forEach(c => out.chars.push(c))))
S.pinyinWords.forEach(w => out.words.push([w.hanzi, w.pinyin, 1]))
const ci = require('fs').readFileSync('js/shizi-ci-data.js', 'utf8')
for (const m of ci.matchAll(/([\u4e00-\u9fff]+)=([^|'\]]+)/g)) out.words.push([m[1], m[2].trim(), 0])
console.log(JSON.stringify(out))'''
data = json.loads(subprocess.run(['node', '-e', NODE], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
chars = set(data['chars'])
real = re.search(r"var REAL_TONES = \{\}\s*;\((.*?)\)\.split", open(ROOT + '/js/fuxi-yw.js', encoding='utf8').read(), re.S).group(1)
real = ''.join(re.findall(r"'([^']*)'", real)).strip()

TONES = str.maketrans('āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ', 'aaaaeeeeiiiioooouuuuüüüü')
MARK = re.compile('[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]')
# 词里读音特别、单念会听错的字，不拿来听写和选读音
SKIP = set('一不了着的地得么们子头啊呀吧呢哪那这谁还党共')
table = {}
easy = set()
for han, py, mine in data['words']:
    syl = py.split(' ')
    if len(syl) != len(han) or len(han) > 3 or '的' in han:
        continue
    for z, s in zip(han, syl):
        if z in SKIP or not MARK.search(s):
            continue  # 轻声不要
        cur = table.setdefault(s, {})
        if mine:
            easy.add((s, z))
        # 词要短；有词的盖掉单字的
        if z not in cur or (len(cur[z]) == 1 and len(han) > 1):
            cur[z] = han
rows = []
for s in sorted(table, key=lambda x: (x.translate(TONES), x)):
    zs = sorted(table[s], key=lambda z: ((s, z) not in easy, z not in chars, len(table[s][z]) == 1))[:3]
    cells = []
    for z in zs:
        alt = sorted({r.translate(TONES) for r in pinyin(z, heteronym=True)[0]} - {s.translate(TONES)})
        cells.append(z + ('*' if z in chars else '') + ':' + table[s][z] + (':' + ','.join(alt) if alt else ''))
    rows.append(s + ('' if any((s, z) in easy for z in zs) else '~') + ' ' + ' '.join(cells))
js = """/* 生成的，别手改：tools/build-pinyin-zi.py。一行一个音节：读音、字（* = 一年级上册识字表里有，能印在纸上）、组的词、别的读音；读音后面带 ~ 的只在二年级词语表里有，少出 */
;(function (root) {
  'use strict'
  var TEXT = `
%s
`
  /* 真有的「音节 + 声调」（同 js/fuxi-yw.js REAL_TONES） */
  var REAL = '%s'
  var real = Object.create(null)
  REAL.split(' ').forEach(function (x) { var m = /^(\\D+)(\\d+)$/.exec(x); real[m[1]] = m[2] })
  var list = TEXT.trim().split('\\n').map(function (line) {
    var p = line.split(' ')
    return { s: p[0].replace('~', ''), hard: p[0].slice(-1) === '~', zi: p.slice(1).map(function (c) {
      var x = c.split(':')
      return { z: x[0].charAt(0), print: x[0].length > 1, word: x[1], alt: x[2] ? x[2].split(',') : [] }
    }) }
  })
  root.SumSum = root.SumSum || {}
  root.SumSum.pinyinZi = { list: list, real: real }
})(typeof window !== 'undefined' ? window : globalThis)
""" % ('\n'.join(rows), real)
open(ROOT + '/js/pinyin-zi.js', 'w', encoding='utf8').write(js)
print(len(rows), '个音节', len(js), '字节')
