/* 拼音 第 11 课 ie üe er：嘴形滑过去、舌尖卷起来；ye yue 直接读；ei 和 ie 谁在前。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, INK = Y.H.INK, RED = Y.H.RED, lbl = Y.H.lbl, ST = Y.ST, S = Y.S, out = []
  var L = ['ie', 'üe', 'er']
  out.push(Y.opening(L, '今天，我们认识三个音', '今天，我们来认识，三个音。', '拼音 · 认字母'))
  /* ie、üe 里的 e 不读「鹅」，嘴形那句不单念 e */
  out.push(Y.slide('ie', { p: '看，蜡烛借给怪兽', ps: '看，蜡烛，借给小怪兽。', hit: '借给', l: '先像在笑，再半开', m: '嘴先像在笑，再半开', ms: '嘴巴，先像在笑。{i1}再，半开。', a2: [2, '半开'], r: '蜡烛借给怪兽' }))
  out.push(Y.slide('üe', { p: '看，冒泡杯子约怪兽', ps: '看，冒泡的杯子，约小怪兽。', hit: '约', l: '先撮小圆孔，再半开', m: '嘴先撮成小圆孔，再半开', ms: '嘴巴，先撮成小圆孔。{ü1}再，半开。', a2: [2, '半开'], r: '冒泡杯子约怪兽' }))
  out.push(Y.slide('er', { k: 'er2', b2: 'r', p: '看，怪兽耳边冒出小芽', ps: '看，小怪兽的耳边，冒出小芽。', hit: '冒出', l: '先半开，舌尖往上卷', m: '嘴巴半开，舌尖马上往上卷', ms: '嘴巴，半开。{e1}舌尖，马上往上卷。', a2: [2, '卷'], mid: '舌尖卷起来：er', mids: '舌尖，卷起来。', w2: '再写，{r}', w2k: '[r]', r: '怪兽耳边长小芽' }))

  out.push(Y.turn('x', 'ie3', 'xie3', '自己拼一拼。'))
  var t = Y.turn('x', 'üe2', 'xue2', '再来一个。')
  t.beats[1] = P('ü 见了 x，两点摘掉：xué', '{ü1}见了，{x}两点摘掉。{xue2}{_0.35}{xue2}{_0.5}', { pause: 0.3 })
  out.push(t)

  /* 直接读 */
  var LEAF = '<path d="M60 340 Q120 300 150 262" fill="none" stroke="' + INK + '" stroke-width="22" stroke-linecap="round"/><path d="M60 340 Q120 300 150 262" fill="none" stroke="#8a5a2b" stroke-width="10" stroke-linecap="round"/><path d="M140 272 Q96 120 236 62 Q340 26 420 40 Q430 150 366 236 Q290 326 140 272Z" fill="#7cbf7a"' + ST + '/><path d="M148 264 Q270 190 392 70 M214 222 Q220 160 206 116 M276 178 Q286 126 280 84 M232 212 Q290 226 334 222 M296 160 Q344 170 384 160" fill="none" stroke="#3f7f4a" stroke-width="7" stroke-linecap="round"/>'
  var MOON = '<circle cx="240" cy="190" r="150" fill="#ffe08a"' + ST + '/><circle cx="190" cy="140" r="26" fill="#f2c95a"/><circle cx="290" cy="220" r="34" fill="#f2c95a"/><circle cx="200" cy="260" r="18" fill="#f2c95a"/><path d="M20 312 Q24 270 66 274 Q84 236 124 256 Q160 250 162 288 Q186 292 182 316 Z" fill="#fff"' + ST + '/><path d="M420 40l8 18 20 2-15 13 5 20-18-11-17 11 5-20-15-13 20-2z" fill="#ffe27a" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>'
  /* 两个字母先分开，再扣进一个框里：不拆开。s 音节，k 读音，w 画旁边的话 */
  function whole(s, k, w, html, b0, b1) {
    var T = Y.tag(k), parts = [s[0], s.slice(1)], xs = [330, 790]
    return { tag: '直接读 | ' + s, beats: [b0, b1, P('跟我读：' + Y.toned(k), '跟我读。{' + k + '}{_1.6}{' + k + '}{_1.6}', { pause: 0.3 })],
      els: parts.map(function (p, i) { return Y.card(xs[i], 460, 300, 340, p, 220, INK, [0, 0.2], { track: [[[0, '不拆开', -0.1], i ? -80 : 80, 0, 0.45]], out: [0, '不拆开', 0.4], outDur: 0.08 }) }).concat([
        Y.burst(560, 460, [0, '不拆开', 0.4]),
        Y.card(560, 460, 640, 340, s, 240, INK, [0, '不拆开', 0.4], { glow: [0, T], out: [1, T], outDur: 0.08 }),
        Y.card(560, 460, 640, 340, Y.toned(k), 240, RED, [1, T], { anim: 'fade', glow: [1, T], glow2: [2, T] }),
        S(1390, 430, 480, 400, html, [1, 0.1]), lbl(1390, 690, w, INK, [1, 0.1], { size: 56 }), Y.you(2, 560, 780, 1, 1.6), Y.you(2, 560, 780, 2, 1.6)]) }
  }
  out.push(whole('ye', 'ye4', '一片叶子', LEAF, P('它不拆开，看到就直接读：ye', '它们是一家人，不拆开，看到，就直接读。{ye4}'), P('一片叶子，yè', '一片叶子，{ye4}')))
  out.push(whole('yue', 'yue4', '圆圆的月', MOON, P('它也不拆开，直接读：yue', '它也不拆开，直接读。{yue4}'), P('圆圆的月，yuè', '圆圆的月，{yue4}')))

  out.push(Y.hats('声调标在哪', [
    P('小帽子，戴在谁头上？', '声调这顶小帽子，戴在谁头上？'),
    P('没有 a，就找 o 和 e：xiě', '没有，{a1}就找，{o1}和，{e1}{xie3}'),
    P('这里也有 e，戴在 e 头上：yuè', '这里也有，{e1}还是戴在它头上。{yue4}', { pause: 0.7 })],
    [{ s: 'xie3', t: '没有 a，找 o、e', b: 1 }, { s: 'yue4', t: '有 e，戴 e', b: 2 }]))
  out.push(Y.hatTurn('jie3', '有 e，戴在 e 头上：jiě', '有，{e1}就戴在它头上。{jie3}'))

  out.push(Y.two('ei', 'ie', { at: ['半开', '像在笑'],
    b0: P('这两个，字母一样，前后不一样', '这两个，字母一样，前后不一样。'),
    b1: P('e 在前面，嘴从半开开始', '这个，嘴巴，从半开开始。{ei1}{_0.4}{ei1}'),
    b2: P('i 在前面，嘴从像在笑开始', '这个，嘴巴，从像在笑开始。{ie1}{_0.4}{ie1}'),
    b3: P('谁在前面，嘴就从谁开始', '谁在前面，嘴，就从谁开始。') }))

  out.push(Y.lipQuiz(['ie', 'üe', 'ei'], 1, '先撮小圆孔，再半开，是 üe', '先撮成小圆孔，再半开，是，{üe1}'))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{er2}{_0.5}{er2}{_3}', { rate: '-8%' }), P('舌尖卷起来了，是 er', '舌尖，卷起来了，是，{er2}', { pause: 0.4 })], ['ei', 'ie', 'er'], 2, [1, '[ér]']))
  var EAR = '<path d="M150 232 Q104 70 236 40 Q372 24 366 168 Q360 232 312 262 Q290 280 288 312 Q276 380 212 372 Q160 360 164 300 Q160 262 150 232Z" fill="#f6c9a0"' + ST + '/><path d="M196 180 Q176 94 248 86 Q320 84 314 164 Q308 206 270 226 Q240 246 246 286 Q240 326 208 322" fill="none"' + ST + '/><path d="M232 176 Q232 128 262 132 Q284 142 270 176 Q250 194 232 214" fill="none"' + ST + '/><path d="M60 130 Q36 190 60 250 M96 156 Q80 190 96 226" fill="none" stroke="#3f7fc4" stroke-width="9" stroke-linecap="round"/>'
  out.push(Y.word(['er3', 'duo0'], '耳朵', EAR, '{w:耳朵}'))

  out.push(Y.ending(L, '三个音，再读一遍', '三个音，再读一遍。'))
  out.cover = Y.cover(L, '拼音 · 认字母 · 讲解视频', '嘴巴滑过去 · 舌尖卷起来')
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
