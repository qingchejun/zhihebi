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
var lessons = S.shizi.lessonsOf('rj1a')
var SIZE = { rj1a: 280, rj1b: 413, rj2a: 477, rj2b: 463 }
var BOOKS = Object.keys(SIZE)
/* 会员的几册在服务器端的文件里：export default "JSON 字符串" */
var all = { rj1a: S.shiziCardData.rj1a }
var HONGEN = 'hongen'
var MEMBER = BOOKS.slice(1).concat(HONGEN)
MEMBER.forEach(function (b) {
  var src = fs.readFileSync(path.join(ROOT, 'server/shizi-cards', b + '.js'), 'utf8')
  all[b] = JSON.parse(JSON.parse(src.slice(src.indexOf('export default ') + 15)))
})
var n = 0
function test(name, fn) {
  try { fn(); n++ } catch (e) { console.error('✗ ' + name + '\n  ' + e.message); process.exitCode = 1 }
}

/* ---------- 内容 ---------- */
/* 课本书后识字表的注音，对着页图录入；一行一课。字 → 本册的读音 */
var readings = {}
BOOKS.forEach(function (b) {
  var out = readings[b] = {}
  var table = fs.readFileSync(path.join(__dirname, 'shizi-cards/' + b + '-pinyin.txt'), 'utf8').trim().split('\n').map(function (l) { return l.split(' ') })
  var ls = S.shizi.lessonsOf(b)
  assert.strictEqual(table.length, ls.length, b)
  ls.forEach(function (l, i) {
    assert.strictEqual(table[i].length, l.chars.length, b + ' ' + l.t)
    l.chars.forEach(function (ch, k) {
      out[ch] = out[ch] || []
      var y = ch === '谁' ? 'shéi' : table[i][k] /* 课本注 shuí，两音都对；站长 2026-12-24 定卡片用口语常说的 shéi */
      if (out[ch].indexOf(y) < 0) out[ch].push(y)
    })
  })
})
BOOKS.forEach(function (b, at) {
  var cards = all[b]
  test(b + ' ' + SIZE[b] + ' 个字齐全，顺序和课本识字表一样', function () {
    assert.deepStrictEqual(Object.keys(cards), Object.keys(readings[b]))
    assert.strictEqual(Object.keys(cards).length, SIZE[b])
  })
  test(b + ' 读音：本册课本教的都有，另带的只能是以前册学过的', function () {
    Object.keys(cards).forEach(function (ch) {
      var got = cards[ch].r.map(function (r) { return r[0] })
      assert.strictEqual(new Set(got).size, got.length, ch)
      assert.ok(got.length <= 2, ch)
      readings[b][ch].forEach(function (y) { assert.ok(got.indexOf(y) >= 0, ch + ' 缺 ' + y) })
      got.forEach(function (y) {
        assert.ok(readings[b][ch].indexOf(y) >= 0 || BOOKS.slice(0, at).some(function (o) { return (readings[o][ch] || []).indexOf(y) >= 0 }), ch + ' 多 ' + y)
      })
    })
  })
})
/* 某恩识字：课本里有的字直接用课本的卡片（最早那册），只有剩下的是另写的 */
test('某恩识字 1620 个字齐全，顺序和原字表一样，课本有的字用课本的卡片', function () {
  assert.deepStrictEqual(Object.keys(all.hongen), S.shiziData.LIST)
  var own = 0
  Object.keys(all.hongen).forEach(function (ch) {
    var b = BOOKS.filter(function (x) { return all[x][ch] })[0]
    if (b) assert.deepStrictEqual(all.hongen[ch], all[b][ch], ch)
    else own++
  })
  assert.strictEqual(own, 213)
})
test('某恩识字分课：一行 15 个字一课，连起来就是整张字表', function () {
  var ls = C.screenLessons(S.shiziData.SCREENS)
  assert.strictEqual(ls.length, 108)
  assert.deepStrictEqual([].concat.apply([], ls.map(function (l) { return l.chars })), S.shiziData.LIST)
  assert.deepStrictEqual([ls[0].i, ls[0].unit, ls[0].unitName, S.shizi.lessonLabel(ls[0])], [1, 1, '第 1–180 字', '第 1 课 一二三'])
  assert.deepStrictEqual([ls[107].i, ls[107].unit, ls[107].unitName], [108, 9, '第 1441–1620 字'])
})
BOOKS.concat(HONGEN).forEach(function (b) {
  var cards = all[b]
  test(b + ' 词里有这个字、拼音个数对得上、句子不空', function () {
    Object.keys(cards).forEach(function (ch) {
      assert.ok(cards[ch].t && Array.from(cards[ch].t).length <= 20, ch)
      cards[ch].r.forEach(function (r) {
        assert.ok(r[2].length >= 1 && r[2].length <= 3, ch)
        r[2].forEach(function (w) {
          assert.ok(w[0].indexOf(ch) >= 0, ch + ' ' + w[0])
          assert.strictEqual(w[1].split(' ').length, Array.from(w[0].replace('，', '')).length, w[0])
        })
      })
    })
  })
})
test('每个字、每个词都有录音，文件都在、没有多余的', function () {
  var need = {}
  BOOKS.concat(HONGEN).forEach(function (b) {
    Object.keys(all[b]).forEach(function (ch) {
      all[b][ch].r.forEach(function (r) {
        assert.ok(r[1] && r[2].every(function (w) { return w[2] }), ch)
        need[r[1] + '.mp3'] = 1
        r[2].forEach(function (w) { need[C.wordFile(w[0]) + '.mp3'] = 1 })
      })
    })
  })
  var have = fs.readdirSync(path.join(ROOT, 'img/shizi/audio')).filter(function (f) { return /\.mp3$/.test(f) })
  assert.deepStrictEqual(have.sort(), Object.keys(need).sort())
  have.forEach(function (f) { assert.ok(fs.statSync(path.join(ROOT, 'img/shizi/audio', f)).size > 1000, f) })
})
test('会员的册不在公开文件里，只给指纹', function () {
  assert.deepStrictEqual(Object.keys(S.shiziCardData), ['rj1a'])
  assert.deepStrictEqual(Object.keys(S.shiziCardMember), MEMBER)
  var pub = fs.readFileSync(path.join(ROOT, 'js/shizi-card-data.js'), 'utf8')
  MEMBER.forEach(function (b) {
    Object.keys(all[b]).forEach(function (ch) { if (!all.rj1a[ch]) assert.ok(pub.indexOf(JSON.stringify(ch) + ': {') < 0, ch) })
  })
})
test('数据文件是最新生成的', function () {
  require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'build-shizi-cards.js'), '--check'])
})
test('录音名：词用字码，只有英文字母数字', function () {
  assert.strictEqual(C.wordFile('天空'), 'w-5929-7a7a')
})

/* ---------- 翻面读什么 ---------- */
test('有单字录音读单字；没有就读第一个有录音的词；都没有就不出声', function () {
  assert.strictEqual(C.voiceOf(all.rj1a['天']), 'tian1')
  assert.strictEqual(C.voiceOf(all.rj1a['么']), 'me5')
  assert.strictEqual(C.voiceOf({ r: [['x', '', [['一二', 'a b', 0], ['三四', 'a b', 1]]]] }), C.wordFile('三四'))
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
function yes() { return true }
function free(b) { return b === 'rj1a' }
test('一个字用哪册的卡片：孩子正在学的 → 最早学的；免费版只用一上', function () {
  assert.strictEqual(C.bookFor(['rj1a', 'rj1b', 'rj2a'], 'rj2a', yes), 'rj2a')
  assert.strictEqual(C.bookFor(['rj1a', 'rj1b'], 'rj2a', yes), 'rj1a')
  assert.strictEqual(C.bookFor(['rj1a', 'rj1b'], 'rj1b', free), 'rj1a')
  assert.strictEqual(C.bookFor(['rj1b'], 'rj1b', free), 'locked')
  assert.strictEqual(C.bookFor([], 'rj1b', yes), '')
})
test('错字里只取有卡片的，会员册的、没卡片的另外数', function () {
  var of = function (ch) { return { 日: 'rj1a', 霜: 'locked' }[ch] || '' }
  assert.deepStrictEqual(C.wrongGroup([], of), { chars: [], locked: 0, missing: 0 })
  assert.deepStrictEqual(C.wrongGroup(['龘', '日', '霜'], of), { chars: ['日'], locked: 1, missing: 1 })
})
test('打开哪一册：跟档案；免费版一上；自己另选的留着，该学的册变了就跟着换', function () {
  assert.strictEqual(C.homeBook('rj2a', yes, 'rj1a'), 'rj2a')
  assert.strictEqual(C.homeBook('rj2a', free, 'rj1a'), 'rj1a')
  assert.strictEqual(C.homeBook('', yes, 'rj1a'), 'rj1a')
  assert.strictEqual(C.openBook(null, 'rj2a', yes), 'rj2a')
  assert.strictEqual(C.openBook({ book: 'rj1b', i: 3, home: 'rj2a' }, 'rj2a', yes), 'rj1b')
  assert.strictEqual(C.openBook({ book: 'rj1b', i: 3, home: 'rj1b' }, 'rj2a', yes), 'rj2a')
  assert.strictEqual(C.openBook({ book: 'rj1a', i: 3 }, 'rj2a', yes), 'rj2a') /* 2026-12-24 以前的记录没有 home */
  assert.strictEqual(C.openBook({ book: 'rj1b', i: 3, home: 'rj1a' }, 'rj1a', free), 'rj1a') /* 会员到期 */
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

/* ---------- 设置：字表别被悄悄换掉 ---------- */
test('改过字体再刷新（网址带参数），字表还是默认那册；真的老设置才算某恩', function () {
  function load(saved, search) {
    globalThis.location = { search: search }
    S.store = { getString: function () { return JSON.stringify(saved) } }
    try { return S.shiziSettings.load().book } finally { delete globalThis.location; delete S.store }
  }
  var now = Object.assign({}, S.shiziSettings.DEFAULTS, { font: 'hei' })
  assert.strictEqual(load(now, '?font=hei'), 'rj1a')
  assert.strictEqual(load(now, ''), 'rj1a')
  assert.strictEqual(load(Object.assign({}, now, { book: 'hongen' }), '?book=hongen&font=hei'), 'hongen')
  assert.strictEqual(load({ perWeek: 100 }, ''), 'hongen')
  assert.strictEqual(load({ perWeek: 100 }, '?font=hei'), 'hongen')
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

/* ---------- 会员接口 ---------- */
Promise.all([import('../functions/api/shizi/cards.js'), import('../server/session.js')]).then(async function (m) {
  var row = null
  var env = { SESSION_SECRET: 'x', DB: { prepare: function () { return { bind: function () { return { first: function () { return Promise.resolve(row) } } } } } } }
  var token = await m[1].sign(m[1].sessionPayload('u1', 1, Date.now(), 's1'), 'x')
  function get(book, cookie) {
    return m[0].onRequestGet({ env: env, request: new Request('https://zhihebi.com/api/shizi/cards?book=' + book, { headers: cookie ? { Cookie: m[1].COOKIE + '=' + token } : {} }) })
  }
  var user = function (more) { return Object.assign({ pwver: 1, banned: 0, plan: 'free', full_until: 0, ended_at: null }, more) }
  var got = {}
  got.guest = await get('rj1b')
  row = user()
  got.free = await get('rj1b', true)
  row = user({ full_until: Date.now() - 1000 })
  got.ended = await get('rj1b', true)
  row = user({ full_until: Date.now() + 86400000 })
  got.trial = await get('rj1b', true)
  row = user({ plan: 'full' })
  got.full = await get('rj2b', true)
  got.hongen = await get('hongen', true)
  got.none = await get('rj1a', true)
  got.proto = await get('constructor', true)
  var bodies = {}
  for (var k in got) bodies[k] = await got[k].json()
  test('会员接口：没登录、免费、到期的都拿不到，也不许缓存', function () {
    assert.deepStrictEqual(['guest', 'free', 'ended', 'none', 'proto'].map(function (k) { return got[k].status }), [401, 403, 403, 404, 404])
    ;['guest', 'free', 'ended'].forEach(function (k) {
      assert.strictEqual(got[k].headers.get('Cache-Control'), 'no-store')
      assert.deepStrictEqual(Object.keys(bodies[k]), ['ok', 'error'])
    })
  })
  test('会员接口：体验期和会员拿得到整册，只许浏览器自己存', function () {
    assert.deepStrictEqual(bodies.trial, all.rj1b)
    assert.deepStrictEqual(bodies.full, all.rj2b)
    assert.deepStrictEqual(bodies.hongen, all.hongen)
    assert.ok(/^private/.test(got.full.headers.get('Cache-Control')))
  })
}).catch(function (e) { console.error(e); process.exitCode = 1 }).then(function () {
  console.log((process.exitCode ? '✗ ' : '✓ ') + '识字卡片 ' + n + ' 项通过')
})
