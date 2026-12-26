/* 拼音 第 26 课 标调和 ü 的写法：声调标在哪（hats）、i 戴帽子先摘点、ü 什么时候摘两点（drop、uOrV）、i u ü 打头请 y w。四条规矩各一章，讲完马上试。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, S = Y.S, H = Y.H, INK = H.INK, RED = H.RED, GREEN = H.GREEN, BLUE = Y.INIC, lbl = H.lbl, ST = Y.ST, SLOW = { rate: '-8%' }, END = { pause: 0.4 }, out = []
  var A = '声调标在哪', B = '先摘点，再戴帽子', C = '两点摘不摘', D = '请 y 和 w 帮忙'
  function col(s, c) { return '<tspan fill="' + c + '">' + s + '</tspan>' }
  var CARON = 'M16 24L50 60L84 24'
  function hat(x, y, z, at, o) { return S(x, y, 100, 80, '<path d="' + CARON + '" fill="none" stroke="#fffaf0" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/><path d="' + CARON + '" fill="none" stroke="' + (o && o.ink || RED) + '" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>', at, Object.assign({ scale: z, pileOk: true }, o || {})) }
  var LEAF = '<path d="M30 236 Q100 206 128 176" fill="none" stroke="' + INK + '" stroke-width="18" stroke-linecap="round"/><path d="M30 236 Q100 206 128 176" fill="none" stroke="#8a5a2b" stroke-width="8" stroke-linecap="round"/><path d="M118 184 Q90 70 210 34 Q290 14 366 30 Q372 130 306 188 Q230 244 118 184Z" fill="#6fbf6a"' + ST + '/><path d="M126 180 Q230 130 340 52 M196 144 Q204 100 196 66 M250 110 Q262 76 258 46 M210 136 Q262 152 304 144 M268 96 Q306 106 344 96" fill="none" stroke="#3f7f4a" stroke-width="6" stroke-linecap="round"/>'

  out.push({ tag: null, beats: [P('小朋友，你好！', '小朋友，你好！', H.UP), P('写拼音，有四条小规矩', '写拼音，有四条，小规矩。')],
    els: [{ t: 'txt', x: 960, y: 150, s: '拼音 · 写得对', size: 44, color: H.GREY, font: 'kai', at: 0, anim: 'fade' }].concat(['hǎo', 'nǐ', 'qù', 'wǔ'].map(function (k, i) { return Y.card(330 + i * 420, 480, 370, 320, k, 175, INK, [0, 0.2 + i * 0.15], { glow: [1, '四条', i * 0.3] }) })) })

  /* 一 声调标在哪 */
  out.push(Y.hats(A, [
    P('第一条：小帽子，戴在谁头上？', '第一条，小帽子，戴在谁头上？'),
    P('有 a，就戴在 a 头上', '有，{a1}就戴在它头上。{hao3}'),
    P('没有 a，就找 o 和 e', '没有，{a1}就找，{o1}和，{e1}{bei1}'),
    P('i 和 u 在一起，戴在后面那个头上', '{i1}和，{u1}在一起，就戴在，后面那个头上。{liu4}', { pause: 0.8 })],
    [{ s: 'hao3', t: '有 a，戴 a', b: 1 }, { s: 'bei1', t: '没有 a，找 o、e', b: 2 }, { s: 'liu4', t: 'i、u 在一起，戴后面', b: 3 }]))
  out.push(Y.hatTurn('gou3', '没有 a，有 o，戴在 o 头上：gǒu', '有，{o1}就戴在它头上。{gou3}'))
  out.push(Y.quiz([P('水杯的水，哪一个写对了？', '水杯的，水，哪一个，写对了？{_3}', SLOW), P('u 和 i 在一起，戴在后面：shuǐ', '{u1}和，{i1}在一起，戴在后面。{shui3}', END)], ['shǔi', 'shuǐ'], 1, [1, '后面'], 150))

  /* 二 i 戴帽子，先摘点 */
  ;(function () {
    var z = 280, f = z / 393.8, X = 960, y = 440, ix = X + (227.9 - 336.5 / 2 + 54.3) * f, vy = y + z * 0.25 - 262 * f, dy = y + z * 0.25 - 259 * f, off = [1, '摘掉'], hit = [2, '[nǐ]', -0.05]
    out.push({ tag: B, beats: [P('第二条：i 的头上，有一个点', '第二条，看，{i1}头上，有一个点。'), P('戴帽子之前，先把点摘掉', '戴帽子之前，先把点，摘掉。'), P('再戴上小帽子：nǐ', '再戴上，小帽子。{nn}{_0.3}{nn}'.replace(/nn/g, 'ni3'), END)],
      els: [Y.card(X, y, 620, 400, col('n', BLUE) + col('i', RED), z, INK, [0, 0.1], { out: off, outDur: 0.05 }), Y.card(X, y, 620, 400, col('n', BLUE) + col('ı', RED), z, INK, off, { anim: 'none', sfx: false, out: hit, outDur: 0.05 }), Y.card(X, y, 620, 400, col('n', BLUE) + col('ǐ', RED), z, INK, hit, { anim: 'none', glow: [2, '[nǐ]'], glow2: [2, '[nǐ]#2'] }),
        S(ix, dy, 90, 90, '<circle cx="45" cy="45" r="38" fill="none" stroke="' + GREEN + '" stroke-width="8"/>', [0, '一个点'], { sfx: false, out: off, outDur: 0.1, pileOk: true }), S(ix, dy, 40, 40, '<circle cx="20" cy="20" r="' + 25 * f + '" fill="' + RED + '"/>', off, { anim: 'none', sfx: false, pileOk: true, track: [[[1, '摘掉', 0.05], 40, -60, 0.25], [[1, '摘掉', 0.3], 430, 250, 0.5]], out: [2, 0.6] }),
        hat(ix, vy, z / 210, [2, 0.1], { track: [[[2, 0], 0, -170, 0.01], [[2, '[nǐ]', -0.45], 0, 0, 0.4]], out: [2, '[nǐ]'], outDur: 0.08, sfx: false })] })
    /* 左边那个：点没摘就戴帽子 */
    var s = 170, g = s / 393.8, x0 = 725, q = Y.quiz([P('铅笔的笔，哪一个写对了？', '铅笔的，笔，哪一个，写对了？{_3}', SLOW), P('先摘点，再戴帽子：bǐ', '先把点摘掉，再戴帽子。{bi3}', END)], ['bi', 'bǐ'], 1, [1, '摘掉'], s)
    q.els.push(hat(x0 + (222.1 - 330.7 / 2 + 54.3) * g, 460 + s * 0.25 - 330 * g, 0.62, [0, 0.2], { dim: [1, '摘掉'], sfx: false, ink: INK }))
    out.push(q)
  })()

  /* 三 ü 的两点 */
  ;(function () {
    var sc = Y.drop(['j', 'q', 'x', 'y'], ['ju2', 'qu4', 'yu2'], { s1: ['第三条：ü 的头上，有两点', '第三条，看，{ü1}头上，有两点。'], s2: ['见了 j、q、x、y，就摘掉两点', '见了，{j}{q}{x}{y}就摘掉，这两点。'], s3: ['样子像 u，还是读 ü', '样子像，{u1}还是读，{ü1}'] })
    sc.tag = C + ' | j q x y'; out.push(sc)
    out.push(Y.uOrV('lu4', 'lü4', [['见了 n 和 l，两点要留着', '可是，见了，{n}和，{l}两点，要留着。'], ['没有两点，读 lù，大路的路', '没有两点，读，{u4}{lu4}大路的路。'], ['有两点，读 lǜ，绿叶的绿', '有两点，读，{ü4}{lü4}绿叶的绿。']], null, '留着'))
    out[out.length - 1].tag = C + ' | n l'
  })()
  function pic(q, html) { q.els.forEach(function (e) { if (e.t !== 'think') e.x += 190 }); q.els.push(S(430, 460, 400, 280, html, [0, 0.1], { scale: 1.15 })); return q }
  out.push(pic(Y.quiz([P('绿叶的绿，哪一个写对了？', '绿叶的，绿，哪一个，写对了？{_3}', SLOW), P('前面是 l，两点留着：lǜ', '前面是，{l}两点，要留着。{lü4}', END)], ['lù', 'lǜ'], 1, [1, '留着'], 180), LEAF))
  out.push(Y.quiz([P('去上学的去，哪一个写对了？', '去上学的，去，哪一个，写对了？{_3}', SLOW), P('前面是 q，摘掉两点：qù', '前面是，{q}摘掉两点。{qu4}', END)], ['qù', 'qǜ'], 0, [1, '摘掉'], 180))

  /* 四 自己当一个音，请 y w */
  ;(function () {
    var X = [390, 960, 1530], L = [['ī', 'y', 'ī', 'i1', 'yi1'], ['ū', 'w', 'ū', 'u1', 'wu1'], ['ǖ', 'y', 'ū', 'ü1', 'yu1']], e = []
    L.forEach(function (q, i) {
      var b = i + 1
      e.push(Y.card(X[i], 300, 300, 250, q[0], 170, RED, [0, 0.2 + i * 0.15], { glow: [b, Y.tag(q[3])] }), S(X[i], 482, 70, 70, '<path d="M35 6V60M12 38L35 62L58 38" fill="none" stroke="' + INK + '" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>', [b, '请'], { sfx: false }), Y.card(X[i], 665, 420, 260, col(q[1], BLUE) + col(q[2], RED), 180, INK, [b, '请', 0.2], { glow: [b, i === 0 ? '[yī]' : i === 1 ? '[wū]' : '[yū]'] }))
    })
    out.push({ tag: D + ' | 自己一个音', beats: [P('第四条：前面没有别的字母，怎么写？', '第四条，前面，没有别的字母，怎么写？'), P('i，请 y 站在前面：yī', '{i1}请，{y}站在前面。{yi1}'), P('u，请 w 站在前面：wū', '{u1}请，{w}站在前面。{wu1}'), P('ü，请 y，两点摘掉：yū', '{ü1}也请，{y}两点摘掉。{yu1}', END)], els: e })
  })()
  /* 后面还跟着别的音：把 i 换成 y，u 换成 w */
  ;(function () {
    var e = [], L = [['i', 'á', 'y', 'ya2', '[yá]'], ['u', 'ài', 'w', 'wai4', '[wài]']]
    L.forEach(function (q, i) {
      var x = i ? 1400 : 520, b = i, at = i ? [1, 0] : [0, 0.2], k = [b, '换成', 0.15]
      e.push(Y.card(x, 300, 520, 260, col(q[0], GREEN) + col(q[1], RED), 180, INK, at), S(x, 482, 70, 70, '<path d="M35 6V60M12 38L35 62L58 38" fill="none" stroke="' + INK + '" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>', k, { sfx: false }), Y.card(x, 665, 520, 260, col(q[2], BLUE) + col(q[1], RED), 180, INK, k, { glow: [b, q[4]], glow2: [b, q[4] + '#2'] }))
    })
    out.push({ tag: D + ' | 后面还有音', beats: [P('后面还有别的音，把 i 换成 y：yá', '后面，还有别的音，就把，{i1}换成，{y}{ya2}{_0.3}{ya2}'), P('把 u 换成 w：wài', '把，{u1}换成，{w}{wai4}{_0.3}{wai4}', END)], els: e })
  })()
  /* 例外：in、ing 的 i 不换，前面加 y */
  ;(function () {
    var e = [], L = [['īn', 'yin1'], ['īng', 'ying1']]
    L.forEach(function (q, i) {
      var x = i ? 1400 : 520, b = i + 1, k = [0, '加上', 0.15 + i * 0.2]
      e.push(Y.card(x, 300, 520, 260, q[0], 180, RED, [0, 0.2 + i * 0.15], { glow: [0, i ? '[īng]' : '[īn]'] }), S(x, 482, 70, 70, '<path d="M35 6V60M12 38L35 62L58 38" fill="none" stroke="' + INK + '" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>', k, { sfx: false }), Y.card(x, 665, 520, 260, col('y', BLUE) + col(q[0], RED), 180, INK, k, { glow: [b, Y.tag(q[1])] }))
    })
    out.push({ tag: D + ' | 这两个不换', beats: [P('in 和 ing 不用换，前面加上 y', '{in1}和，{ing1}不一样，不用换，前面，加上，{y}'), P('yīn，声音的音', '{yin1}声音的音。'), P('yīng，老鹰的鹰', '{ying1}老鹰的鹰。', END)], els: e })
  })()
  out.push(Y.quiz([P('小雨的雨，哪一个写对了？', '小雨的，雨，哪一个，写对了？{_3}', SLOW), P('请 y 帮忙，两点摘掉：yǔ', '请，{y}帮忙，两点，摘掉。{yu3}', END)], ['ǚ', 'yǔ', 'wǔ'], 1, [1, '摘掉'], 180))

  var R = [['hǎo', '有 a，戴 a', 'hao3'], ['nǐ', 'i 先摘点', 'ni3'], ['qù', 'ü 见 j q x y，摘两点', 'qu4'], ['yá', '前面请 y、w', 'ya2']]
  out.push({ tag: '今天学会了', beats: [P('四条规矩，都记住了吗？', '四条规矩，都记住了吗？{hao3}{_0.6}{ni3}{_0.6}{qu4}{_0.6}{ya2}', { pause: 0.4 }), P('快去练习纸上试试吧！', '快去练习纸上，试试吧！', H.UP)],
    els: [].concat.apply([], R.map(function (q, i) { var x = i % 2 ? 1390 : 530, y = i < 2 ? 262 : 555; return [Y.card(x, y, 400, 190, q[0], 125, INK, [0, 0.2 + i * 0.1], { glow: [0, Y.tag(q[2])] }), lbl(x, y + 138, Y.pkIn(q[1]), GREEN, [0, 0.3 + i * 0.1], { size: 48, sfx: false })] })).concat([{ t: 'tape', x: 960, y: 830, s: '快去练习纸上试试吧！', size: 50, at: [1, 0.1] }]) })
  out.cover = { tag: null, els: [{ t: 'txt', x: 960, y: 115, s: '拼音 · 写得对 · 讲解视频', size: 44, color: H.GREY, font: 'kai', at: 0 }, { t: 'txt', x: 960, y: 885, s: '小帽子戴在哪，两点摘不摘', size: 72, color: RED, font: 'kl', at: 0 }]
    .concat([col('h', BLUE) + col('ǎ', RED) + 'o', col('n', BLUE) + col('ǐ', RED), col('q', BLUE) + col('ù', RED), col('l', BLUE) + col('ǜ', RED)].map(function (s, i) { return Y.card(i % 2 ? 1310 : 610, i < 2 ? 330 : 640, 620, 270, s, 175, INK, 0) })) }
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
