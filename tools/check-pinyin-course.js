'use strict'
/*
 * 拼音新课（js/pinyin-course.js、js/pinyin-letters.js、js/pinyin-paper.js，2026-12-25）：
 *   1. 字母 63 个齐全、样子不重样；
 *   2. 词库每课够不够；
 *   3. 出题：不超纲、纸上的汉字只用一上识字表的、选项都是真有的音且只有一个对、不重题；
 *   4. 练习机制：小测全对就过、第二天错 2 题以内过、错得多只练错的、最多连练 3 天、错题隔天和隔 3 天各考一次、旧进度接得上；
 *   5. 纸样能画出来，答案页带 -ans。
 * node tools/check-pinyin-course.js
 */
const assert = require('node:assert/strict')
for (const f of ['shizi-rj-data', 'pinyin-syllables', 'pinyin-words', 'pinyin-data', 'pinyin-core', 'pinyin-letters', 'pinyin-zi', 'pinyin-fen', 'pinyin-du-data', 'pinyin-du', 'pinyin-course', 'pinyin-paper', 'sheets-core']) require('../js/' + f + '.js')
const S = globalThis.SumSum
const C = S.pinyinCourse
const P = S.pinyin
const L = S.pinyinLetters

/* ---------- 字母 ---------- */
assert.equal(L.ALL.filter(x => x.type === 'sheng').length, 23)
assert.equal(L.ALL.filter(x => x.type === 'yun').length, 24)
assert.equal(L.WHOLE.length, 16)
assert.equal(new Set(L.ALL.map(x => x.look)).size, 47, '样子不重样')
assert.ok(L.ALL.every(x => x.look && x.pic && x.mouth && x.write))
for (const l of C.LESSONS.filter(l => l.pages)) assert.deepEqual(L.ALL.filter(x => x.lesson === l.n).map(x => x.id).sort(), l.letters.slice().sort(), '第 ' + l.n + ' 课的字母')
for (const w of L.WHOLE) assert.equal(C.parse(w.say).lesson, w.lesson, w.id)
assert.equal(L.rhyme('n'), '一座拱桥 n n n')
/* 别家的口诀不能再出现（旧教学卡、闪卡都换了） */
for (const f of ['pinyin-data', 'pinyin-cards', 'pinyin-letters', 'pinyin-course']) {
  const text = require('fs').readFileSync(__dirname + '/../js/' + f + '.js', 'utf8')
  for (const w of ['拐棍', '两扇门', '门洞', '一把雨伞', '真淘气', '大肚子伯伯', '小椅子', '切开西瓜', '树杈']) assert.ok(!text.includes(w), f + ' 里还有「' + w + '」')
}

/* ---------- 词库 ---------- */
const need = { 2: 14, 3: 24, 4: 28, 5: 22, 6: 10, 7: 33, 8: 26, 9: 26, 10: 80, 11: 26, 12: 110, 13: 120 }
for (const k in need) assert.ok(C.WORDS.filter(w => w.lesson === Number(k)).length >= need[k], '第 ' + k + ' 课的词要 ' + need[k] + ' 个')
assert.equal(C.lessonOf('lǜ yè'), 11, 'ye 是第 11 课的')
assert.equal(C.lessonOf('guā'), 4)
assert.equal(C.parse('xué').fin, 'üe')
assert.equal(C.withTone('liu', 4), 'liù')
assert.equal(C.withTone('shui', 3), 'shuǐ')
assert.equal(C.joined(['q', 'ún']), 'qún')
assert.equal(C.joined(['x', 'i', 'ǎo']), 'xiǎo')

/* ---------- 出题 ---------- */
const han = new Set()
S.shiziRjData.BOOKS.rj1a.units.forEach(u => u.lessons.forEach(l => [...l[2]].forEach(c => han.add(c))))
function checkSheet(sheet, tag) {
  const items = sheet.groups.flatMap(g => g.items)
  assert.deepEqual(items.map(it => it.id), items.map((_, i) => String(i + 1)), tag + ' 题号连着')
  const k = sheet.plan.lesson
  for (const it of items) {
    const where = tag + ' 第 ' + it.id + ' 题 ' + it.t + ' ' + it.text
    if (it.lesson >= C.DU) { checkDu(it, where); continue }
    if (it.lesson >= C.FEN) { checkFen(it, where); continue }
    assert.ok(C.CATS[it.cat], where + ' 没有类别')
    const syl = ['pick', 'ear', 'dict', 'fill'].includes(it.t) ? [] : it.text.split(' ')
    for (const s of syl.concat(it.opts || [])) {
      const x = C.parse(s)
      if (!x && it.t === 'mark') { assert.ok(L.byId[C.bare(s)].lesson <= k, where + ' 超纲'); continue }
      if (!x) { assert.ok(L.byId[s], where + ' 不是音节也不是字母'); assert.ok(L.byId[s].lesson <= k, where + ' 超纲'); continue }
      assert.ok(x.lesson <= k, where + ' 超纲：' + s)
    }
    if (it.opts) {
      assert.equal(new Set(it.opts).size, 2, where + ' 两个选项')
      assert.ok(it.opts.includes(it.ans), where)
      if (it.lesson > 1) for (const o of it.opts) assert.ok(C.real(C.bare(o), C.toneOf(o)) , where + ' 没有这个音 ' + o)
    }
    if (it.t === 'pick' || it.t === 'fill') for (const c of it.han) assert.ok(han.has(c), where + ' 没学过的字 ' + c)
    if (it.t === 'pick') assert.ok(!S.pinyinZi.list.find(e => e.s === it.ans).zi.find(z => z.z === it.han).alt.includes(C.bare(it.opts.find(o => o !== it.ans))), where + ' 两个都对')
    if (it.t === 'fill') { const w = C.WORDS.find(x => x.han === it.han); assert.equal(it.syl.map(x => Array.isArray(x) ? x[0] + it.ans + x[1] : x).join(' '), w.py, where) }
    if (it.t === 'mark') assert.equal(C.withTone(it.show, it.tone), it.ans, where)
    if (it.t === 'dict' || it.t === 'ear') assert.ok(it.say.startsWith(it.ans), where)
    if (it.t === 'home') for (const n of [1, 2, 3, 4]) assert.equal(it.text.split(' ').filter(s => C.toneOf(s) === n).length, 2, where)
    if (it.t === 'uv') assert.equal(it.text.split(' ').filter(s => C.parse(s).fin === 'u').length, 3, where)
    if (it.t === 'whole') assert.ok(L.byId[C.bare(it.text)] && L.byId[C.bare(it.text)].type === 'whole', where + ' 不是整体认读')
    if (it.t === 'join') assert.equal(C.joined(it.parts), it.text, where)
  }
  return items
}
const BASE = C.LESSONS.filter(l => l.pages)
assert.equal(BASE.length, 13)
const counts = { 1: 22, 2: 23, 3: 24, 4: 24, 5: 21, 6: 22, 7: 23, 8: 26, 9: 25, 10: 25, 11: 25, 12: 24, 13: 23 }
for (const l of BASE) {
  const seen = new Set()
  for (let i = 0; i < 60; i++) {
    const sheet = C.lessonSheet('2026-12-25', l.n, 'known', 0, { seed: 'k' + i })
    const items = checkSheet(sheet, '第 ' + l.n + ' 课 已经学过 #' + i)
    assert.ok(items.length <= counts[l.n] && items.length >= counts[l.n] - 1, '第 ' + l.n + ' 课题数 ' + items.length) /* 字少的课，词里用过的字不再选，偶尔少一题 */
    assert.equal(sheet.groups[0].items.length, 6, '小测 6 题')
    assert.equal(items[5].t, 'dict', '小测最后一题是听写')
    const texts = items.filter(it => !['row', 'home', 'uv', 'mix', 'letter'].includes(it.t)).map(it => it.ans && it.t !== 'fill' ? it.ans : it.text)
    if (l.n > 1) assert.equal(new Set(texts).size, texts.length, '第 ' + l.n + ' 课同一张里重了：' + texts)
    seen.add(items.map(it => it.text).join())
    for (let p = 0; p < l.pages.length; p++) {
      const f = C.lessonSheet('2026-12-25', l.n, 'first', p, { seed: 'f' + i })
      const n = checkSheet(f, '第 ' + l.n + ' 课 第一次学 ' + p + ' #' + i).length
      assert.ok(n >= 7 && n <= 16, '第一次学题数 ' + n)
      f.groups.filter(g => g.items[0].t === 'join').forEach((g, j) => assert.ok(g.items.length >= 3, '拼一拼不少于 3 题：' + l.n + ' ' + p))
    }
  }
  assert.ok(seen.size > 55, '第 ' + l.n + ' 课换一张真的换了题')
  assert.deepEqual(C.known(l.n, 'x'), C.known(l.n, 'x'), '同一个种子同一张')
}

/* ---------- 第 14～19 课：分清楚 ---------- */
assert.equal(C.LAST, 31)
assert.equal(C.LESSONS.length, 31)
assert.deepEqual(C.LESSONS.map(l => l.n), C.LESSONS.map((_, i) => i + 1))
const fs = require('fs')
const fileOf = it => __dirname + '/../img/pinyin/audio/' + C.audioKey(it.ans) + '.mp3'
function checkFen(it, where, recentOk) {
  const g = C.groupOf(it.lesson, it.pt)
  assert.ok(g, where + ' 没有这组')
  assert.ok(C.CATS[it.cat], where + ' 没有类别')
  assert.ok(!/undefined|NaN/.test(JSON.stringify(it)), where)
  const letters = ['circle', 'frow', 'dletter'].includes(it.t)
  const half = it.pt === 'iuui' && ['pair', 'ear'].includes(it.t) /* 直接比 iu ui 后半边 */
  if (!letters && !half) for (const x of (['syl', 'pair', 'srow', 'sort', 'word', 'twist'].includes(it.t) ? it.text.replace(/[,.]/g, '').split(' ') : it.opts || [])) {
    assert.ok(C.parse(x), where + ' 不是音节 ' + x)
    if (C.toneOf(x)) assert.ok(C.real(C.bare(x), C.toneOf(x)) || it.han, where + ' 没有这个音 ' + x)
  }
  if (it.opts) {
    assert.equal(new Set(it.opts).size, 2, where)
    assert.ok(it.opts.includes(it.ans), where)
    if (!half) { const v = it.opts.map(o => C.sideOf(g, o)); assert.ok(v[0] && v[1] && v[0] !== v[1], where + ' 两个选项要一边一个 ' + it.opts) }
  }
  if (it.t === 'circle') assert.equal(it.text.split(' ').filter(x => x === it.target).length, 3, where)
  if (it.t === 'pick') {
    assert.ok(han.has(it.han), where + ' 没学过的字')
    assert.ok(!S.pinyinZi.list.find(e => e.s === it.ans).zi.find(z => z.z === it.han).alt.includes(C.bare(it.opts.find(o => o !== it.ans))), where + ' 两个都对')
  }
  if (it.t === 'mean') { assert.equal(new Set(it.hans).size, 2, where); assert.ok(it.hans.includes(it.ans), where); for (const c of it.hans.join('')) assert.ok(han.has(c), where + ' 没学过的字 ' + c) }
  if (it.t === 'fill') {
    for (const c of it.han) assert.ok(han.has(c), where + ' 没学过的字 ' + c)
    const w = C.WORDS.concat(g.mixed).find(x => x.han === it.han)
    assert.equal(it.syl.map(x => Array.isArray(x) ? x[0] + it.ans + x[1] : x).join(' '), w.py, where)
  }
  if (it.t === 'link') { assert.equal(it.pairs.length, 4, where); assert.equal(new Set(it.hans).size, 4, where); for (const c of it.hans) assert.ok(han.has(c), where) }
  if (it.t === 'sort') { const x = it.text.split(' '); assert.equal(x.length, 8, where); assert.equal(new Set(x).size, 8, where + ' 重了'); for (const v of it.cols) assert.equal(x.filter(y => C.sideOf(g, y) === v).length, 8 / it.cols.length, where) }
  if (['ear', 'dict', 'dletter', 'hmark'].includes(it.t)) { assert.ok(it.say.startsWith(it.ans), where); assert.ok(fs.existsSync(fileOf(it)), where + ' 缺录音 ' + C.audioKey(it.ans)) }
}
const newSounds = new Set()
for (const l of C.LESSONS.filter(l => l.fen)) {
  assert.ok(l.groups.length >= 3 && l.one)
  const short = new Set()
  for (const g of l.groups) {
    assert.ok(g.how && g.tip, g.key)
    for (const w of g.mixed.concat(g.twist)) assert.equal(w.py.replace(/[,.]/g, '').split(' ').length, w.han.replace(/[，。]/g, '').length, w.han)
    if (g.mixed.length && g.side !== 'shape') for (const w of g.mixed) assert.equal(new Set(w.py.split(' ').map(s => s === 'yè' ? 'ie' : C.sideOf(g, s)).filter(Boolean)).size, 2, g.key + ' ' + w.han + ' 要两边都有')
    const need = C.fenSpec(g).reduce((n, [, spec]) => n + Object.values(spec).reduce((a, b) => a + b, 0), 0)
    const seen = new Set()
    for (let i = 0; i < 60; i++) {
      const sheet = C.lessonSheet('2026-12-25', l.n, 'group', g.key, { seed: 'g' + i })
      const items = sheet.groups.flatMap(x => x.items)
      assert.deepEqual([sheet.plan.stage, sheet.plan.group], ['group', g.key])
      assert.deepEqual(items.map(it => it.id), items.map((_, n) => String(n + 1)))
      items.forEach(it => { assert.equal(it.pt, g.key); checkFen(it, '第 ' + l.n + ' 课 ' + g.key + ' #' + i + ' ' + it.t + ' ' + it.text) })
      if (items.length < need) short.add(g.key + ' ' + items.length + '/' + need)
      assert.ok(items.length >= need - 5, g.key + ' 题太少 ' + items.length + '/' + need)
      const zi = items.filter(it => ['pick', 'word', 'fill'].includes(it.t)).map(it => it.t + it.han)
      assert.equal(new Set(zi).size, zi.length, g.key + ' 同一张里重了 ' + zi)
      seen.add(items.map(it => it.text).join())
      const re = C.redraw(sheet, i, 'N')
      assert.deepEqual([re.plan, re.groups.map(x => x.label)], [sheet.plan, sheet.groups.map(x => x.label)])
      if (i < 3) {
        const [q, a] = S.pinyinPaper.sheets(sheet)
        assert.ok(!/undefined|NaN|\[object/.test(q + a), g.key + ' 纸上有空值')
      }
    }
    assert.ok(seen.size > 50, g.key + ' 换一张真的换了题')
  }
  if (short.size) console.log('  题库偏小：第 ' + l.n + ' 课 ' + [...short].join('、'))
  for (let i = 0; i < 60; i++) {
    const sheet = C.lessonSheet('2026-12-25', l.n, 'quiz', 0, { seed: 'q' + i })
    const items = sheet.groups.flatMap(x => x.items)
    assert.equal(items.length, 8, '第 ' + l.n + ' 课小测 8 题')
    assert.deepEqual([...new Set(items.map(it => it.pt))].sort(), l.groups.map(g => g.key).sort(), '每组都测到')
    items.forEach(it => checkFen(it, '第 ' + l.n + ' 课小测 #' + i + ' ' + it.t + ' ' + it.text))
  }
  for (const [f] of C.audioOf(l.n)) if (!fs.existsSync(__dirname + '/../img/pinyin/audio/' + f + '.mp3')) newSounds.add(f)
}
assert.deepEqual([...newSounds], [], '缺录音')

/* ---------- 第 20～31 课 ---------- */
const DD = S.pinyinDuData
const U = S.pinyinDu
const lenOf = t => (t.match(/[\u4e00-\u9fff]/g) || []).length
/* 内容本身 */
DD.SENT.forEach(x => {
  assert.equal(x.py.replace(/[^a-zA-Zà-üāēīōūǎěǐǒǔǖǘǚǜ ]/g, '').split(' ').filter(Boolean).length, lenOf(x.han), x.han)
  assert.ok(x.q.endsWith('?') && x.a, x.han)
  const n = lenOf(x.han)
  assert.ok([[4, 5], [6, 7], [8, 9], [10, 12]][x.lv][0] <= n && n <= [[4, 5], [6, 7], [8, 9], [10, 12]][x.lv][1], x.han + ' ' + n + ' 字，档不对')
})
assert.equal(DD.STORY.P.length, 12); assert.equal(DD.STORY.H.length, 12)
for (const k of 'PH') for (const x of DD.STORY[k]) {
  const n = Array.from(x.han).length
  assert.ok(k === 'P' ? n >= 38 && n <= 62 : n >= 78 && n <= 105, x.name + ' ' + n + ' 字')
  assert.equal(x.q.length, 3)
  assert.equal(x.q.filter(q => q.t === 'judge').length, 1)
}
/* 拼音都读得了：每个音节真有，轻声、儿化除外 */
const okSyl = y => { const b = y.toLowerCase().replace(/[^a-zà-üāēīōūǎěǐǒǔǖǘǚǜ]/g, ''); const base = C.toneOf(b) ? b : b; return S.pinyinSyllables.split(C.bare(base)) || C.parse(base) || ['a', 'e', 'er', 'ang', 'ai', 'ou', 'o', 'an', 'ao', 'en'].includes(C.bare(base)) }
for (const text of DD.SENT.flatMap(x => [x.py, x.q]).concat(DD.RIDDLE.map(x => x.py), DD.STORY.P.map(x => x.py), DD.STORY.H.map(x => x.ruby.map(y => y[1]).filter(Boolean).join(' ')), DD.DICT.map(x => x.py), DD.NOTE.map(x => x.py))) for (const y of text.split(' ')) assert.ok(okSyl(y), '没有这个音 ' + y)
function checkDu(it, where) {
  assert.ok(C.CATS[it.cat], where + ' 没有类别')
  assert.ok(!/undefined|NaN|null/.test(JSON.stringify(it)), where + JSON.stringify(it))
  const zi = s => { for (const c of s.replace(/[^\u4e00-\u9fff]/g, '')) assert.ok(han.has(c), where + ' 没学过的字 ' + c) }
  if (['third', 'yibu', 'd2'].includes(it.t)) { assert.equal(new Set(it.opts).size, 2, where); assert.ok(it.opts.includes(it.ans), where) }
  if (it.t === 'yibu') { const [a, b] = it.ans.split(' '); assert.equal(C.toneOf(a), C.toneOf(b) === 4 || it.han[1] === '个' ? 2 : 4, where + ' 变调'); zi(it.han) }
  if (it.t === 'third') { const [a, b] = it.text.split('\u00a0'); const w = it.ans.split(' '); assert.equal(C.toneOf(w[0]), C.toneOf(b) === 3 ? 2 : 3, where); assert.equal(w[1], b, where) }
  if (it.t === 'mid') { const [a, b] = it.text.split(' '); assert.ok(C.parse(a).med && !C.parse(b).med && C.toneOf(a) === C.toneOf(b), where) }
  if (it.t === 'zcirc') { const w = it.text.split(' ').filter(s => L.byId[C.bare(s)] && L.byId[C.bare(s)].type === 'whole'); assert.equal(w.length, 3, where); assert.deepEqual(w.sort(), it.ans.split(' ').sort()) }
  if (['wlink', 'abl'].includes(it.t)) assert.equal(new Set(it.hans).size, it.pairs.length, where)
  if (it.t === 'odd') { assert.equal(new Set(it.all).size, 4, where); assert.equal(DD.KINDS.filter(k => it.all.every(h => k.list.some(w => w.han === h))).length, 0, where); assert.equal(DD.KINDS.filter(k => it.all.filter(h => k.list.some(w => w.han === h)).length === 3).length, 1, where) }
  if (it.t === 'fix') { assert.notEqual(it.show, it.ans, where); assert.equal(C.bare(it.show), C.bare(it.ans), where) }
  if (['tmark', 'idot'].includes(it.t)) assert.equal(C.withTone(it.show, it.tone), it.ans, where)
  if (it.t === 'uzi') assert.equal(C.joined(it.parts), it.ans.replace(/ü/, 'ü') && C.joined(it.parts), where), assert.equal(/[üǖǘǚǜ]/.test(it.ans), 'nl'.includes(it.parts[0]), where)
  if (['zw', 'ww', 'note', 'k1', 'k3', 'd1', 'd3', 'd4'].includes(it.t)) zi(it.han)
  if (it.t === 'k2') { zi(it.show + it.hans.join('')); assert.ok(it.hans.includes(it.ans) && new Set(it.hans).size === it.hans.length && it.hans.length > 1, where) }
  if (it.t === 'k1') assert.match(it.ans, /^[a-z]+$/, where)
  if (it.t === 'd1') assert.equal(it.ans.toLowerCase(), C.bare(it.py)[0], where)
  if (it.t === 'd2') { const [a, b] = it.opts.map(C.bare); assert.ok(a !== b && C.bare(it.ans) === [a, b].sort()[0], where) }
  if (it.t === 'd3') { const t = it.table; assert.deepEqual(t.map(x => x[0]), t.map(x => x[0]).slice().sort(), where); t.forEach((x, i) => i && assert.ok(x[1] > t[i - 1][1], where)); assert.equal(String(t.find(x => x[0] === C.bare(it.py))[1]), it.ans, where) }
  if (it.t === 'sep') assert.equal(it.ans.replace(/’/g, ''), it.text.replace(/ /g, ''), where), assert.equal(it.ans.includes('’'), /^[aoeāáǎàōóǒòēéěè]/.test(it.text.split(' ')[1]), where)
  if (['cap', 'caps'].includes(it.t)) assert.ok(it.ans !== it.text && it.ans.toLowerCase() === it.text, where)
  if (it.t === 'sq') assert.ok(it.judge ? ['对', '错'].includes(it.ans) : it.opts.length === 2 && it.opts.some(o => o.h === it.ans), where)
  const f = it.aud || (it.say ? C.audioKey(it.ans) : '')
  if (f) assert.ok(fs.existsSync(__dirname + '/../img/pinyin/audio/' + f + '.mp3'), where + ' 缺录音 ' + f)
}
for (const l of C.LESSONS.filter(l => l.du)) {
  assert.ok(l.one && l.teach.length && l.wrong.length)
  /* 题库里每一条都查一遍 */
  for (const t of new Set(l.steps.flatMap(x => Object.keys(x[1])))) if (!l.days) C.bank(t, l.n).forEach(it => checkDu(it, '第 ' + l.n + ' 课题库 ' + t + ' ' + it.text))
  const seen = new Set()
  const need = l.steps.reduce((n, x) => n + Object.values(x[1]).reduce((a, b) => a + b, 0), 0)
  for (let i = 0; i < 40; i++) {
    const sheet = C.lessonSheet('2026-12-25', l.n, 'paper', 0, { seed: 'd' + i })
    const items = sheet.groups.flatMap(g => g.items)
    assert.deepEqual(items.map(it => it.id), items.map((_, n) => String(n + 1)))
    if (!l.days) assert.equal(items.length, need, '第 ' + l.n + ' 课题数'); else assert.equal(items.length, 8)
    items.forEach(it => checkDu(it, '第 ' + l.n + ' 课 #' + i + ' ' + it.t + ' ' + it.text))
    const texts = items.map(it => it.t + it.text)
    assert.equal(new Set(texts).size, texts.length, '第 ' + l.n + ' 课重题 ' + texts)
    seen.add(texts.join())
    if (i < 5) { const [q, a] = S.pinyinPaper.sheets(sheet); assert.ok(!/undefined|NaN|\[object/.test(q + a), '第 ' + l.n + ' 课纸上有空值') }
    assert.deepEqual(C.redraw(sheet, i, 'N').plan, sheet.plan)
  }
  assert.ok(seen.size > (l.days ? 30 : 38), '第 ' + l.n + ' 课换一张真的换了题')
}
/* 16 个整体认读，一张里正好各一个 */
{ const it = C.lessonSheet('2026-12-25', 21, 'paper', 0, { seed: 'w' }).groups[0].items; assert.equal(new Set(it.map(x => C.bare(x.text))).size, 16) }
/* 小音节表里问的字，都找得到；第 14 课三拼占一半 */
{ const it = C.lessonSheet('2026-12-25', 20, 'paper', 0, { seed: 'w' }).groups[1].items; assert.equal(it.filter(x => C.parse(x.text).med).length, 8) }

/* ---------- 练习机制 ---------- */
function kid(wrong, opts) {
  const sheets = []
  const marks = {}
  return {
    sheets, marks,
    day(date, o) {
      const sheet = C.daily(date, sheets, marks, { id: 'T' + sheets.length, by: 'passed', ...opts, ...o }) /* 这里查的是按「过没过」往下走的那套；综合卷在后面单独查 */
      if (!sheet) return null
      checkSheet(sheet, date + ' ' + sheet.plan.stage)
      sheets.push(sheet)
      /* 走真的打分：和打分抽屉同一套（小测没错，下面没做的不算） */
      const quiz = sheet.groups.find(g => g.role === 'quiz')
      const rec = { units: sheet.groups.map(g => ({ key: g.id, phase: g.phase, parent: g.phase === 'check' ? quiz.id : null })), items: sheet.groups.flatMap(g => g.items.map(it => ({ key: it.id, unit: g.id }))) }
      const miss = sheet.groups.flatMap(g => g.items.filter(it => wrong(it, g, sheet)).map(it => it.id))
      const res = S.sheetsCore.pinyinResults(rec, miss)
      marks[sheet.id] = Object.fromEntries(Object.entries(res).map(([id, r]) => [id, { result: r }]))
      return sheet
    }
  }
}
const D0 = '2026-12-25'
const at = n => P.addDays(D0, n)

/* 全会的孩子：32 天走完 31 课，之后隔天一张 */
{
  const k = kid(() => false)
  for (let i = 0; i < 32; i++) {
    const s = k.day(at(i))
    /* 第 25 课两篇短文分两天 */
    assert.deepEqual([s.plan.stage, s.plan.lesson], [i === 25 ? 'practice' : 'start', i < 25 ? i + 1 : i])
    if (s.plan.lesson === 25) { assert.equal(s.plan.page, i - 24); assert.equal(s.groups[0].items[0].t, i === 24 ? 'story' : 'ruby') } else if (i) assert.ok(s.groups.at(-1).label === '以前学过的' && s.groups.at(-1).items.length >= 3)
  }
  assert.equal(k.day(at(32)), null, '昨天刚做过、没错题，歇一天')
  const s = k.day(at(33))
  assert.equal(s.plan.stage, 'mix')
  assert.equal(k.day(at(34)), null)
  assert.match(C.progressText(k.sheets, k.marks, at(35)), /31 课里学过 31 课 · 没有待练的错题/)
}
/* 学过一点：小测错 2 题 → 第二天换一张；错 2 题以内过 */
{
  let left = 2
  const k = kid((it, g) => g.role === 'quiz' && left-- > 0)
  assert.equal(k.day(D0).plan.stage, 'start')
  left = 0
  const s = k.day(at(1))
  assert.deepEqual([s.plan.stage, s.plan.lesson], ['practice', 1])
  const n = s.groups.filter(g => g.role === 'today').flatMap(g => g.items).length
  assert.ok(n >= 8 && n <= 10, '今天这课 8～10 题：' + n)
  assert.equal(k.day(at(2)).plan.lesson, 2, '过了就往下一课走')
}
/* 只错一类：第三天只练那一类，连练 3 天还不过也往前走，错的留着 */
{
  const k = kid((it, g) => g.role !== 'old' && it.lesson === 2 && ['dict', 'fill'].includes(it.t))
  k.day(D0)
  assert.equal(k.day(at(1)).plan.lesson, 2)
  k.day(at(2))
  let s = k.day(at(3))
  if (s.plan.stage === 'redo') {
    assert.deepEqual(s.plan.cats, ['xie'])
    assert.ok(s.groups.filter(g => g.role === 'today').flatMap(g => g.items).every(it => it.cat === 'xie'))
    s = k.day(at(4))
  }
  assert.equal(s.plan.lesson, 3)
  assert.ok(C.course(k.sheets, k.marks, at(5)).open.length > 0, '错的还在')
}
{
  const k = kid((it, g) => g.role === 'today' || g.role === 'quiz' && it.id === '1')
  const stages = [0, 1, 2, 3].map(i => { const s = k.day(at(i)); return s.plan.stage + s.plan.lesson })
  assert.deepEqual(stages, ['start1', 'practice1', 'redo1', 'start2'], '最多连练 3 天')
  assert.equal(C.stateText(C.course(k.sheets, k.marks, at(4)), 1).text, '学过，错的还在考')
}
/* 没学过：小测错 4 题以上，自动从头学；第 2 课也可以家长点 */
{
  const k = kid((it, g, s) => s.plan.stage === 'start')
  k.day(D0)
  const s = k.day(at(1))
  assert.deepEqual([s.plan.stage, s.plan.lesson, s.plan.page], ['first', 1, 0])
  assert.equal(k.day(at(2)).plan.stage, 'practice', '学完再做「已经学过」')
  const k2 = kid(() => false)
  for (let i = 0; i < 5; i++) k2.day(at(i))
  assert.deepEqual([5, 6].map(i => { const x = k2.day(at(i), { first: i === 5 }); return x.plan.stage + x.plan.lesson }), ['first6', 'practice6'], '一组字母一张')
}
/* 错题：第二天考一次，隔 3 天再考一次，两次都对才算会；换了题 */
{
  let bad = null
  const k = kid((it, g, s) => { if (!bad && s.plan.lesson === 2 && it.t === 'syl' && g.role === 'quiz') { bad = it; return true } return false })
  k.day(D0)
  k.day(at(1))
  const key = 'syl|2|' + bad.pt
  let c = C.course(k.sheets, k.marks, at(2))
  assert.deepEqual([c.pool[key].stage, c.pool[key].due], [1, at(2)])
  const s = k.day(at(2))
  const again = s.groups.find(g => g.role === 'err').items.find(it => it.pt === bad.pt)
  assert.ok(again && again.text !== bad.text, '换题再考')
  c = C.course(k.sheets, k.marks, at(3))
  assert.deepEqual([c.pool[key].stage, c.pool[key].due], [2, at(5)])
  k.day(at(3)); k.day(at(4)); k.day(at(5))
  assert.equal(C.course(k.sheets, k.marks, at(6)).pool[key].stage, 0, '两次都对，出池')
  const book = C.book(k.sheets, k.marks, at(5))
  assert.ok(book.length === 1 && book[0].label === '第 2 课 · 拼读' && book[0].stage === 0 && book[0].texts.includes(bad.text))
}
/* 一口气读里点了 p：只记 p */
{
  const s = C.lessonSheet(D0, 2, 'known', 0, { id: 'R', seed: 'r' })
  const row = s.groups.flatMap(g => g.items).find(it => it.t === 'row')
  const i = row.text.split(' ').indexOf('p')
  const marks = { R: { 1: { result: 'miss' }, [row.id]: { result: 'miss', syl: [i] } } }
  const c = C.course([s], marks, at(1))
  assert.ok(c.pool['letter|2|p'])
  assert.ok(Object.keys(c.pool).length <= 2)
  assert.deepEqual(C.advice(s, marks).cats, [{ cat: 'zi', name: '认字母', n: 2 }])
}
/* 每天的题数：错题最多 4，以前的 3～4，加起来不超过 20（小测全对的那天只做一半） */
for (let seed = 0; seed < 20; seed++) {
  const k = kid((it, g, s) => (Number(it.id) * 31 + s.date.charCodeAt(9) * 17 + seed * 13) % 100 < seed * 5)
  for (let i = 0; i < 40; i++) {
    const s = k.day(at(i))
    if (!s) continue
    const n = r => s.groups.filter(g => g.role === r).flatMap(g => g.items).length
    assert.ok(s.plan.stage === 'mix' || n('err') <= 4 && n('old') <= 4)
    const sum = s.groups.flatMap(g => g.items).length
    assert.ok(sum <= 20, s.plan.stage + ' ' + sum)
  }
}
/* 分清楚：小测全对就过；混哪组第二天练哪组，错 2 题以内算分清，一组一天 */
{
  const upto = 13
  const run = wrong => { const k = kid((it, g, s) => s.plan.lesson > upto && wrong(it, g, s)); for (let i = 0; i < upto; i++) k.day(at(i)); return k }
  const k = run((it, g, s) => s.plan.stage === 'start' && s.plan.lesson === 15 && ['nl', 'rl'].includes(it.pt) && g.role === 'quiz')
  assert.deepEqual([k.day(at(13))].map(s => [s.plan.stage, s.plan.lesson])[0], ['start', 14])
  assert.deepEqual([k.day(at(14))].map(s => [s.plan.stage, s.plan.lesson])[0], ['start', 15])
  assert.equal(C.stateText(C.course(k.sheets, k.marks, at(15)), 15).text, '在练 n l、r l')
  const days = [15, 16].map(i => k.day(at(i)))
  assert.deepEqual(days.map(s => s.plan.stage + s.plan.lesson + s.plan.group), ['practice15nl', 'practice15rl'])
  days.forEach(s => {
    const n = s.groups.filter(g => g.role === 'today').flatMap(g => g.items).length
    assert.ok(n >= 8 && n <= 10, '今天这组 8～10 题：' + n)
    assert.ok(s.groups.filter(g => g.role === 'today').flatMap(g => g.items).every(it => it.pt === s.plan.group))
  })
  assert.equal(k.day(at(17)).plan.lesson, 16, '混的两组都分清了，去下一课')
  /* 一直分不清：轮着练，最多 3 天也往下走，错的留着考 */
  const h = run((it, g, s) => s.plan.lesson === 16 && it.lesson === 16)
  const plans = [13, 14, 15, 16, 17, 18, 19].map(i => h.day(at(i)).plan)
  assert.deepEqual(plans.map(p => p.stage + p.lesson + (p.group || '')), ['start14', 'start15', 'start16', 'practice16zzh', 'practice16cch', 'practice16ssh', 'start17'])
  const c = C.course(h.sheets, h.marks, at(20))
  assert.equal(c.lessons[15].passed, 'moved')
  assert.ok(c.open.some(e => e.lesson === 16))
  assert.ok(C.book(h.sheets, h.marks, at(20)).some(b => /^第 16 课 · /.test(b.label)))
  /* 每组的每日题数 */
  for (const l of C.LESSONS.filter(l => l.fen)) for (const g of l.groups) {
    const z = run((it, gg, s) => s.plan.lesson === l.n && s.plan.stage === 'start' && it.pt === g.key && gg.role === 'quiz')
    let s
    for (let i = 13; i <= l.n; i++) s = z.day(at(i))
    assert.deepEqual([s.plan.stage, s.plan.group], ['practice', g.key])
    const n = s.groups.filter(x => x.role === 'today').flatMap(x => x.items).length
    assert.ok(n >= 7 && n <= 10, g.key + ' 每日题数 ' + n)
    checkSheet(C.redraw(s, 1, 'R1'), g.key + ' 换一张')
  }
}
/* 从目录点开的：做了小测就算测过；没测先做组卷不算过 */
{
  const s = C.lessonSheet(D0, 15, 'group', 'nl', { id: 'G' })
  const c = C.course([s], { G: Object.fromEntries(s.groups.flatMap(g => g.items).map(it => [it.id, { result: 'ok' }])) }, at(1))
  assert.equal(c.lessons[14].passed, null)
  const q = C.lessonSheet(D0, 15, 'quiz', 0, { id: 'Q' })
  assert.equal(C.course([q], { Q: Object.fromEntries(q.groups.flatMap(g => g.items).map(it => [it.id, { result: 'ok' }])) }, at(1)).lessons[14].passed, 'quiz')
}
/* 第 14 课起：错 2 题以内就过；错得多换一张，最多 3 天；短文哪篇没读懂再读哪篇 */
{
  const upto = 19
  const run = wrong => { const k = kid((it, g, s) => s.plan.lesson > upto && g.role === 'today' && wrong(it, g, s)); for (let i = 0; i < upto; i++) k.day(at(i)); return k }
  let left = 0
  const k = run((it, g, s) => s.plan.lesson === 20 ? left-- > 0 : s.plan.lesson === 22 || s.plan.lesson === 25 && it.t !== 'story' && it.t !== 'ruby' && s.plan.page === 0)
  const plan = i => { left = i === 19 ? 3 : 0; const p = k.day(at(i)).plan; return p.stage + p.lesson + (p.page === undefined ? '' : '.' + p.page) }
  assert.deepEqual([19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31].map(plan), ['start20', 'practice20', 'start21', 'start22', 'practice22', 'practice22', 'start23', 'start24', 'start25.0', 'practice25.0', 'practice25.0', 'practice25.0', 'start26'])
  const c = C.course(k.sheets, k.marks, at(32))
  assert.equal(c.lessons[21].passed, 'moved')
  assert.ok(C.book(k.sheets, k.marks, at(32)).some(b => /^第 24 课 · 读懂/.test(b.label)), '短文错了，换成句子再考')
  for (const l of C.LESSONS.filter(l => l.du && !l.days)) {
    const z = run(() => false)
    let s
    for (let i = upto; !s || s.plan.lesson < l.n; i++) s = z.day(at(i))
    const n = s.groups.filter(g => g.role === 'today').flatMap(g => g.items).length
    assert.ok(n >= 6 && n <= 12, '第 ' + l.n + ' 课每日 ' + n + ' 题')
    checkSheet(C.redraw(s, 1, 'R1'), '第 ' + l.n + ' 课每日换一张')
  }
  /* 秒数存在 _sec 里，不算打过分 */
  const s = C.lessonSheet(D0, 20, 'paper', 0, { id: 'SEC' })
  assert.ok(!C.rated(s, { SEC: { _sec: { result: 'unpracticed', sec: [60, 50] } } }))
}
/* 旧进度：14 课里都过了的不再从头考；老错题接着考 */
{
  const { sheets, marks } = require('./fixtures/pinyin-v1-history.json')
  const c = C.course(sheets, marks, '2026-12-07')
  assert.deepEqual(c.lessons.map(l => l.passed), Array.from({ length: 31 }, (_, i) => i < 13 || i === 21 ? 'old' : null), '前 13 课和「词语」接上了，第 14 课起没专门练过就要测')
  const half = C.course(sheets.slice(0, 1), marks, '2026-12-07')
  assert.deepEqual(half.lessons.map(l => l.passed), Array.from({ length: 31 }, (_, i) => [0, 2, 3].includes(i) ? 'old' : null), '老第 3 课 b p m f 错过，新的第 2 课要考；d t n l、g k h 过了')
  assert.ok(half.pool['letter|2|b'], '老错题 b 接过来了')
  assert.equal(C.daily('2026-12-07', sheets.slice(0, 1), marks, { by: 'passed' }).plan.lesson, 2)
  assert.equal(C.daily('2026-12-07', sheets.slice(0, 1), marks).plan.stage, 'mix', '老进度里过了 3 课，直接出综合题')
}
/* 25 课时出的卷（只上线了一天）接到 31 课：课号换、内容不变，过了的都算过 */
{
  const old = require('./fixtures/pinyin-25-history.json')
  const by = Object.fromEntries(old.map(s => [s.id, C.up(s)]))
  const at2 = id => [by[id].plan.lesson].concat(by[id].plan.also || [])
  assert.deepEqual(['A1', 'A2', 'A3', 'A4', 'A5', 'A9', 'A8', 'A19', 'A21'].map(at2), [[1], [2, 3], [4, 5], [7], [9, 10, 11], [15], [14], [25], [27]])
  assert.equal(C.up(by.A2), by.A2, '换过的不再换')
  assert.match(by.A2.title, /^第 2、3 课　b p m f　d t n l$/)
  assert.match(by.A4.title, /^第 7 课　zh ch sh r$/)
  for (const s of Object.values(by)) {
    const raw = old.find(x => x.id === s.id)
    assert.deepEqual(s.groups.map(g => g.items.map(it => it.text)), raw.groups.map(g => g.items.map(it => it.text)), '题目不变')
    for (const it of s.groups.flatMap(g => g.items)) {
      if (it.lesson >= C.DU || it.lesson >= C.FEN) continue
      const x = ['pick', 'ear', 'dict'].includes(it.t) ? C.parse(it.ans) : it.t === 'syl' || it.t === 'whole' ? C.parse(it.text) : null
      if (x && it.t !== 'pick') assert.equal(it.lesson, x.lesson, s.id + ' ' + it.t + ' ' + it.text)
      if (it.t === 'letter' || it.t === 'trace') assert.equal(it.lesson, L.byId[it.text].lesson, s.id + ' ' + it.text)
    }
    const [q, a] = S.pinyinPaper.sheets(s)
    assert.ok(!/undefined|NaN|\[object/.test(q + a), s.id + ' 重印有空值')
    assert.ok(C.redraw(s, 'x', 'N').groups.length, s.id)
    if (s.id !== 'AD') assert.ok(S.pinyinData.directions[s.focus])
  }
  for (const x of 'bpmfdtnl') assert.ok(S.pinyinPaper.sheets(by.A2)[1].includes(L.byId[x].look), '重印的「给家长」两组字母都在：' + x)
  const all = r => s => Object.fromEntries(s.groups.flatMap(g => g.items).map(it => [it.id, { result: r }]))
  const run = (ids, r) => C.course(old.filter(s => ids.includes(s.id)), Object.fromEntries(old.filter(s => ids.includes(s.id)).map(s => [s.id, all(r)(s)])), at(1))
  const ok = run(['A1', 'A2', 'A5'], 'ok')
  assert.deepEqual(ok.lessons.filter(l => l.passed).map(l => l.n), [1, 2, 3, 9, 10, 11], '原来过了第 2 课，现在第 2、3 课都算过')
  const bad = run(['A2'], 'miss')
  assert.deepEqual(bad.lessons.filter(l => l.stage).map(l => l.n), [2, 3])
  assert.ok(bad.open.some(e => e.lesson === 2) && bad.open.some(e => e.lesson === 3), '错题分到各自的课')
}
/* ---------- 综合卷（2026-12-26） ---------- */
{
  const upTo = n => ({ v: 1, on: Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, ''])) })
  const items = s => s.groups.flatMap(g => g.items)
  const fresh = (know, o) => C.daily(D0, [], {}, { know, id: 'M', ...o })
  const learned = c => c.lessons.filter(l => l.learned).map(l => l.n)
  /* 学过几课出什么 */
  assert.deepEqual([0, 2].map(n => { const p = fresh(upTo(n)).plan; return p.stage + p.lesson }), ['start1', 'start3'])
  assert.deepEqual([3, 13, 31].map(n => fresh(upTo(n)).plan.stage), ['mix', 'mix', 'mix'])
  assert.equal(fresh({ grade: 2 }).plan.stage, 'mix', '二年级没有记录，也当前 13 课学过')
  assert.deepEqual(learned(C.course([], {}, D0, { grade: 2 })), Array.from({ length: 13 }, (_, i) => i + 1))
  assert.equal(fresh({ grade: 1 }).plan.stage, 'start')
  assert.deepEqual([fresh(upTo(5), { want: 'new' }).plan.lesson, fresh(upTo(5), { want: 'new', first: true }).plan.stage], [6, 'first'])
  assert.equal(fresh(upTo(31), { want: 'new' }).plan.stage, 'mix', '没有新课了，照出综合题')
  /* 免费版不受影响 */
  assert.deepEqual(C.daily(D0, [], {}, { free: true, know: upTo(13), id: 'F' }), C.daily(D0, [], {}, { free: true, id: 'F' }))
  /* 取消的课不出现，以前过了也不加回来；取消以后又打过分，才算学过 */
  {
    const s = C.lessonSheet(D0, 9, 'known', 0, { id: 'L9' })
    const all = r => Object.fromEntries(items(s).map(it => [it.id, { result: r }]))
    const off = { ...upTo(13), off: { 9: D0 } }
    delete off.on[9]
    assert.ok(!C.course([s], { L9: all('ok') }, at(1), off).lessons[8].learned)
    assert.ok(C.course([{ ...s, date: at(2) }], { L9: all('ok') }, at(3), off).lessons[8].learned)
    for (let i = 0; i < 30; i++) assert.ok(!items(C.daily(at(i), [], {}, { know: off })).some(it => it.lesson === 9))
    /* 打过分就算学过，7 天内是新课，出满 3 题 */
    const c = C.course([s], { L9: all('miss') }, at(1), upTo(8))
    assert.ok(c.lessons[8].learned && c.newest === 9)
    assert.equal(C.course([s], { L9: all('ok') }, at(8), upTo(8)).newest, null)
    const m = C.daily(at(1), [s], { L9: all('ok') }, { know: upTo(8), id: 'N' })
    assert.equal(m.groups.find(g => g.role === 'new').items.length + m.groups.find(g => g.role === 'hand').items.filter(it => it.lesson === 9).length >= 3, true)
    assert.equal(C.course([], {}, D0, { on: { 1: D0, 2: D0, 3: D0 } }).newest, null, '一次标三课不算新课')
    assert.equal(C.course([], {}, D0, { on: { 1: '', 2: '', 3: D0 } }).newest, 3)
  }
  /* 连做 60 天 */
  const LONE = new Set(['letter', 'row', 'uvp'])
  for (const [n, rate] of [[3, 20], [13, 0], [13, 8], [13, 20], [13, 35], [19, 20], [31, 20]]) {
    const know = upTo(n)
    const sheets = []
    const marks = {}
    const before = JSON.stringify(C.course([], {}, D0, know).lessons.map(l => [l.passed, l.days]))
    const backlog = []
    for (let i = 0; i < 60; i++) {
      const c = C.course(sheets, marks, at(i), know)
      backlog.push(c.due.length)
      const s = C.daily(at(i), sheets, marks, { know, id: 'X' + i })
      if (!s) { assert.ok(n === 31); continue }
      const list = items(s)
      const tag = n + ' 课 错 ' + rate + '% 第 ' + i + ' 天'
      assert.equal(s.plan.stage, 'mix', tag)
      assert.ok(list.every(it => it.lesson <= n && it.lesson !== 25), tag + ' 只出学过的')
      assert.ok(list.length <= 16 && (n < 13 || list.length === 16), tag + ' 题数 ' + list.length)
      assert.deepEqual(list.map(it => it.id), list.map((_, j) => String(j + 1)))
      assert.ok(list.filter(it => C.isHand(it.t)).length <= 4, tag + ' 听写太多')
      assert.ok(s.groups.every(g => g.role === 'hand' ? g.items.every(it => C.isHand(it.t)) : !g.items.some(it => C.isHand(it.t))), tag + ' 听写都在最后一栏')
      assert.ok(list.filter(it => it.t === 'sent').length <= 2)
      assert.ok(list.every(it => it.again || !LONE.has(it.t)), tag + ' 单个字母只在错过时考')
      assert.ok(list.filter(it => it.again).length <= (c.due.length > 20 ? 10 : c.due.length > 10 ? 8 : 6), tag + ' 错题太多')
      const words = list.map(it => (it.opts || it.t === 'dict') && it.t !== 'mean' ? it.ans : it.text)
      assert.equal(new Set(words).size, words.length, tag + ' 重题 ' + words)
      checkSheet({ ...s, plan: { ...s.plan, lesson: n } }, tag)
      const re = C.redraw(s, i, 'R')
      assert.deepEqual(items(re).map(it => [it.t, it.lesson, it.again]), list.map(it => [it.t, it.lesson, it.again]), '重新生成只换题')
      if (i < 4) { const [q, a] = S.pinyinPaper.sheets(s); assert.ok(!/undefined|NaN|\[object/.test(q + a), tag); assert.match(q, /综合题/) }
      sheets.push(s)
      marks[s.id] = Object.fromEntries(list.map(it => [it.id, { result: (Number(it.id) * 37 + i * 53 + i * i * 7) % 100 < rate ? 'miss' : 'ok' }]))
    }
    if (n === 13 && !rate) assert.equal(new Set(sheets.slice(0, 2).flatMap(items).map(it => it.lesson)).size, 13, '头两张考遍 13 课')
    if (n === 13) {
      const count = t => sheets.flatMap(items).filter(it => it.t === t && !it.again).length
      if (!rate) assert.ok(count('word') > count('syl') * 1.5 && count('dict') && count('ear') && count('fill') && count('pick'), '题型轮得到')
    }
    if (rate === 20) assert.ok(Math.max(...backlog.slice(45)) <= Math.max(30, Math.max(...backlog.slice(15, 45)) * 1.3), n + ' 课积压一直涨 ' + backlog)
    console.log('  综合卷 ' + n + ' 课 错 ' + rate + '%：到期错题最多 ' + Math.max(...backlog) + '，第 60 天 ' + backlog.at(-1))
    assert.equal(JSON.stringify(C.course(sheets, marks, at(60), know).lessons.map(l => [l.passed, l.days])), before, '综合卷不改哪一课过没过')
  }
  /* 提醒 */
  {
    const know = { on: { 1: '', 2: '', 3: '', 4: D0 } }
    const run = (n, miss) => {
      const sheets = []
      const marks = {}
      for (let i = 0; i < n; i++) {
        const s = C.daily(at(i + 1), sheets, marks, { know, id: 'K' + i })
        sheets.push(s)
        marks[s.id] = Object.fromEntries(items(s).map(it => [it.id, { result: miss(it) ? 'miss' : 'ok' }]))
      }
      return C.remind(at(n + 1), sheets, marks, know)
    }
    assert.equal(run(2, () => false), null)
    assert.deepEqual([run(3, () => false)].map(r => [r.kind, r.lesson])[0], ['next', 5])
    assert.deepEqual([run(3, it => it.lesson === 2)].map(r => [r.kind, r.lesson])[0], ['weak', 2])
    assert.equal(run(6, () => true).kind, 'full')
    assert.equal(C.remind(D0, [], {}, upTo(2)), null)
  }
}
/* 免费版：按顺序一天一课 */
{
  const a = C.daily(D0, [], {}, { free: true, id: 'F1' })
  assert.deepEqual([a.plan.stage, a.plan.lesson], ['known', 1])
  assert.equal(C.daily(at(1), [a], {}, { free: true }).plan.lesson, 2)
  assert.equal(C.daily(at(1), [{ ...a, plan: { ...a.plan, lesson: 31 } }], {}, { free: true }).plan.lesson, 1)
  assert.deepEqual([19, 30].map(n => { const p = C.daily(at(1), [{ ...a, plan: { ...a.plan, lesson: n } }], {}, { free: true }).plan; return p.stage + p.lesson }), ['paper20', 'paper31'])
  const f8 = C.daily(at(1), [{ ...a, plan: { ...a.plan, lesson: 13 } }], {}, { free: true })
  assert.deepEqual([f8.plan.stage, f8.plan.lesson], ['group', 14])
}
/* 今天页预览（没有卷号）和点开后建的卷题目一样 */
assert.deepEqual(C.daily(D0, [], {}).groups, C.daily(D0, [], {}, { id: '1225-ABCD' }).groups)

/* ---------- 纸 ---------- */
for (const l of BASE) {
  const [q, a] = S.pinyinPaper.sheets(C.lessonSheet(D0, l.n, 'known', 0))
  assert.ok(!/pys-ans/.test(q) && /class="sheet pys pys-ans/.test(a))
  assert.ok(!/undefined|NaN|\[object/.test(q + a), '第 ' + l.n + ' 课纸上有空值')
  for (const x of l.letters) assert.ok(a.includes(L.byId[x].look), x)
}
/* 每个要听的音都有录音 */
{
  const miss = []
  for (const l of BASE) for (const it of C.bank('ear', l.n).concat(C.bank('dict', l.n))) {
    const f = C.bare(it.ans).replace(/ü/g, 'v') + (C.toneOf(it.ans) || 1)
    if (!fs.existsSync(__dirname + '/../img/pinyin/audio/' + f + '.mp3')) miss.push(f)
  }
  assert.deepEqual([...new Set(miss)], [], '缺录音')
}
console.log('✓ 拼音新课：字母、词库、出题、练习机制、接旧进度、纸样、录音通过')
