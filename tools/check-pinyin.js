'use strict'

const assert = require('node:assert/strict')
require('../js/pinyin-syllables.js')
require('../js/pinyin-words.js')
require('../js/pinyin-data.js')
require('../js/pinyin-core.js')
const P = globalThis.SumSum.pinyin
const d = '2026-11-20'
const first = P.makeSheet(d, {})
assert.equal(first.focus, 'letters')
assert.deepEqual(first, P.makeSheet(d, {}))
assert.equal(first.groups[0].items.length, 4)
assert.equal(first.groups[1].items.length, 2)
assert.equal(Object.keys(P.derive([first], {}, d)).length, 0)
// 手选一个没练过的方向：理由要是一句通顺的话（曾拼成「试一试n / l 听读对照」）
assert.equal(P.makeSheet(d, {}, { focus: 'nl', mode: 'topic' }).reason, '第一次练「n / l 听读对照」，先看看孩子掌握得怎样')
// 卷号：日期 + 4 位短码，避开 0/O/1/I/L 这类认不清的字符；撞上已有卷号就换一个
const ids = new Set()
let seq = 0
const fakeRandom = () => [0.01, 0.99, 0.5, 0.25, 0.75][seq++ % 5]
for (let i = 0; i < 50; i++) {
  const id = P.makeId('2026-11-21', ids, Math.random)
  assert.match(id, /^1121-[2-9A-HJKMNP-Z]{4}$/, id)
  assert.ok(!ids.has(id))
  ids.add(id)
}
const fixed = new Set([P.makeId('2026-11-21', new Set(), fakeRandom)])
seq = 0
assert.notEqual(P.makeId('2026-11-21', fixed, fakeRandom), [...fixed][0])
console.log('拼音规则通过')

const group = first.groups[0]
const miss = { result: 'miss' }
const missD = { result: 'miss', heard: 'd' }
const marksFor = (sheet, records) => ({ [sheet.id]: records })
const complete = group => Object.fromEntries(group.items.map(item => [item.id, { result: 'ok' }]))
const tomorrow = P.addDays(d, 1)
const followUp = P.addDays(d, 2)

const partial = P.confirmRange(group, { 2: miss }, '2')
assert.deepEqual(Object.values(partial).map(mark => mark.result), ['ok', 'miss', 'unpracticed', 'unpracticed'])
const partialState = P.derive([first], marksFor(first, partial), d)
assert.equal(partialState.letters.due, tomorrow)
assert.equal(partialState.letters.streak, 0)
assert.equal(partialState.bd, undefined)
assert.equal(P.makeSheet(tomorrow, partialState).focus, 'letters')
assert.equal(P.confirmRange(group, {}, '4', ['3'])[3].result, 'unpracticed')

const b = group.items.find(item => item.text === 'b')
const p = group.items.find(item => item.text === 'p')
const knownPair = P.derive([first], marksFor(first, { [b.id]: missD }), d)
assert.equal(P.makeSheet(tomorrow, knownPair).focus, 'bd')
const both = P.derive([first], marksFor(first, { [b.id]: missD, [p.id]: miss }), d)
assert.equal(both.letters.due, tomorrow)
assert.equal(both.bd.due, tomorrow)
assert.equal(P.derive([first], marksFor(first, { [b.id]: { result: 'unpracticed' } }), tomorrow).letters, undefined)

const blend = first.groups[1]
const toneError = P.derive([first], marksFor(first, {
  ...complete(group), ...complete(blend), [blend.items[0].id]: { result: 'miss', tone: true }
}), d)
assert.equal(P.makeSheet(tomorrow, toneError).focus, 'tones')
assert.equal(toneError.letters.streak, 1)
assert.equal(toneError.blend.streak, 0)

const firstMarks = { ...complete(group), ...complete(blend) }
const passed = P.derive([first], marksFor(first, firstMarks), d)
assert.equal(passed.letters.due, followUp)
assert.notEqual(P.makeSheet(tomorrow, passed).focus, 'letters')
const second = P.makeSheet(followUp, passed)
assert.equal(second.focus, 'letters')
assert.notDeepEqual(second.groups[0].items.map(item => item.text), group.items.map(item => item.text))
assert.ok(second.groups[1].items.every(item => !passed.blend.accepted.includes(item.text)))

const sameDay = { ...first, id: 'other-device' }
assert.equal(P.derive([first, sameDay], {
  ...marksFor(first, firstMarks), ...marksFor(sameDay, firstMarks)
}, followUp).letters.streak, 1)
const stable = P.derive([first, second], {
  ...marksFor(first, firstMarks), ...marksFor(second, complete(second.groups[0]))
}, followUp)
assert.equal(stable.letters.streak, 2)
const errorDate = P.addDays(followUp, 1)
const error = P.makeSheet(errorDate, stable, { focus: 'letters', mode: 'topic' })
const reopened = P.derive([first, second, error], {
  ...marksFor(first, firstMarks), ...marksFor(second, complete(second.groups[0])),
  ...marksFor(error, { 1: miss })
}, errorDate)
assert.equal(reopened.letters.streak, 0)
assert.equal(reopened.letters.due, P.addDays(errorDate, 1))

const D = globalThis.SumSum.pinyinData
const S = globalThis.SumSum.pinyinSyllables
assert.equal(Object.keys(S.syllables).length, 407)
assert.equal(D.lessons.length, 14)
// 课本 14 课（2026-11-27）：每课第一项有教学卡五样，补上了 un ün，老课号 lesson-13 留着（老卷子能打开）但不再当新内容出
assert.deepEqual(D.lessons.map(lesson => lesson.label), ['a o e', 'i u ü', 'b p m f', 'd t n l', 'g k h', 'j q x', 'z c s',
  'zh ch sh r', 'y w', 'ai ei ui', 'ao ou iu', 'ie üe er', 'an en in un ün', 'ang eng ing ong'])
for (const lesson of D.lessons) {
  const teach = D.directions[lesson.directions[0]].teach
  assert.ok(teach && teach.sound && teach.rhyme && teach.pitfall && teach.write && teach.words.length >= 3, lesson.label)
  for (const focus of lesson.directions) assert.ok(D.directions[focus] && D.order.includes(focus), lesson.label + ' ' + focus)
  const sheet = P.makeSheet(d, {}, { focus: lesson.directions[0], mode: 'lesson' })
  assert.equal(sheet.cards[0].teach.label, lesson.label)
}
assert.ok(D.directions['lesson-an'].samples.flat().includes('ün'))
assert.ok(D.directions['lesson-13'] && !D.order.includes('lesson-13'))
for (let i = 1; i <= 14; i++) if (i !== 6 && i < 9 || i === 12 || i === 13 || i === 14) assert.ok(D.directions['lesson-' + i], 'lesson-' + i)
// 到期的老课号照样排进今日卷
assert.equal(P.makeSheet(d, { 'lesson-13': { observed: true, due: d } }).focus, 'lesson-13')
assert.equal(D.topics.length, 10)
assert.equal(new Set(D.vocabulary.map(word => word.hanzi)).size, D.vocabulary.length)
assert.ok(D.vocabulary.length >= 200 && D.vocabulary.length <= 300)
assert.equal(S.split('lüè').final, 'üe')
assert.equal(S.split('biang'), null)
for (const direction of Object.values(D.directions)) {
  assert.ok(direction.samples.length >= 3, direction.id)
  if (!direction.id.startsWith('lesson-') && ['sound', 'tone', 'word', 'whole', 'blend'].includes(direction.kind)) {
    for (const syllable of direction.samples.flat().join(' ').replaceAll('.', '').split(' ')) {
      assert.ok(S.split(syllable), direction.id + '：' + syllable)
    }
  }
}
const allStable = Object.fromEntries(D.order.map(id => [id, { observed: true, streak: 2 }]))
assert.equal(P.makeSheet(d, allStable), null)
for (const focus of D.order) {
  const due = Object.fromEntries(D.order.map(id => [id, { observed: true, due: d }]))
  const sheet = P.makeSheet(d, due, { focus })
  const normal = sheet.groups.filter(group => group.phase !== 'check')
  assert.ok(normal.flatMap(group => group.items).length <= 15)
  assert.ok(sheet.cards.every(card => {
    const group = sheet.groups.find(group => group.id === card.group)
    return group.items.length === (group.direction === 'letters' ? 4 : 2)
  }))
}

// 换题再试必须真的换题：不能和触发它的那组一模一样（字母只有四个时至少换顺序）。
for (const day of Array.from({ length: 14 }, (_, index) => P.addDays(d, index))) for (const state of [{}, Object.fromEntries(D.order.map(id => [id, { observed: true, due: day }]))]) {
  for (const focus of D.order) {
    const sheet = P.makeSheet(day, state, { focus })
    for (const card of sheet.cards.filter(card => card.startsAt)) {
      const texts = id => sheet.groups.find(group => group.id === id).items.map(item => item.text)
      assert.notEqual(texts(card.group).join('/'), texts(card.startsAt).join('/'), focus + ' 换题再试与原题相同')
    }
  }
}
assert.notEqual(first.groups.at(-2).items.map(item => item.text).join('/'), group.items.map(item => item.text).join('/'))

const mem = new Map()
globalThis.localStorage = {
  get length() { return mem.size },
  key: index => [...mem.keys()][index],
  getItem: key => mem.get(key) ?? null,
  setItem: (key, value) => mem.set(key, value)
}
require('../js/store.js')
require('../js/pinyin-storage.js')
const DB = globalThis.SumSum.pinyinStorage
DB.saveSheet(first)
DB.saveSheet(sameDay)
DB.saveMark(first, '1', miss)
DB.saveMark(sameDay, '1', { result: 'ok' })
DB.saveMark(first, '1', { result: 'unpracticed' })
const restored = DB.read(globalThis.localStorage)
assert.deepEqual(restored.sheets.find(sheet => sheet.id === sameDay.id), sameDay)
assert.equal(restored.marks[first.id][1].result, 'unpracticed')
assert.equal(restored.marks[sameDay.id][1].result, 'ok')
assert.ok(globalThis.SumSum.store.meta()['sumsum:pinyin:mark:v1:' + first.id + ':1'] > 1)
console.log('半组、撤销、混淆定位、跨日复核、题库、休息日与分卷存储通过')

require('../js/backup.js')
const backup = globalThis.SumSum.backup
const exported = backup.parse(JSON.stringify(backup.collect(globalThis.localStorage)))
assert.ok(exported.ok)
assert.match(backup.describe(exported.data).join(' '), /拼音练习卷：2 张/)
mem.clear()
backup.apply(globalThis.localStorage, exported.data)
const imported = DB.read(globalThis.localStorage)
assert.deepEqual(imported, restored)
assert.deepEqual(P.derive(imported.sheets, imported.marks, d), P.derive(restored.sheets, restored.marks, d))
console.log('备份恢复保持原卷、题号和复核状态')

// 每日一张（2026-12-08 站长定）：摸底 → 重学 → 难点 → 保持，错题池换题再考；起因是原来 18 天只碰到 49 项里的 14 项
{
  const day0 = '2026-12-09'
  const count = sheet => sheet.groups.reduce((n, g) => n + g.items.length, 0)
  const sheets = []
  const marks = {}
  // 孩子把 wrong 里的题读错，其余全对；每张都打分
  function play(date, wrong = () => false, opts = {}) {
    const sheet = P.daily(date, sheets, marks, { id: 'T' + sheets.length, ...opts })
    if (!sheet) return null
    sheets.push(sheet)
    marks[sheet.id] = Object.fromEntries(sheet.groups.flatMap(g => g.items.map(it => [it.id, { result: wrong(it, g) ? 'miss' : 'ok' }])))
    return sheet
  }

  assert.equal(P.syllableLesson('dú'), 4)
  assert.equal(P.syllableLesson('shū'), 8)
  assert.equal(P.syllableLesson('xué'), 12)
  assert.equal(P.syllableLesson('yuán'), 13)
  assert.equal(P.syllableLesson('ér'), 12)
  assert.equal(P.WORDS.length, D.vocabulary.length, '词表每个词都能算出第几课能读')
  for (let k = 3; k <= 14; k++) assert.ok(P.WORDS.filter(w => w.lesson === k).length >= 5, '第 ' + k + ' 课的词不少于 5 个')

  // 摸底：三张盖住 14 课，每课两道，卷上每组都是必做
  const p1 = play(day0, it => it.lesson === 3 && it.kind === 'letter')
  assert.equal(p1.plan.stage, 'placement')
  assert.deepEqual(p1.plan.lessons, [1, 2, 3, 4, 5])
  assert.equal(count(p1), 10)
  assert.ok(p1.groups.every(g => g.phase === 'independent' && g.items.length === 2))
  // 没打分的卷不算：同一天再出一张还是这一段
  assert.deepEqual(P.daily(P.addDays(day0, 1), sheets.concat({ ...p1, id: 'unrated', date: P.addDays(day0, 1) }), marks).plan.lessons, [6, 7, 8, 9, 10])
  const p2 = play(P.addDays(day0, 1), it => it.lesson === 8 && it.kind === 'word')
  assert.deepEqual(p2.plan.lessons, [6, 7, 8, 9, 10])
  const p3 = play(P.addDays(day0, 2))
  assert.deepEqual(p3.plan.lessons, [11, 12, 13, 14])

  // 重学：只学摸底卡住的第 3、8 课，一天一课；词只用学过的字母；错题第二天换题再考
  const l3 = play(P.addDays(day0, 3))
  assert.equal(l3.plan.stage, 'lesson')
  assert.equal(l3.plan.lesson, 3)
  assert.deepEqual(l3.groups[0].items.map(it => it.text).sort(), ['b', 'f', 'm', 'p'])
  assert.ok(l3.groups[1].items.every(it => it.kind === 'word' && it.lesson <= 3 && it.answer))
  assert.ok(count(l3) <= 10)
  const review = l3.groups.find(g => g.label === '回头再练')
  assert.ok(review, '摸底的错题第二天回头再练')
  const missedWord = p2.groups.flatMap(g => g.items).find(it => it.lesson === 8 && it.kind === 'word')
  const retested = review.items.find(it => it.pool === missedWord.pool)
  assert.ok(retested && retested.text !== missedWord.text, '词换一个同一课的再考：' + retested?.text)
  const l8 = play(P.addDays(day0, 4))
  assert.equal(l8.plan.lesson, 8)

  // 难点：第一遍错过的课各一张，带对照组和教学卡
  const h3 = play(P.addDays(day0, 5))
  assert.equal(h3.plan.stage, 'hard')
  assert.equal(h3.plan.lesson, 3)
  assert.ok(h3.groups.some(g => g.label.startsWith('分一分')))
  assert.ok(h3.cards.length >= 2 && h3.cards.every(card => h3.groups.some(g => g.id === card.group)))
  assert.equal(play(P.addDays(day0, 6)).plan.lesson, 8)

  // 两组对照的难点卷不带错题（一张 A4 放不下），到期的错题等下一张
  assert.ok(P.course(sheets, marks, P.addDays(day0, 7)).due.some(entry => entry.key === 'L:b'))

  // 保持：都过了。有到期的错题就出一张（不歇），错题带在前面
  const k1 = play(P.addDays(day0, 7))
  assert.equal(k1.plan.stage, 'keep')
  assert.equal(count(k1), 8)
  assert.ok(k1.groups[0].label === '回头再练' && k1.groups[0].items.some(it => it.text === 'b'))
  // 错题池：b 摸底错（12-09）→ 重学卷上对了（12-12，到期了，算第一次）→ 隔 3 天到期，保持卷上再对 → 出池
  assert.equal(P.course(sheets, marks, P.addDays(day0, 8)).open.length, 0)
  // 昨天做过、没有到期的错题：歇一天；隔天再出
  assert.equal(P.daily(P.addDays(day0, 8), sheets, marks), null)
  assert.equal(play(P.addDays(day0, 9)).plan.stage, 'keep')

  // 2026-12-13 词语按字点：只错了词里学得早的那个音，难点记在那个音的课上，错题池也按它出
  {
    const s3 = []
    const m3 = {}
    const q1 = P.daily(day0, s3, m3, { id: 'Q1' })
    s3.push(q1)
    m3[q1.id] = Object.fromEntries(q1.groups.flatMap(g => g.items.map(it => [it.id, { result: 'ok' }])))
    const q2 = P.daily(P.addDays(day0, 1), s3, m3, { id: 'Q2' })
    s3.push(q2)
    const words = q2.groups.flatMap(g => g.items).filter(it => it.kind === 'word')
    const mixed = words.map(it => ({ it, levels: it.text.split(' ').map(P.syllableLesson) }))
      .find(x => Math.min(...x.levels) < x.it.lesson && Math.min(...x.levels) >= 3)
    assert.ok(mixed, '第二张摸底卷里有一个词的几个音不在同一课')
    const low = mixed.levels.indexOf(Math.min(...mixed.levels))
    m3[q2.id] = Object.fromEntries(q2.groups.flatMap(g => g.items.map(it => [it.id, it === mixed.it ? { result: 'miss', syl: [low] } : { result: 'ok' }])))
    const c3 = P.course(s3, m3, P.addDays(day0, 2))
    assert.deepEqual([...c3.wrongLessons], [mixed.levels[low]], '难点记在错的那个音的课上：' + mixed.it.text)
    assert.ok(c3.pool['W:' + mixed.levels[low]], '错题池按错的那个音的课出词')
    // 老记录没有 syl：照旧按整个词算
    m3[q2.id][mixed.it.id] = { result: 'miss' }
    assert.deepEqual([...P.course(s3, m3, P.addDays(day0, 2)).wrongLessons], [mixed.it.lesson])
  }

  // 进度一行
  assert.match(P.progressText(sheets, marks, P.addDays(day0, 10)), /摸底已做完 · 重学 2 \/ 2 课 · 难点 2 \/ 2 课/)

  // 全对的孩子：摸底三天就进保持；任何时候一张卷不超过 10 道
  {
    const s2 = []
    const m2 = {}
    let date = day0
    for (let i = 0; i < 30; i++, date = P.addDays(date, 1)) {
      const sheet = P.daily(date, s2, m2, { id: 'A' + i })
      if (!sheet) continue
      assert.ok(count(sheet) <= 10)
      s2.push(sheet)
      m2[sheet.id] = Object.fromEntries(sheet.groups.flatMap(g => g.items.map(it => [it.id, { result: (i * 7 + Number(it.id)) % 9 === 0 ? 'miss' : 'ok' }])))
    }
    assert.ok(s2.length >= 12)
  }

  // 免费版：不打分，按课本顺序一天一课
  const f1 = P.daily(day0, [], {}, { free: true, id: 'F1' })
  assert.equal(f1.plan.lesson, 1)
  assert.equal(P.daily(P.addDays(day0, 1), [f1], {}, { free: true }).plan.lesson, 2)
  assert.equal(P.daily(P.addDays(day0, 1), [{ ...f1, plan: { stage: 'lesson', lesson: 14 } }], {}, { free: true }).plan.lesson, 1)

  // 今天页预览（不带卷号）和点开后建的卷（带随机卷号）题目一样
  const texts = sheet => sheet.groups.flatMap(g => g.items.map(it => it.text)).join('/')
  assert.equal(texts(P.daily(day0, sheets.slice(0, 3), marks)), texts(P.daily(day0, sheets.slice(0, 3), marks, { id: '1209-ABCD' })))
  assert.equal(texts(P.daily(day0, [], {})), texts(P.daily(day0, [], {}, { id: '1209-WXYZ' })))

  // 专题里点开一项：不再塞「试一试」
  assert.ok(D.order.every(focus => P.makeSheet(day0, {}, { focus, mode: 'topic' }).groups.every(g => g.phase !== 'observe')))
  console.log('每日一张：摸底、重学、难点、保持、错题池通过')
}
