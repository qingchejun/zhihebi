/* 发布前精简（2026-11-30 国内提速第二步）：把要上线的文件拷进 dist/，js、css 用 esbuild 精简。
 *
 * 为什么：服务器本来就用 br 压缩传输，精简在这之上还能少传三到四成（中文注释多）。
 * 国内走洛杉矶机房、丢包重，少传一点第一次打开就快一点。
 *
 * 用法：
 *   node tools/build.js       生成 dist/（Cloudflare Pages 的构建命令就是它，wrangler.toml 的输出目录指 dist）
 *   本机预览照旧 `wrangler pages dev .`（用带注释的源码）；要试精简版：先 build，再 `wrangler pages dev dist`
 *
 * 规则：
 *   只拷网页要的东西（白名单）：根目录 *.html、几个根文件、js css fonts icons img 五个目录。
 *   server、tools、docs 这些本来就挡着（server/gate.js），不进 dist 更干净；functions 不在这里，Pages 从仓库根目录读。
 *   html 不动（标题、网址、内容指纹都保持原样）；指纹按源码算，源码一改指纹就变，精简版跟着换。
 *   目标语法 es2020：源码已经用了 ?.，不让精简器再换成更新的写法（老一点的手机浏览器）。
 *   精简出错就以 1 退出：Pages 这次构建失败，正式网站保持上一个版本。 */
'use strict'

var fs = require('fs')
var path = require('path')
var esbuild = require('esbuild')

var ROOT = path.join(__dirname, '..')
var OUT = path.join(ROOT, 'dist')
var DIRS = ['js', 'css', 'fonts', 'icons', 'img']
var ROOT_FILES = ['favicon.ico', 'robots.txt', 'sitemap.xml', 'sw.js', '_headers', '_redirects', '_routes.json']

var stat = { files: 0, min: 0, before: 0, after: 0 }

function minify(src, file) {
  var css = /\.css$/.test(file)
  var r = esbuild.transformSync(src, {
    loader: css ? 'css' : 'js',
    minify: true,
    target: css ? ['chrome80', 'safari13', 'firefox78'] : 'es2020',
    legalComments: 'inline', // 第三方库的许可声明（以 /*! 开头的注释）留着
    sourcefile: file
  })
  return r.code
}

function copyFile(rel) {
  var from = path.join(ROOT, rel)
  var to = path.join(OUT, rel)
  fs.mkdirSync(path.dirname(to), { recursive: true })
  stat.files++
  if (/\.(js|css)$/.test(rel)) {
    var src = fs.readFileSync(from, 'utf8')
    var out = minify(src, rel)
    fs.writeFileSync(to, out)
    stat.min++
    stat.before += Buffer.byteLength(src)
    stat.after += Buffer.byteLength(out)
  } else {
    fs.copyFileSync(from, to)
  }
}

function walk(rel) {
  fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true }).forEach(function (d) {
    if (d.name === '.DS_Store') return
    var r = rel + '/' + d.name
    if (d.isDirectory()) walk(r)
    else copyFile(r)
  })
}

fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT)
try {
  fs.readdirSync(ROOT).filter(function (f) { return /\.html$/.test(f) }).forEach(copyFile)
  ROOT_FILES.filter(function (f) { return fs.existsSync(path.join(ROOT, f)) }).forEach(copyFile)
  DIRS.forEach(walk)
} catch (e) {
  console.error('✗ 精简失败：' + (e.message || e))
  process.exit(1)
}
console.log('✓ dist/：' + stat.files + ' 个文件，精简 ' + stat.min + ' 个 js/css，' +
  Math.round(stat.before / 1024) + 'KB → ' + Math.round(stat.after / 1024) + 'KB（未压缩）')
