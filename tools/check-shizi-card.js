/* 识字卡片（2026-12-23）：内容齐不齐、一轮怎么排队、从哪课开始、进哪个页签。用法：node tools/check-shizi-card.js */
'use strict'

var fs = require('fs')
var path = require('path')
var assert = require('assert')
var ROOT = path.join(__dirname, '..')
require('../js/shizi-data.js')
require('../js/shizi-rj-data.js')
require('../js/shizi-core.js')
require('../js/shizi-settings.js')
require('../js/shizi-card-data.js')
var C = require('../js/shizi-card-core.js')
var S = globalThis.SumSum
var cards = S.shiziCardData.rj1a
var lessons = S.shizi.lessonsOf('rj1a')
var n = 0
function test(name, fn) {
  try { fn(); n++ } catch (e) { console.error('✗ ' + name + '\n  ' + e.message); process.exitCode = 1 }
}

/* ---------- 内容 ---------- */
test('280 个字齐全，顺序和课本识字表一样', function () {
  assert.deepStrictEqual(Object.keys(cards), S.shizi.learnedChars('rj1a', 0))
  assert.strictEqual(Object.keys(cards).length, 280)
})
test('读音和课本识字表逐课一致（多音字按出现的课各读一个）', function () {
  /* 课本书后识字表的注音，2026-12-23 对着页图录入；一行一课 */
  var table = fs.readFileSync(path.join(__dirname, 'shizi-cards/rj1a-pinyin.txt'), 'utf8').trim().split('\n').map(function (l) { return l.split(' ') })
  var book = {}
  assert.strictEqual(table.length, lessons.length)
  lessons.forEach(function (l, i) {
    assert.strictEqual(table[i].length, l.chars.length, l.t)
    l.chars.forEach(function (ch, k) { (book[ch] = book[ch] || []).push(table[i][k]) })
  })
  Object.keys(cards).forEach(function (ch) {
    assert.deepStrictEqual(cards[ch].r.map(function (r) { return r[0] }).sort(), book[ch].slice().sort(), ch)
  })
})
test('词里有这个字、拼音个数对得上、句子不空', function () {
  Object.keys(cards).forEach(function (ch) {
    assert.ok(cards[ch].t && Array.from(cards[ch].t).length <= 20, ch)
    cards[ch].r.forEach(function (r) {
      assert.ok(r[2].length >= 1 && r[2].length <= 3, ch)
      r[2].forEach(function (w) {
        assert.ok(w[0].indexOf(ch) >= 0, ch + ' ' + w[0])
        assert.strictEqual(w[1].split(' ').length, Array.from(w[0]).length, w[0])
      })
    })
  })
})
test('标了有录音的文件都在、没有多余的', function () {
  var need = {}
  Object.keys(cards).forEach(function (ch) {
    cards[ch].r.forEach(function (r) {
      if (r[1]) need[r[1] + '.mp3'] = 1
      r[2].forEach(function (w) { if (w[2]) need[C.wordFile(w[0]) + '.mp3'] = 1 })
    })
  })
  var have = fs.readdirSync(path.join(ROOT, 'img/shizi/audio')).filter(function (f) { return /\.mp3$/.test(f) })
  assert.deepStrictEqual(have.sort(), Object.keys(need).sort())
  have.forEach(function (f) { assert.ok(fs.statSync(path.join(ROOT, 'img/shizi/audio', f)).size > 1000, f) })
})
test('数据文件是最新生成的', function () {
  require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'build-shizi-cards.js'), '--check'])
})
test('录音名：词用字码，只有英文字母数字', function () {
  assert.strictEqual(C.wordFile('天空'), 'w-5929-7a7a')
})

/* ---------- 翻面读什么 ---------- */
test('有单字录音读单字；没有就读第一个有录音的词；都没有就不出声', function () {
  assert.strictEqual(C.voiceOf(cards['天']), 'tian1')
  assert.strictEqual(C.voiceOf(cards['么']), C.wordFile('什么'))
  assert.strictEqual(C.voiceOf({ r: [['x', '', [['一二', 'a b', 0]]]] }), '')
})

/* ---------- 一轮 ---------- */
test('全认识：按顺序走一遍就学完', function () {
  var r = C.start(['日', '月', '山'])
  assert.deepStrictEqual([C.current(r), C.left(r), r.total], ['日', 3, 3])
  ;['日', '月', '山'].forEach(function (ch) { assert.strictEqual(C.current(r), ch); C.flip(r); C.answer(r, true) })
  assert.strictEqual(C.current(r), '')
  assert.strictEqual(C.left(r), 0)
})
test('没翻面不能答', function () {
  var r = C.start(['日', '月'])
  C.answer(r, true)
  assert.strictEqual(C.current(r), '日')
})
test('不认识的排到最后，一直不认识就一直在', function () {
  var r = C.start(['日', '月', '山'])
  C.flip(r); C.answer(r, false)
  assert.deepStrictEqual(r.queue, ['月', '山', '日'])
  assert.strictEqual(r.back, false)
  C.flip(r); C.answer(r, true); C.flip(r); C.answer(r, true)
  for (var i = 0; i < 5; i++) { assert.strictEqual(C.current(r), '日'); C.flip(r); C.answer(r, false) }
  assert.strictEqual(C.left(r), 1)
  C.flip(r); C.answer(r, true)
  assert.strictEqual(C.current(r), '')
})
test('空组：直接是学完、不报错', function () {
  var r = C.start([])
  assert.strictEqual(C.current(r), '')
  C.flip(r); C.answer(r, true)
  assert.strictEqual(r.total, 0)
})

/* ---------- 错字组 ---------- */
test('错字里只取有卡片的，另外数出没卡片的', function () {
  assert.deepStrictEqual(C.wrongGroup([], cards), { chars: [], missing: 0 })
  assert.deepStrictEqual(C.wrongGroup(['龘', '日'], cards), { chars: ['日'], missing: 1 })
  assert.deepStrictEqual(C.wrongGroup(['龘'], cards), { chars: [], missing: 1 })
})

/* ---------- 从哪课开始 ---------- */
test('上次学到的 → 学校学到 → 第一课；越界的不认', function () {
  assert.strictEqual(C.startLesson(lessons, 5, 9), 5)
  assert.strictEqual(C.startLesson(lessons, 0, 9), 9)
  assert.strictEqual(C.startLesson(lessons, 99, 9), 9)
  assert.strictEqual(C.startLesson(lessons, 'x', 0), 1)
  assert.strictEqual(C.startLesson(lessons, null, 99), 1)
})
test('下一课；最后一课后面没有了', function () {
  assert.strictEqual(C.nextLesson(lessons, 1), 2)
  assert.strictEqual(C.nextLesson(lessons, lessons.length), 0)
})
test('进度键一课一条，会进账号同步', function () {
  assert.strictEqual(C.doneKey('rj1a', 4), 'sumsum:shizi:card:v1:rj1a:4')
  assert.strictEqual(C.AT_KEY, 'sumsum:shizi:card:at:v1')
})

/* ---------- 进哪个页签 ---------- */
test('默认按宽度；带卷子参数、内嵌、#print 一律进复习', function () {
  function v(search, more) {
    return C.pickView(Object.assign({ search: search, hash: '', embed: false, width: 1360, paperKeys: Object.keys(S.shiziSettings.DEFAULTS) }, more))
  }
  assert.strictEqual(v(''), 'review')
  assert.strictEqual(v('', { width: 900 }), 'learn')
  assert.strictEqual(v('', { width: 901 }), 'review')
  assert.strictEqual(v('?tab=learn'), 'learn')
  assert.strictEqual(v('?tab=review', { width: 390 }), 'review')
  assert.strictEqual(v('?tab=xx', { width: 390 }), 'learn')
  ;['?mode=week', '?mode=wrong', '?mode=history', '?book=rj1b', '?unit=3', '?lesson=4&tab=learn'].forEach(function (q) {
    assert.strictEqual(v(q, { width: 390 }), 'review', q)
  })
  assert.strictEqual(v('?tab=learn', { hash: '#print', width: 390 }), 'review')
  assert.strictEqual(v('?embed=1', { embed: true, width: 390 }), 'review')
  assert.strictEqual(v('?embed=1', { width: 390 }), 'review')
  assert.strictEqual(v('?utm_source=x', { width: 390 }), 'learn')
})

test('手机用的楷体字体包含卡片上的每个字（缺了重跑 tools/build-card-font.py）', function () {
  var have = new Set(fs.readFileSync(path.join(__dirname, 'shizi-cards/font-chars.txt'), 'utf8'))
  var miss = new Set()
  fs.readdirSync(path.join(__dirname, 'shizi-cards')).filter(function (f) { return /\.json$/.test(f) }).forEach(function (f) {
    ;(fs.readFileSync(path.join(__dirname, 'shizi-cards', f), 'utf8').match(/[\u3400-\u9fff]/g) || []).forEach(function (c) { if (!have.has(c)) miss.add(c) })
  })
  assert.strictEqual(Array.from(miss).join(''), '')
  assert(fs.existsSync(path.join(__dirname, '../fonts/card-kai.woff2')))
})

test('手机用的卷面楷体包含每张纸会用到的字（缺了重跑 tools/build-card-font.py）', function () {
  var css = fs.readFileSync(path.join(__dirname, '../css/kai.css'), 'utf8')
  var have = new Set()
  ;(css.match(/U\+[0-9A-F]+(-[0-9A-F]+)?/g) || []).forEach(function (r) {
    var p = r.slice(2).split('-').map(function (x) { return parseInt(x, 16) })
    for (var c = p[0]; c <= (p[1] || p[0]); c++) have.add(String.fromCodePoint(c))
  })
  var miss = new Set()
  ;['shizi-rj-data', 'shizi-data', 'shizi-ci-data', 'shizi-shi-data', 'shizi-xie-data'].forEach(function (f) {
    ;(fs.readFileSync(path.join(__dirname, '../js/' + f + '.js'), 'utf8').match(/[\u3400-\u9fff]/g) || []).forEach(function (c) { if (!have.has(c)) miss.add(c) })
  })
  assert.strictEqual(Array.from(miss).join(''), '')
  ;['shizi.html', 'xiezi.html', 'index.html'].forEach(function (f) {
    assert(/css\/kai\.css[^>]*media="\(hover: none\) and \(pointer: coarse\)"/.test(fs.readFileSync(path.join(__dirname, '..', f), 'utf8')), f)
  })
})

console.log((process.exitCode ? '✗ ' : '✓ ') + '识字卡片 ' + n + ' 项通过')
