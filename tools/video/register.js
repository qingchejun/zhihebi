#!/usr/bin/env node
/*
 * 视频登记（2026-12-04）：一条命令改完上线前要改的代码，自检不过就退出（别提交）。
 * 在仓库根目录跑：
 *   node tools/video/register.js <课 id> <工作文件夹>            新课
 *   node tools/video/register.js <课 id> <工作文件夹> --redo     重做已上线的视频：自动换成 <id>-2、-3…（见 js/aoshu-videos.js 开头）
 *   node tools/video/register.js <课 id> <工作文件夹> --chapters-only   只补章节（旧视频用当时的 timing.json）
 *
 * 做的事：
 *   - 时长：读工作文件夹 final.mp4（ffprobe，四舍五入到秒）
 *   - js/aoshu-videos.js：LIST（时长 + 注释「NN 课名」）、POSTER（工作文件夹有 cover.jpg 就登记）、FILE（--redo）、CHAPTERS
 *   - 章节：timing.json 的场景时长 + scenes.js 的 tag。tag「第一招 | 和圆比一比」取前半；「第…」开头的带上后半；
 *     「| 学到哪了」这类知识地图过场并进上一章；tag 为空的开场叫「开场」
 *     「第二招」的第一场常是冲突（「挨着比不灵了」）：同一招后面有哪一场的 tag 就是讲解页的招名，标题用招名（2026-12-24）
 *   - tools/check-today.js：这一课的地址 / 时长 / 封面自检（有就改，没有就加）
 *   - 分镜拷进 tools/video/lessons/<id>/scenes.js
 *   - node tools/stamp-assets.js，再跑 check-today、check-aoshu-parts、check-changelog
 * 不做的：更新记录（js/changelog.js 照文件开头的规矩手写，同一天几课合成一句）、git 提交和推送、拷 _publish/。
 * 最后打印 _publish 要放的文件名和分支名。
 */
'use strict'
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')

const ROOT = path.resolve(__dirname, '..', '..')
const [id, work, ...flags] = process.argv.slice(2)
if (!id || !work) {
  console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0])
  process.exit(1)
}
const REDO = flags.includes('--redo')
const ONLY_CH = flags.includes('--chapters-only')
const W = path.resolve(work)
const VF = path.join(ROOT, 'js/aoshu-videos.js')
const CT = path.join(ROOT, 'tools/check-today.js')

function die (m) { console.error('✗ ' + m); process.exit(1) }

/* 大纲里的课号、课名 */
globalThis.window = globalThis
require(path.join(ROOT, 'js/aoshu-topics.js'))
const o = globalThis.SumSum.aoshu.OUTLINE.find(x => x.id === id)
if (!o) die('大纲里没有 ' + id)
const label = o.no + ' ' + o.name

/* 现在的登记 */
let src = fs.readFileSync(VF, 'utf8')
delete require.cache[VF]
require(VF)
const V = globalThis.SumSum.aoshuVideos
const had = Object.prototype.hasOwnProperty.call(V.list, id)
if (REDO && !had) die(id + ' 还没上线过，不用 --redo')
if (!REDO && !ONLY_CH && had) die(id + ' 已经上线过：重做用 --redo（换文件名，避开节点 30 天缓存），只补章节用 --chapters-only')

let file = V.files[id] || id
if (REDO) {
  const m = file.match(/-(\d+)$/)
  file = id + '-' + (m ? +m[1] + 1 : 2)
}

/* 时长 */
let dur = V.list[id]
if (!ONLY_CH) {
  const fin = path.join(W, 'final.mp4')
  if (!fs.existsSync(fin)) die('工作文件夹没有 final.mp4')
  const sec = Math.round(+execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fin]).toString())
  dur = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0')
}

/* 章节 */
const T = JSON.parse(fs.readFileSync(path.join(W, 'timing.json'), 'utf8'))
delete require.cache[path.join(W, 'scenes.js')]
const S = require(path.join(W, 'scenes.js'))
if (S.length !== T.length) die('scenes.js 和 timing.json 场景数不一样（' + S.length + ' / ' + T.length + '）')
/* 有的课借用前面课的画图函数（巧求周长借「周长」的 poly），按大纲顺序都载入一遍，别的课载不动不要紧 */
for (const o of globalThis.SumSum.aoshu.OUTLINE) { const f = path.join(ROOT, 'js/aoshu-topic-' + o.id + '.js'); if (globalThis.SumSum.aoshu.topics[o.id] || !fs.existsSync(f)) continue; try { require(f) } catch (e) { if (o.id === id) throw e } }
const topic = globalThis.SumSum.aoshu.topics[id]
const moveNames = ((topic && topic.lesson && topic.lesson.sections) || []).filter(x => x.kind === 'move').map(x => x.name)
/* 这一招里 tag 后半正好是招名的那一场；没有就用第一场的 */
function subOf (head, first) {
  const subs = S.map(x => (x.tag || '').split(' | ')).filter(p => p[0] === head).map(p => p[1])
  return subs.find(x => moveNames.includes(x)) || first
}
const chapters = []
let t = 0
S.forEach((sc, i) => {
  const parts = (sc.tag || '').split(' | ')
  const head = parts[0] || '开场'
  const isMap = /学到哪了/.test(parts[1] || '')
  const title = head.startsWith('第') && parts[1] ? head + ' · ' + subOf(head, parts[1]) : head
  const last = chapters[chapters.length - 1]
  if (!isMap && (!last || last.head !== head)) chapters.push({ t: Math.round(t * 10) / 10, head, title })
  t += T[i].dur
})
if (chapters.length < 3) die('只分出 ' + chapters.length + ' 章，看看 scenes.js 的 tag')
const chLine = '    ' + JSON.stringify(file).replace(/^"(.*)"$/, /^[a-z0-9_]+$/.test(file) ? '$1' : "'$1'") + ': [' +
  chapters.map(c => '[' + c.t + ', ' + JSON.stringify(c.title).replace(/^"|"$/g, "'") + ']').join(', ') + '],\n'

/* 改 js/aoshu-videos.js：在 Object.freeze({ ... }) 块里按 key 换行或追加 */
function upsert (s, block, key, line) {
  const start = s.indexOf('var ' + block + ' = Object.freeze({\n')
  if (start < 0) die('aoshu-videos.js 里找不到 ' + block)
  const end = s.indexOf('\n  })', start)
  const body = s.slice(start, end + 1)
  const k = /^[a-z0-9_]+$/.test(key) ? key : "'" + key + "'"
  const re = new RegExp('^    ' + k.replace(/[-']/g, '\\$&') + ': .*\\n', 'm')
  const nb = re.test(body) ? body.replace(re, line) : body + line
  return s.slice(0, start) + nb + s.slice(end + 1)
}
if (!ONLY_CH) {
  src = upsert(src, 'LIST', id, '    ' + id + ": '" + dur + "', // " + label + '\n')
  if (fs.existsSync(path.join(W, 'cover.jpg'))) src = upsert(src, 'POSTER', id, '    ' + id + ': true,\n')
  if (REDO) src = upsert(src, 'FILE', id, '    ' + id + ": '" + file + "',\n")
}
if (REDO) { /* 旧文件名的章节不再用了，删掉（不然 check-today 报「章节登记在没在用的文件名上」） */
  const old = V.files[id] || id
  src = src.replace(new RegExp('^    ' + (/^[a-z0-9_]+$/.test(old) ? old : "'" + old + "'").replace(/[-']/g, '\\$&') + ': \\[\\[.*\\n', 'm'), '')
}
src = upsert(src, 'CHAPTERS', file, chLine)
fs.writeFileSync(VF, src)

/* 改 tools/check-today.js：这一课一条自检 */
if (!ONLY_CH) {
  let ct = fs.readFileSync(CT, 'utf8')
  const posterUrl = fs.existsSync(path.join(W, 'cover.jpg')) || V.posters[id] ? "'https://video.zhihebi.com/aoshu/" + file + ".jpg'" : "''"
  const line = "check(V.of('" + id + "').src === '/v/aoshu/" + file + ".mp4' && V.of('" + id + "').dur === '" + dur + "' &&\n" +
    "  V.of('" + id + "').poster === " + posterUrl + ", '" + o.name + "视频：' + JSON.stringify(V.of('" + id + "')))\n"
  const re = new RegExp("check\\(V\\.of\\('" + id + "'\\)\\.src === [^\\n]*\\n[^\\n]*\\n")
  const old = ct.match(re)
  /* 老的自检有一条管两课的，整条换掉会把另一课的检查弄丢 */
  const other = old && (old[0].match(/V\.of\('(\w+)'\)/g) || []).find(x => x !== "V.of('" + id + "')")
  if (other) die('check-today.js 里这一课的自检和别的课写在一起（' + other + '），先拆成一课一条再登记')
  if (old) ct = ct.replace(re, line)
  else {
    const anchor = '/* 重做过的视频换文件名（FILE）'
    if (ct.indexOf(anchor) < 0) die('check-today.js 里找不到插入位置：' + anchor)
    ct = ct.replace(anchor, line + anchor)
  }
  fs.writeFileSync(CT, ct)
}

/* 分镜进仓库 */
fs.mkdirSync(path.join(ROOT, 'tools/video/lessons', id), { recursive: true })
fs.copyFileSync(path.join(W, 'scenes.js'), path.join(ROOT, 'tools/video/lessons', id, 'scenes.js'))

/* 盖指纹 + 自检 */
function run (args) { execFileSync('node', args, { cwd: ROOT, stdio: 'inherit' }) }
try {
  run(['tools/stamp-assets.js'])
  run(['tools/check-today.js'])
  run(['tools/check-aoshu-parts.js'])
  run(['tools/check-changelog.js'])
  run(['tools/check-stamp-assets.js'])
} catch (e) { die('自检没过，别提交（改动还在工作区，git diff 看）') }

console.log('\n登记好了：' + id + ' → ' + file + '（' + dur + '），' + chapters.length + ' 章：')
chapters.forEach(c => console.log('  ' + Math.floor(c.t / 60) + ':' + String(Math.floor(c.t % 60)).padStart(2, '0') + ' ' + c.title))
if (!ONLY_CH) {
  console.log('\n还要手做：')
  console.log('  1. js/changelog.js 写更新记录（照文件开头的规矩；重做的视频家长感觉不到，一般不写）')
  console.log('  2. 提交登记改动，再在上面加素材提交：_publish/' + file + '.mp4' + (fs.existsSync(path.join(W, 'cover.jpg')) ? ' + _publish/' + file + '.jpg' : '') + '（git add -f），推 publish/' + file)
}
