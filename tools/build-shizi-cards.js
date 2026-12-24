/* 识字卡片的数据和录音（2026-12-23）。
 *
 *   node tools/build-shizi-cards.js                     由 tools/shizi-cards/*.json 生成 js/shizi-card-data.js（一上，免费）
 *                                                       和 server/shizi-cards/<册>.js（其余几册，会员）
 *                                                       hongen.json 只写四册课本里没有的字，其余的字用最早那册课本的卡片
 *   node tools/build-shizi-cards.js --check             只核对生成结果和仓库里的一样不一样
 *   node tools/build-shizi-cards.js --audio <audio-cmn 仓库目录>   连录音一起做，已有的跳过，要重做就先删掉那个文件（要 ffmpeg）
 *
 * 会员的几册不能进 js/：那里的文件谁都能打开。由 functions/api/shizi/cards.js 验过会员才给（2026-12-24）。
 * 要改内容就改 JSON 再跑一遍，别手改生成的文件。
 * 录音来自 github.com/hugolpz/audio-cmn 的 64k/syllabs（单字，Chen Wang）和 64k/hsk（词，Yue Tan），CC BY-SA 4.0，
 * 署名写在使用说明页最下面。没有真人录音的词用 tools/build-shizi-tts.py 合成（晓晓，和讲解视频同一个声音），原始文件在 TTS 目录。
 *统一到平均 -18dB：iPhone 上网页调不了音量，只能先把文件弄得一样响。
 */
'use strict'

var fs = require('fs')
var path = require('path')
var cp = require('child_process')

var ROOT = path.join(__dirname, '..')
var SRC = path.join(__dirname, 'shizi-cards')
var OUT = path.join(ROOT, 'js/shizi-card-data.js')
var MEMBER = path.join(ROOT, 'server/shizi-cards')
var FREE = ['rj1a'] /* 谁都能看的册；新加的册默认是会员的 */
require('../js/shizi-data.js')
var TTS = path.join(require('os').homedir(), 'tb-cache/shizi-tts/edge') /* 合成的原始文件，做 --audio 时才要 */
var HONGEN = 'hongen' /* 某恩识字：按原字表的顺序排 */
var AUDIO = path.join(ROOT, 'img/shizi/audio')
var wordFile = require('../js/shizi-card-core.js').wordFile

var SYNTH = '*'
/* 音节录音里没有的轻声等读音。值是单字录音（hsk/cmn-字.mp3）里的字；SYNTH = 没有能用的，用合成的。
 * 单字录音读的不一定是要的音（「地」可能读成 dì），站长听过、确认读对了才填进来（2026-12-23 听完） */
var SINGLE = {
  'men5': '们',
  'ju4': '句',
  'le5': SYNTH, /* 了：单字录音读的是 liǎo，不能用 */
  'de5': '的', /* 「地 de」同音，共用 */
  'zhe5': '着',
  'me5': SYNTH, /* 么：完全没有录音 */
  /* 一下起的语气词：站长 2026-12-24 听过 */
  'ya5': '呀', 'ne5': '呢', 'ma5': '吗', /* 「嘛」同音，共用 */ 'la5': '啦', 'na5': '哪', 'wa5': '哇',
  'li5': SYNTH, /* 哩：完全没有录音 */
  'bo5': SYNTH /* 卜（萝卜）：单字录音读的是 bǔ，不能用 */
}

var TONE = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 }
/* tiān → tian1，lǜ → lv4，le → le5 */
function syllable(py) {
  var tone = 5
  var out = ''
  Array.from(py.normalize('NFD')).forEach(function (c) {
    if (TONE[c]) tone = TONE[c]
    else if (c === '\u0308') out = out.slice(0, -1) + 'v'
    else out += c
  })
  return out + tone
}

var need = {} /* 录音文件名 → 原始录音在 audio-cmn 里的位置，或 SYNTH */
function build() {
  var books = {}
  fs.readdirSync(SRC).filter(function (f) { return /\.json$/.test(f) }).sort().forEach(function (f) {
    var cards = {}
    JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8')).forEach(function (lesson) {
      lesson.cards.forEach(function (c) {
        if (cards[c.ch]) throw new Error('重复的字：' + c.ch)
        var card = {
          r: c.r.map(function (r) {
            var k = syllable(r.py)
            var single = Object.prototype.hasOwnProperty.call(SINGLE, k)
            need[k] = !single ? 'syllabs/cmn-' + k : SINGLE[k] === SYNTH ? SYNTH : 'hsk/cmn-' + SINGLE[k]
            return [r.py, k, r.w.map(function (w) {
              need[wordFile(w[0])] = w[2] ? 'hsk/cmn-' + w[0] : SYNTH
              return [w[0], w[1], 1]
            })]
          }),
          t: c.say
        }
        if (c.split) card.s = c.split
        cards[c.ch] = card
      })
    })
    books[f.replace('.json', '')] = cards
  })
  var own = books[HONGEN]
  var order = Object.keys(books).filter(function (b) { return b !== HONGEN })
  var used = 0
  delete books[HONGEN] /* 重新放到最后 */
  books[HONGEN] = {}
  globalThis.SumSum.shiziData.LIST.forEach(function (ch) {
    var from = order.filter(function (b) { return books[b][ch] })[0]
    if (from && own[ch]) throw new Error('课本里已经有卡片：' + ch)
    if (!from && !own[ch]) throw new Error('没有卡片：' + ch)
    if (!from) used++
    books[HONGEN][ch] = from ? books[from][ch] : own[ch]
  })
  if (used !== Object.keys(own).length) throw new Error('hongen.json 里有字表外的字')
  var files = {}
  var ver = {}
  Object.keys(books).forEach(function (b) {
    if (FREE.indexOf(b) >= 0) return
    var json = JSON.stringify(books[b])
    ver[b] = require('crypto').createHash('sha256').update(json).digest('hex').slice(0, 10)
    files[path.join(MEMBER, b + '.js')] = '/* 识字卡片内容（会员）。由 tools/build-shizi-cards.js 从 tools/shizi-cards/ 生成，别手改 */\n' +
      'export default ' + JSON.stringify(json) + '\n'
  })
  files[OUT] = '/* 识字卡片内容。由 tools/build-shizi-cards.js 从 tools/shizi-cards/ 生成，别手改。\n' +
    ' * 字 → { r: [[读音, 录音名（空 = 没有）, [[词, 读音, 有没有录音]]]], s: 拆字, t: 一句话 }\n' +
    ' * shiziCardMember：会员的册 → 内容指纹，内容从 /api/shizi/cards 取，这里不放 */\n' +
    ';(function (root) {\n  root.SumSum = root.SumSum || {}\n  root.SumSum.shiziCardMember = ' + JSON.stringify(ver) + '\n  root.SumSum.shiziCardData = {\n' +
    FREE.map(function (b) {
      return '    ' + b + ': {\n' + Object.keys(books[b]).map(function (ch) {
        return '      ' + JSON.stringify(ch) + ': ' + JSON.stringify(books[b][ch])
      }).join(',\n') + '\n    }'
    }).join(',\n') + "\n  }\n})(typeof window !== 'undefined' ? window : globalThis)\n"
  return files
}

function ff(args) {
  return new Promise(function (ok, no) {
    cp.execFile('ffmpeg', ['-hide_banner', '-nostdin'].concat(args), function (e, out, err) {
      if (e) no(new Error('ffmpeg 出错：' + String(err).slice(-400)))
      else ok(err)
    })
  })
}

/* 合成的前后留白很长，剪到和真人录音差不多 */
var CUT = 'silenceremove=start_periods=1:start_threshold=-45dB'
var TRIM = CUT + ',areverse,' + CUT + ',areverse,adelay=60,apad=pad_dur=0.12,'

async function one(from, name) {
  var out = path.join(AUDIO, name + '.mp3')
  if (fs.existsSync(out)) return
  var synth = need[name] === SYNTH
  var src = synth ? path.join(TTS, name + '.mp3') : path.join(from, '64k', need[name] + '.mp3')
  if (!fs.existsSync(src)) throw new Error('录音不在：' + src)
  var trim = synth ? TRIM : ''
  var mean = Number(/mean_volume: ([-\d.]+)/.exec(await ff(['-i', src, '-af', trim + 'volumedetect', '-f', 'null', '-']))[1])
  /* 先写临时文件再改名：中途停了不会留半个 */
  await ff(['-y', '-i', src, '-map_metadata', '-1', '-af', trim + 'volume=' + (-18 - mean).toFixed(1) + 'dB,alimiter=limit=0.95:level=0',
    '-ac', '1', '-b:a', synth ? '48k' : '64k', '-f', 'mp3', out + '.part'])
  fs.renameSync(out + '.part', out)
}

async function audio(from) {
  fs.mkdirSync(AUDIO, { recursive: true })
  var todo = Object.keys(need)
  await Promise.all([1, 2, 3, 4, 5, 6].map(async function () {
    while (todo.length) await one(from, todo.pop())
  }))
  fs.readdirSync(AUDIO).forEach(function (f) {
    if (/\.mp3$/.test(f) && !need[f.slice(0, -4)]) console.log('多出来的录音（没有卡片用到）：' + f)
  })
}

var files = build()
if (process.argv.indexOf('--check') >= 0) {
  Object.keys(files).forEach(function (f) {
    if (fs.existsSync(f) && fs.readFileSync(f, 'utf8') === files[f]) return
    console.error(path.relative(ROOT, f) + ' 和 tools/shizi-cards/ 对不上，跑一下 node tools/build-shizi-cards.js')
    process.exit(1)
  })
} else {
  fs.mkdirSync(MEMBER, { recursive: true })
  Object.keys(files).forEach(function (f) { fs.writeFileSync(f, files[f]) })
  var at = process.argv.indexOf('--audio')
  Promise.resolve(at >= 0 && audio(process.argv[at + 1])).then(function () {
    console.log('✓ 卡片数据已生成，要用到的录音 ' + Object.keys(need).length + ' 个')
  }, function (e) { console.error(e.message); process.exitCode = 1 })
}
