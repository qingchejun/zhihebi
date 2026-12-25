/* 拼音 第 14 课 长得像的字母（分清楚）：b d p q 先看肚子、再看竖；m n 几座桥；f t 弯在哪；u ü 两点。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, INK = Y.H.INK, RED = Y.H.RED, GREEN = Y.H.GREEN, lbl = Y.H.lbl, ST = Y.ST, out = []
  var L = ['b', 'd', 'p', 'q']
  out.push(Y.opening(L, '这些字母，样子真像，怎么分？', '这些字母，样子真像，怎么分呢？', '拼音 · 分清楚'))

  /* 四个字母摆成两行两列：左右看肚子，上下看竖 */
  var AT = { b: [820, 365], d: [1420, 365], p: [820, 672], q: [1420, 672] }, BEL = { b: 1, d: 0, p: 1, q: 0 }, ORG = '#f0a92e'
  var part = function (c, i, col, at, o) {
    return Y.S(AT[c][0], AT[c][1], 513, 567, '<g transform="scale(1.35)">' + Y.box(c, '<path class="ap" d="' + Y.STROKES[c][i] + '" fill="none" stroke="' + col + '" stroke-width="37" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>') + '</g>', at, Object.assign({ scale: 0.52, draw: true, dur: 0.6 }, o || {}))
  }
  var four = L.map(function (c, i) { return Y.glyph(c, AT[c][0], AT[c][1], [0, 0.2 + i * 0.12], { scale: 0.52, ink: INK }) })
  out.push({ tag: 'b d p q | 先看肚子，再看竖', beats: [
    P('第一步，看圆肚子在竖的哪一边', '第一步，看圆肚子，在竖的，哪一边。'),
    P('肚子在右边：b，p', '肚子在右边的，是，{b}和，{p}'),
    P('肚子在左边：d，q', '肚子在左边的，是，{d}和，{q}'),
    P('第二步，看竖往上，还是往下', '第二步，看这一竖，往上，还是往下。'),
    P('往上：b，d', '竖往上的，是，{b}和，{d}'),
    P('往下：p，q', '竖往下的，是，{p}和，{q}', { pause: 0.5 })],
    els: four.concat([
      part('b', 1, ORG, [1, '右边'], { glow: [1, '[b]'] }), part('p', 1, ORG, [1, '右边'], { glow: [1, '[p]'] }), part('d', 0, ORG, [2, '左边'], { glow: [2, '[d]'] }), part('q', 0, ORG, [2, '左边'], { glow: [2, '[q]'] }),
      part('b', 0, GREEN, [4, '往上'], { glow: [4, '[b]'] }), part('d', 1, GREEN, [4, '往上'], { glow: [4, '[d]'] }), part('p', 0, GREEN, [5, '往下'], { glow: [5, '[p]'] }), part('q', 1, GREEN, [5, '往下'], { glow: [5, '[q]'] }),
      lbl(820, 160, '肚子在右', '#c47f12', [1, '右边'], { size: 54 }), lbl(1420, 160, '肚子在左', '#c47f12', [2, '左边'], { size: 54 }),
      lbl(430, 375, '竖往上', GREEN, [4, '往上'], { size: 54 }), lbl(430, 660, '竖往下', GREEN, [5, '往下'], { size: 54 })]) })
  out.push(Y.pairs('b d p q | 跟我读', [['ba4', 'da4', '爸', '大'], ['pi1', 'qi1', '批', '七'], ['bao3', 'pao3', '宝', '跑'], ['di4', 'bi4', '弟', '币']], '一对一对，跟我读。'))
  out.push(Y.quiz([P('肚子在左边，竖往上，是哪一个？', '肚子在左边，竖往上，是哪一个？{_3}', { rate: '-8%' }), P('是 d', '是，{d}{_0.3}{d}', { pause: 0.4 })], ['b', 'd', 'q'], 1, [1, '[d]']))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{p}{_0.5}{p}{_3}', { rate: '-8%' }), P('肚子在右边，竖往下，是 p', '肚子在右边，竖往下，是，{p}', { pause: 0.4 })], ['q', 'b', 'p'], 2, [1, '[p]']))

  var pc = function (c) { return '<g transform="translate(-10,-10)">' + Y.box(c, Y.PICS[c]) + '</g>' }
  out.push(Y.how2('m 和 n | 几座桥', [
    { c: 'm', html: pc('m'), t: '两座桥', col: GREEN, b: 1, hit: '两座', k: 'mi3', han: '米' },
    { c: 'n', html: pc('n'), t: '一座桥', col: GREEN, b: 2, hit: '一座', k: 'ni3', han: '你' }],
    { beats: [P('m 和 n，数一数，有几座桥', '这两个，数一数，有几座桥。'), P('m 有两座桥', '{m}它有，两座桥。'), P('n 只有一座桥', '{n}它只有，一座桥。')], go: '跟我读：', gos: '跟我读。' }))
  out.push(Y.quiz([P('大马的马，是哪一个？', '大马的，马，是哪一个？{_3}', { rate: '-8%' }), P('两座桥，是 m：mǎ', '两座桥，是，{m}{ma3}', { pause: 0.4 })], ['nǎ', 'mǎ'], 1, [1, '[mǎ]'], 180))

  out.push(Y.how2('f 和 t | 弯在哪', [
    { c: 'f', html: pc('f'), t: '弯在头上', col: GREEN, b: 1, hit: '头上', k: 'fa1', han: '发' },
    { c: 't', html: pc('t'), t: '弯在脚下', col: GREEN, b: 2, hit: '脚下', k: 'ta1', han: '他' }],
    { beats: [P('f 和 t，看一看，弯在哪里', '这两个，看一看，弯，在哪里。'), P('f 像路灯，弯在头上', '{f}像路灯，弯，在头上。'), P('t 的弯钩，在脚下', '{t}它的弯钩，在脚下。')], go: '跟我读：', gos: '跟我读。' }))
  out.push(Y.quiz([P('弯在脚下的，是哪一个？', '弯，在脚下的，是哪一个？{_3}', { rate: '-8%' }), P('是 t', '是，{t}{_0.3}{t}', { pause: 0.4 })], ['t', 'f'], 0, [1, '[t]']))

  out.push(Y.how2('u 和 ü | 有没有两点', [
    { c: 'u', key: 'u1', html: pc('u'), t: '没有点', col: INK, b: 1, hit: '没有', k: 'lu4', han: '路' },
    { c: 'ü', key: 'ü1', html: pc('ü'), t: '头上有两点', col: GREEN, b: 2, hit: '两点', k: 'lü4', han: '绿' }],
    { beats: [P('u 和 ü，看头上有没有两点', '这两个，看头上，有没有点。'), P('u，头上没有点', '{u1}它的头上，没有点。'), P('ü，头上有两点', '{ü1}它的头上，有两点。')], go: '跟我读：', gos: '跟我读。' }))
  var LEAF = '<path d="M40 250 Q100 220 124 190" fill="none" stroke="' + INK + '" stroke-width="22" stroke-linecap="round"/><path d="M40 250 Q100 220 124 190" fill="none" stroke="#5a9e5a" stroke-width="11" stroke-linecap="round"/><path d="M112 200 Q70 80 190 40 Q280 14 360 24 Q368 116 310 180 Q240 250 112 200Z" fill="#7cbf7a"' + ST + '/><path d="M122 192 Q230 130 334 48M180 160 Q190 112 176 78M232 126 Q244 86 238 56M196 152 Q246 166 288 160M250 112 Q290 122 326 112" fill="none" stroke="#3f7f4a" stroke-width="7" stroke-linecap="round"/>'
  var q = Y.quiz([P('绿叶的绿，是哪一个？', '绿叶的，绿，是哪一个？{_3}', { rate: '-8%' }), P('头上有两点，是 lǜ', '头上有两点，是，{lü4}', { pause: 0.4 })], ['lù', 'lǜ'], 1, [1, '[lǜ]'], 180)
  q.els.forEach(function (e) { if (e.t !== 'think') e.x += 220 })
  q.els.push(Y.S(400, 450, 400, 280, LEAF, [0, 0.1], { scale: 1.1 }))
  out.push(q)

  out.push(Y.ending(L, '先看肚子，再看竖', '先看肚子，再看竖。'))
  out.cover = Y.cover(L, '拼音 · 分清楚 · 讲解视频', '先看肚子 · 再看竖')
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
