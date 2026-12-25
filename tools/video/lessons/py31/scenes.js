/* 拼音 第 31 课 拼音打字：不打声调 → ü 打 v → 挑对字。讲方法，样子照第 20 课（lessons/py20）；键盘 kb()、按键 press()、打字框 screen() 是这一课自己的画 */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, S = Y.S, H = Y.H, INK = H.INK, RED = H.RED, GREEN = H.GREEN, GREY = H.GREY, lbl = H.lbl, ST = Y.ST, SLOW = { rate: '-8%' }, END = { pause: 0.4 }, out = []
  var A = '不打声调', B = '两点打 v', C = '挑对字'
  function r(s) { return '<tspan fill="' + RED + '">' + s + '</tspan>' }
  function g(s) { return '<tspan fill="' + GREEN + '">' + s + '</tspan>' }
  function card(x, y, w, h, s, size, at, o) { return Y.card(x, y, w, h, s, size, (o && o.col) || INK, at, o) }
  function tx(x, y, s, size, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-family="' + (o.f || 'PK') + '" font-size="' + size + '" text-anchor="' + (o.a || 'middle') + '" fill="' + (o.c || INK) + '"' + (o.w ? ' font-weight="' + o.w + '"' : '') + '>' + s + '</text>' }
  /* 键盘：1100×330，键 92×82 */
  var KR = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], KX = [30, 82, 186]
  function keyAt(c) { for (var j = 0; j < 3; j++) { var i = KR[j].indexOf(c); if (i >= 0) return [KX[j] + i * 104 + 52, 26 + j * 98 + 41] } }
  function face(c, on, w) { return '<rect x="4" y="4" width="' + (w - 8) + '" height="74" rx="16" fill="' + (on ? GREEN : '#fffdf6') + '" stroke="' + INK + '" stroke-width="5"/>' + tx(w / 2, 56, c, 54, { c: on ? '#fff' : INK }) }
  function kb(y, at, o) {
    var s = '<rect x="4" y="4" width="1092" height="322" rx="30" fill="#d9cdb8"' + ST + '/>'
    KR.forEach(function (R) { R.split('').forEach(function (c) { var p = keyAt(c); s += '<g transform="translate(' + (p[0] - 48) + ',' + (p[1] - 41) + ')">' + face(c, false, 96) + '</g>' }) })
    return S(960, y, 1100, 330, s, at, Object.assign({ anim: 'fade' }, o || {}))
  }
  function press(c, y, at, o) { var p = keyAt(c); return S(960 - 550 + p[0], y - 165 + p[1], 96, 82, face(c, true, 96), at, Object.assign({ pileOk: true, out: Y.on(at, 0.55), outDur: 0.25, scale: 1.12 }, o || {})) }
  /* 打字框：上面是打进去的字母，下面一排候选字。L 字母，ats 每个字母什么时候打；cands 候选，cAt 什么时候出；pick 挑哪个 */
  function screen(x, y, w, L, ats, cands, cAt, o) {
    o = o || {}
    var e = [S(x, y, w, 250, '<rect x="4" y="4" width="' + (w - 8) + '" height="242" rx="26" fill="#fffdf6"' + ST + '/><path d="M20 130H' + (w - 20) + '" stroke="#d8c9ae" stroke-width="4"/>', o.at || [0, 0.2], Object.assign({ anim: 'fade' }, o.end || {}))]
    L.split('').forEach(function (c, i) { e.push(S(x - w / 2 + 70 + i * 66, y - 62, 76, 120, tx(38, 86, c, 92, { c: o.mark && o.mark.indexOf(i) >= 0 ? GREEN : INK }), ats[i], Object.assign({ pileOk: true, sfx: false }, o.end || {}))) })
    var n = 0
    ;(cands || []).forEach(function (c, i) {
      var cw = c.length * 84 + 76, cx = x - w / 2 + 30 + n + cw / 2; n += cw + 8
      if (i === o.pick) e.push(S(cx, y + 64, cw, 104, '<rect x="5" y="5" width="' + (cw - 10) + '" height="94" rx="20" fill="#d9f0dd" stroke="' + GREEN + '" stroke-width="9"/>', o.pAt, Object.assign({ pileOk: true, sfx: 'ding' }, o.end || {})))
      e.push(S(cx, y + 64, cw, 104, tx(30, 68, i + 1, 38, { f: 'Num', c: GREY }) + tx(cw / 2 + 20, 80, c, 82, { f: 'Kai' }), Y.on(cAt, i * 0.08), Object.assign({ pileOk: true, sfx: false, anim: 'fade' }, o.end || {})))
    })
    return e
  }
  function seq(b, a, n, d, dt) { var L = []; for (var i = 0; i < n; i++) L.push(typeof a === 'string' ? [b, a, (dt || 0) + i * d] : [b, a + i * d]); return L }
  function keysOf(s, ats, y, o) { return s.split('').map(function (c, i) { return press(c, y, ats[i], o) }) }
  var KY = 665

  /* 开场 */
  out.push({ tag: null, beats: [P('小朋友，你好！', '小朋友，你好！', H.UP), P('会拼音，就能打字，怎么打？', '会拼音，就能打字了。怎么打呢？')],
    els: [{ t: 'txt', x: 960, y: 150, s: '拼音 · 用得上', size: 44, color: GREY, font: 'kai', at: 0, anim: 'fade' }, kb(560, [0, 0.2])].concat(keysOf('pinyin', seq(1, 0.2, 6, 0.32), 560), [lbl(960, 290, '你好', INK, [1, 1.6], { size: 150, font: 'kai' })]) })

  /* 不打声调 */
  out.push({ tag: A + ' | 打「花」', beats: [P('想打小花的花，先想拼音：huā', '想打小花的花，先想，它的拼音。{hua1}'), P('按 h，按 u，按 a', '按{h}按{u1}按{a1}'), P('头上的声调，不用打', '头上的声调，不用打。'), P('看到花，点一下', '看到花，点一下。', END)],
    els: (function () {
      var K = [[1, '[h]'], [1, '[ū]'], [1, '[ā]']]
      return [card(420, 330, 480, 250, 'huā', 180, [0, '[huā]', -0.1], { glow: [0, '[huā]'], out: [2, '声调'], outDur: 0.06 }), card(420, 330, 480, 250, 'hu' + r('ā'), 180, [2, '声调'], { sfx: false }), S(533, 262, 150, 90, '<path class="ap" d="M14 14L136 76M136 14L14 76" fill="none" stroke="' + RED + '" stroke-width="13" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>', [2, '不用打'], { draw: true, dur: 0.35, pileOk: true }),
        kb(KY, [0, 0.2])].concat(keysOf('hua', K, KY), screen(1240, 330, 960, 'hua', K, ['画', '花', '话', '化'], [1, '[ā]', 0.5], { pick: 1, pAt: [3, '点一下'] }))
    })() })
  function typeTurn(tagn, w, py, keys, cands, pick, q, qs, a, as, o) {
    o = o || {}
    var d = o.d || 0.32, K = seq(1, o.from || 0.15, keys.length, d), done = Y.on(K[keys.length - 1], 0.5)
    return { tag: tagn, beats: [P(q, qs, SLOW), P(a, as, { pause: 0.9 })],
      els: [card(o.cx || 420, 330, o.cw || 480, 250, py, o.size || 170, [0, 0.2], { low: o.low, glow: o.g0 }), lbl(212, KY + 10, w, INK, [0, 0.3], { size: 74, font: 'kai' }), kb(KY + 15, [0, 0.2])].concat(keysOf(keys, K, KY + 15, o.hold ? { out: undefined } : {}), screen(1240, 330, 960, keys, K, cands, done, { pick: pick, pAt: Y.on(done, 0.45), mark: o.mark, at: [1, 0] }), [Object.assign(Y.think(0, 3, 330), { x: 1240, at: [0, '☆'] })]) }
  }
  out.push(typeTurn(A + ' | 轮到你', '大山的山', 'shān', 'shan', ['山', '闪', '三', '善'].slice(0, 2).concat(['善']), 0, '山，要按哪几个键？', '大山的，{shan1}要按哪几个键？{_3}', 's h a n，四个键', '四个键，声调不用打。', { g0: [0, '[shān]'] }))

  /* ü 打 v */
  out.push({ tag: B + ' | 键盘上没有', beats: [P('绿色的绿，读 lǜ', '绿色的绿，读，{lü4}'), P('找一找，键盘上有 ü 吗？', '找一找，键盘上，有{ü1}吗？{_2}'), P('没有！用 v 来代替它', '没有！用，V，来代替它。', END)],
    els: [card(560, 330, 480, 250, 'lǜ', 170, [0, 0.2], { glow: [0, '[lǜ]'], out: [1, '[ǖ]'], outDur: 0.06, col: INK }), card(560, 330, 480, 250, 'l' + r('ǜ'), 170, [1, '[ǖ]'], { sfx: false }), kb(KY, [0, 0.3]),
      Y.S(960, 330, 150, 90, '<path d="M8 45H132M96 10L136 45L96 80" fill="none" stroke="' + INK + '" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>', [2, 'V', -0.1], { sfx: false }), card(1360, 330, 480, 250, 'l' + g('v'), 180, [2, 'V'], { glow: [2, 'V'], sfx: 'ding' }), press('v', KY, [2, 'V'], { out: undefined })] })
  out.push({ tag: B + ' | 打错会怎样', beats: [P('打 lv，出来的是绿', '打，这两个键，出来的，是绿。'), P('打 lu，出来的就是路了', '要是打成，{lu4}出来的，就是，马路的路了。', END)],
    els: [card(540, 330, 480, 260, 'l' + g('v'), 200, [0, 0.2]), lbl(540, 640, '绿', INK, [0, '绿'], { size: 200, font: 'kai' }), card(1380, 330, 480, 260, 'l' + r('u'), 200, [1, '[lù]', -0.1], { glow: [1, '[lù]'] }), lbl(1380, 640, '路', INK, [1, '马路'], { size: 200, font: 'kai' })].concat([540, 1380].map(function (x, i) { return S(x, 510, 70, 80, '<path d="M35 6V66M10 42L35 70L60 42" fill="none" stroke="' + INK + '" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>', [i, i ? '马路' : '绿', -0.3], { sfx: false }) })) })
  out.push(typeTurn(B + ' | 轮到你', '女儿的女', 'nǚ', 'nv', ['女'], 0, '女，要按哪几个键？', '女儿的，{nü3}要按哪几个键？{_3}', 'n v，两个键', '头上有两点，就打，V。', { mark: [1], g0: [0, '[nǚ]'], from: 0.4, d: 0.75 }))
  out.push({ tag: B + ' | j q x y', beats: [P('学、鱼，写的是 u', '再看，{xue2}和{yu2}写出来，没有两点。'), P('写的是 u，就打 u', '写的是{u1}那就，还打{u1}', END)],
    els: [card(540, 330, 560, 260, 'xué', 190, [0, 0.2], { glow: [0, '[xué]'], out: [0, '没有两点'], outDur: 0.06 }), card(540, 330, 560, 260, 'x' + g('u') + 'é', 190, [0, '没有两点'], { sfx: false }), card(1380, 330, 560, 260, 'yú', 190, [0, 0.35], { glow: [0, '[yú]'], out: [0, '没有两点'], outDur: 0.06 }), card(1380, 330, 560, 260, 'y' + g('ú'), 190, [0, '没有两点'], { sfx: false }),
      card(540, 680, 460, 220, 'x' + g('u') + 'e', 160, [1, '还打']), card(1380, 680, 460, 220, 'y' + g('u'), 160, [1, '还打', 0.2])].concat([540, 1380].map(function (x) { return S(x, 512, 70, 80, '<path d="M35 6V66M10 42L35 70L60 42" fill="none" stroke="' + INK + '" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>', [1, '还打', -0.2], { sfx: false }) })) })

  /* 挑对字 */
  function sent(a, b, at, y, o) { return [S(960, y, 1000, 170, '<rect x="4" y="4" width="992" height="162" rx="26" fill="#fffdf6"' + ST + '/>' + tx(500, 118, a + '<tspan fill="' + GREY + '">＿</tspan>' + b, 100, { f: 'Kai' }), [0, 0.2], { out: at, outDur: 0.06 }), S(960, y, 1000, 170, '<rect x="4" y="4" width="992" height="162" rx="26" fill="#fffdf6"' + ST + '/>' + tx(500, 118, a + '<tspan fill="' + GREEN + '">' + o + '</tspan>' + b, 100, { f: 'Kai' }), at, { glow: at, sfx: 'ding' })] }
  out.push({ tag: C + ' | 放回句子里', beats: [P('打 yu，出来好几个字', '天上，下，什么了？打，{yu3}出来，好几个字。'), P('放回句子里，读一读', '别急，放回句子里，读一读。'), P('天上下鱼了？不对！', '天上下鱼了？不对！'), P('天上下雨了！对了，挑雨', '天上下雨了！对了，就挑它。', END)],
    els: sent('天上下', '了。', [3, '雨'], 280, '雨').concat(screen(960, 590, 900, 'yu', seq(0, '[yǔ]', 2, 0.3), ['鱼', '雨', '语'], [0, '好几个'], { at: [0, 0.4], pick: 1, pAt: [3, '雨'] }), [H.cross(692, 612, [2, '不对'], 60)]) })
  out.push({ tag: C + ' | 整个词一起打', beats: [P('有个好办法：整个词一起打', '还有个好办法。把整个词，一起打。'), P('下雨，连着打 xiayu', '{w:下雨}两个音，连着打。'), P('一下就出来，不容易错', '一下，就出来了，不容易错。', END)],
    els: [card(420, 330, 480, 250, 'xià yǔ', 128, [0, '整个词'], { glow: [1, '[下雨]'] }), lbl(212, KY + 10, '下雨', INK, [0, '整个词'], { size: 100, font: 'kai' }), kb(KY + 15, [0, 0.2])].concat(keysOf('xiayu', seq(1, '连着打', 5, 0.24), KY + 15), screen(1240, 330, 960, 'xiayu', seq(1, '连着打', 5, 0.24), ['下雨', '下', '夏'], [2, '出来'], { pick: 0, pAt: [2, '不容易'] })) })
  out.push({ tag: C + ' | 轮到你', beats: [P('打 xue，该挑哪个字？', '冬天下，什么了？打，{xue3}该挑，哪个字？{_3}', SLOW), P('冬天下雪了，挑雪', '冬天下雪了。挑下雪的雪。', END)],
    els: sent('冬天下', '了。', [1, '雪'], 280, '雪').concat(screen(960, 560, 900, 'xue', seq(0, '[xuě]', 3, 0.25), ['学', '雪', '血'].slice(0, 2), [0, '该挑'], { at: [0, 0.4], pick: 1, pAt: [1, '雪'] }), [Y.think(0, 3, 790)]) })

  /* 考考你 */
  function pick(L, right, at, size, w) { var gg = w + 60; return L.map(function (s, i) { return card(960 + (i - (L.length - 1) / 2) * gg, 560, w, 230, s, size, [0, 0.3 + i * 0.15], i === right ? { glow: at } : { dim: at }) }).concat([Y.ok(960 + (right - (L.length - 1) / 2) * gg, 560, w, 230, at), Y.think(0, 3, 790)]) }
  out.push({ tag: '考考你', beats: [P('绿草，哪一个打对了？', '{w:绿草}要打成，哪一个？{_3}', SLOW), P('ü 打 v，声调不用打', '头上有两点，就打，V。声调，不用打。', END)], els: [card(960, 280, 620, 220, 'lǜ cǎo', 140, [0, 0.1], { glow: [0, '[绿草]'] })].concat(pick(['lucao', 'lvcao', 'lǜcǎo'], 1, [1, 'V'], 130, 460)) })
  out.push({ tag: '考考你', beats: [P('小鱼，哪一个打对了？', '{w:小鱼}要打成，哪一个？{_3}', SLOW), P('写的是 u，就打 u', '写的是{u1}就打{u1}', END)], els: [card(960, 280, 620, 220, 'xiǎo yú', 140, [0, 0.1], { glow: [0, '[小鱼]'] })].concat(pick(['xiaoyv', 'xiaoyu'], 1, [1, '就打'], 130, 520)) })

  out.push({ tag: '今天学会了', beats: [P('声调不用打，ü 打 v，挑对字', '声调，不用打。头上有两点，就打，V。最后，看一看，挑对字。', END), P('快去练习纸上试试吧！', '快去练习纸上，试试吧！', H.UP)],
    els: [card(380, 400, 500, 300, 'hu' + r('ā'), 190, [0, 0.2], { glow: [0, '不用打'] }), card(960, 400, 500, 300, r('ü') + '<tspan dx="26" fill="' + INK + '" font-size="110">→</tspan><tspan dx="26" fill="' + GREEN + '">v</tspan>', 180, [0, '两点', -0.1], { glow: [0, 'V'] }), S(1540, 400, 500, 300, '<rect x="4" y="4" width="492" height="292" rx="30" fill="#fffdf6"' + ST + '/><rect x="256" y="70" width="170" height="160" rx="24" fill="#d9f0dd" stroke="' + GREEN + '" stroke-width="9"/>' + tx(150, 196, '鱼', 130, { f: 'Kai' }) + tx(341, 196, '雨', 130, { f: 'Kai' }), [0, '看一看'], { glow: [0, '挑对字'] })].concat([['声调不用打', 0.3], ['两点打 v', '两点'], ['挑对字', '看一看']].map(function (q, i) { return lbl(380 + i * 580, 640, i === 1 ? '两点打 <span style="font-family:PK">v</span>' : q[0], GREEN, [0, q[1]], { size: 66 }) }), [{ t: 'tape', x: 960, y: 830, s: '快去练习纸上试试吧！', size: 50, at: [1, 0.1] }]) })
  out.cover = { tag: null, els: [{ t: 'txt', x: 960, y: 115, s: '拼音 · 用得上 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 }, { t: 'txt', x: 960, y: 885, s: Y.pkIn('拼音打字，ü 要打哪个键？'), size: 76, color: RED, font: 'kl', at: 0 }, card(960, 300, 520, 250, 'l' + r('ǜ'), 180, 0), kb(620, 0, { scale: 1.1 })] }
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
