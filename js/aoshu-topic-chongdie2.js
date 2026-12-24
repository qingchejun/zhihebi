/**
 * 知识点「重叠问题：都没有的和只有一样的」（二年级下 24，对照学而思秘籍 4 级第 14 讲例 2、5、6，练 1～3、6、9、12、16～18；拆题笔记 docs/l2/二下-24-重叠问题都没有的和只有一样的.md）。
 * method 四招，接一年级上「重叠问题」：画两个圈，分成四块（wu 都没有的、zhi 只有一样的、ling 求另一样）；接起来的长度倒着求每根（jie）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkChongdie2。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('chongdie2', v, o) }
  function E(a) { return a.join(' + ') + ' = ' + a.reduce(function (x, y) { return x + y }, 0) }
  /* 两个圈：左边只有、都有、右边只有，外面 */
  function venn(a, m, b, out, n1, n2) {
    function t(x, y, v, z) { return '<text x="' + x + '" y="' + y + '" font-size="' + (z || 12) + '" text-anchor="middle">' + v + '</text>' }
    return U.svgBox(166, 84, 'fig-e2', 1.35, '<rect x="1" y="1" width="164" height="82" fill="#fff" stroke="#000" stroke-width="1"/><circle cx="62" cy="46" r="31" fill="none" stroke="#000" stroke-width="1.4"/><circle cx="96" cy="46" r="31" fill="none" stroke="#000" stroke-width="1.4"/>' + t(47, 50, a) + t(79, 50, m) + t(111, 50, b) + (out == null ? '' : t(147, 76, out)) + t(34, 12, n1, 10) + t(124, 12, n2, 10))
  }
  var SC = [
    { t: '同学去春游', a: '带了水壶', b: '带了水果', A: '水壶', B: '水果', no: '两样都没带', both: '两样都带了', u: '人' },
    { t: '同学报兴趣班', a: '报了画画', b: '报了跳绳', A: '画画', B: '跳绳', no: '两样都没报', both: '两样都报了', u: '人' },
    { t: '同学做两道思考题', a: '做对第一题', b: '做对第二题', A: '第一题', B: '第二题', no: '两题都没做对', both: '两题都做对', u: '人' },
    { t: '同学参加运动会', a: '参加跑步', b: '参加跳远', A: '跑步', B: '跳远', no: '两样都没参加', both: '两样都参加', u: '人' }
  ]
  function pickN(d) { var k = d === 'L1' ? [2, 9] : d === 'L2' ? [4, 15] : [6, 25]; return { a: R(k[0], k[1]), b: R(k[0], k[1]), m: R(d === 'L1' ? 2 : 3, d === 'L1' ? 6 : 12), o: R(1, d === 'L1' ? 6 : 12) } }
  function genWu(s) {
    var d = s.difficulty, z = pickN(d), c = U.pick(SC), A = z.a + z.m, B = z.b + z.m, U1 = z.a + z.b + z.m, N = U1 + z.o, f = U.pick(d === 'L1' ? ['wu'] : d === 'L2' ? ['wu', 'zong'] : ['dou', 'dou', 'zong', 'wu'])
    var pic = venn(z.a, z.m, z.b, z.o, c.A, c.B)
    if (N > 80) return null
    if (f === 'wu') return mk('wu', { theme: f, stem: '一个班有 ' + N + ' 个' + c.t + '，' + c.a + '的有 ' + A + ' 人，' + c.b + '的有 ' + B + ' 人，' + c.both + '的有 ' + z.m + ' 人。' + c.no + '的有几人？', ans: z.o, unit: '人', label: '有', suffix: '人。', sol: [['第 1 步', '至少有一样的：' + A + ' + ' + B + ' − ' + z.m + ' = ' + U1 + '（人），' + z.m + ' 人数了两次，减掉一次。'], ['第 2 步', '圈外面的：' + N + ' − ' + U1 + ' = ' + z.o + '（人）。'], ['小心陷阱', '圈外面的人别忘了，全班不一定都在圈里。']], dia: pic, key: f + ':' + [N, A, B, z.m] })
    if (f === 'zong') return mk('wu', { theme: f, stem: '一个班的' + c.t + '，' + c.a + '的有 ' + A + ' 人，' + c.b + '的有 ' + B + ' 人，' + c.both + '的有 ' + z.m + ' 人，' + c.no + '的有 ' + z.o + ' 人。全班有几人？', ans: N, unit: '人', label: '全班有', suffix: '人。', sol: [['第 1 步', '圈里面的：' + A + ' + ' + B + ' − ' + z.m + ' = ' + U1 + '（人）。'], ['第 2 步', '加上圈外面的：' + U1 + ' + ' + z.o + ' = ' + N + '（人）。']], dia: pic, key: f + ':' + [N, A, B, z.m] })
    return mk('wu', { theme: f, stem: '一个班有 ' + N + ' 个' + c.t + '，' + c.a + '的有 ' + A + ' 人，' + c.b + '的有 ' + B + ' 人，' + c.no + '的有 ' + z.o + ' 人。' + c.both + '的有几人？', ans: z.m, unit: '人', label: '有', suffix: '人。', sol: [['第 1 步', '先去掉圈外面的：' + N + ' − ' + z.o + ' = ' + U1 + '（人），这些人至少有一样。'], ['第 2 步', '两样加起来 ' + A + ' + ' + B + ' = ' + (A + B) + '，比 ' + U1 + ' 多，多的就是数了两次的：' + (A + B) + ' − ' + U1 + ' = ' + z.m + '（人）。']], dia: pic, key: f + ':' + [N, A, B, z.o] })
  }

  function genZhi(s) {
    var d = s.difficulty, z = pickN(d), c = U.pick(SC), A = z.a + z.m, B = z.b + z.m, f = U.pick(d === 'L1' ? ['yi', 'yi', 'liang'] : d === 'L2' ? ['yi', 'liang', 'zongy'] : ['liang', 'zongy', 'dou']), T = z.a + z.b + z.m, pic = venn(z.a, z.m, z.b, null, c.A, c.B)
    var zhi = { 带了水壶: '只带了水壶', 带了水果: '只带了水果', 报了画画: '只报了画画', 报了跳绳: '只报了跳绳', 做对第一题: '只做对第一题', 做对第二题: '只做对第二题', 参加跑步: '只参加跑步', 参加跳远: '只参加跳远' }, one = c.A === '第一题' ? '只做对一题' : '只有一样'
    if (f === 'yi') { var w = U.rand() < 0.5; return mk('zhi', { theme: f, stem: c.t.replace('同学', '同学们') + '，' + c.a + '的有 ' + A + ' 人，' + c.b + '的有 ' + B + ' 人，' + c.both + '的有 ' + z.m + ' 人。' + zhi[w ? c.a : c.b] + '的有几人？', ans: w ? z.a : z.b, unit: '人', label: '有', suffix: '人。', sol: [['想一想', '「' + (w ? c.a : c.b) + '」的 ' + (w ? A : B) + ' 人里，也有两样都有的。'], ['列算式', (w ? A : B) + ' − ' + z.m + ' = ' + (w ? z.a : z.b) + '（人）。'], ['小心陷阱', '「只」有这一样，要把两样都有的去掉。']], dia: pic, key: f + ':' + [A, B, z.m, w] }) }
    if (f === 'liang') return mk('zhi', { theme: f, stem: c.t.replace('同学', '同学们') + '，' + c.a + '的有 ' + A + ' 人，' + c.b + '的有 ' + B + ' 人，' + c.both + '的有 ' + z.m + ' 人。' + one + '的一共有几人？', ans: z.a + z.b, unit: '人', label: '一共有', suffix: '人。', sol: [['第 1 步', zhi[c.a] + '：' + A + ' − ' + z.m + ' = ' + z.a + '（人）。'], ['第 2 步', zhi[c.b] + '：' + B + ' − ' + z.m + ' = ' + z.b + '（人）。'], ['第 3 步', E([z.a, z.b]) + '（人）。'], ['小心陷阱', '两边都要减去 ' + z.m + '，一共减两次。']], dia: pic, key: f + ':' + [A, B, z.m] })
    if (f === 'zongy') return mk('zhi', { theme: f, stem: c.t.replace('同学', '同学们') + (c.A === '第一题' ? '，每人至少做对一题。' : '，每人至少有一样。') + zhi[c.a] + '的有 ' + z.a + ' 人，' + zhi[c.b] + '的有 ' + z.b + ' 人，' + c.both + '的有 ' + z.m + ' 人。一共有几人？', ans: T, unit: '人', label: '一共有', suffix: '人。', sol: [['看圈', '这次说的是「只」，三块分得清清楚楚，没有数重复的。'], ['列算式', E([z.a, z.m, z.b]) + '（人）。'], ['小心陷阱', '没有重复，就不用再减 ' + z.m + '。']], dia: pic, key: f + ':' + [z.a, z.b, z.m] })
    return mk('zhi', { theme: f, stem: c.t.replace('同学', '同学们') + '，一共 ' + T + ' 人，每人至少' + (c.A === '第一题' ? '做对一题。' : '有一样。') + zhi[c.a] + '的有 ' + z.a + ' 人，' + zhi[c.b] + '的有 ' + z.b + ' 人。' + c.a + '的一共有几人？', ans: A, unit: '人', label: '一共有', suffix: '人。', sol: [['第 1 步', '去掉两边「只」有一样的，剩下就是' + c.both + '的：' + T + ' − ' + z.a + ' − ' + z.b + ' = ' + z.m + '（人）。'], ['第 2 步', c.a + '的有两块：' + E([z.a, z.m]) + '（人）。']], dia: pic, key: f + ':' + [z.a, z.b, T] })
  }

  function genLing(s) {
    var d = s.difficulty, z = pickN(d), c = U.pick(SC), A = z.a + z.m, B = z.b + z.m, T = z.a + z.b + z.m, o = d === 'L3' || d === 'L2' && U.rand() < 0.4 ? z.o : 0, N = T + o
    if (N > 80) return null
    return mk('ling', { theme: o ? 'wai' : 'nei', stem: '一个班有 ' + N + ' 个' + c.t + '，' + (o ? c.no + '的有 ' + o + ' 人，' : (c.A === '第一题' ? '每人至少做对一题，' : '每人至少有一样，')) + c.a + '的有 ' + A + ' 人，' + c.both + '的有 ' + z.m + ' 人。' + c.b + '的有几人？', ans: B, unit: '人', label: '有', suffix: '人。', sol: (o ? [['先去掉圈外的', N + ' − ' + o + ' = ' + T + '（人）。']] : []).concat([['求只有一样的', T + ' 人里去掉' + c.a + '的 ' + A + ' 人，剩下的只有另一样：' + T + ' − ' + A + ' = ' + z.b + '（人）。'], ['加上都有的', c.both + '的也算：' + E([z.b, z.m]) + '（人）。'], ['验一验', A + ' + ' + B + ' − ' + z.m + ' = ' + T + ' ✓'], ['小心陷阱', '只算出 ' + z.b + ' 就停下，漏掉了两样都有的 ' + z.m + ' 人。']]), dia: venn(z.a, z.m, z.b, o || null, c.A, c.B), key: [N, A, z.m, o].join() })
  }

  function strips(k, lab) { var w = k > 3 ? 44 : 58, ov = 13, s = '', i, x; for (i = 0; i < k; i++) { x = 2 + i * (w - ov); s += '<rect class="tiao" x="' + x + '" y="' + (4 + i % 2 * 5) + '" width="' + w + '" height="13" fill="none" stroke="#000" stroke-width="1.3"/>'; if (i) s += '<rect x="' + x + '" y="9" width="' + ov + '" height="8" fill="#bbb"/>' } var W = 2 + k * w - (k - 1) * ov; return U.svgBox(W + 2, 40, 'fig-e1', 1.35, s + '<path d="M2 27H' + W + 'M2 24v6M' + W + ' 24v6" stroke="#000" stroke-width="1"/><text x="' + W / 2 + '" y="38" font-size="10" text-anchor="middle">' + lab + '</text>') }
  function genJie(s) {
    var d = s.difficulty, k = d === 'L1' ? 2 : R(2, d === 'L2' ? 4 : 6), c = R(2, d === 'L1' ? 6 : 9), L = c + R(4, d === 'L1' ? 15 : 30), T = k * L - (k - 1) * c, f = U.pick(d === 'L1' ? ['mei'] : d === 'L2' ? ['mei', 'mei', 'chu'] : ['mei', 'chu', 'chu', 'zong']), t = U.pick([['张', '纸条', '粘', '粘好的地方'], ['根', '木条', '钉', '钉在一起的地方'], ['根', '布条', '缝', '缝在一起的地方']]), u = t[0]
    if (T > 200 || k > 2 && L <= 2 * c) return null
    var n1 = ['数重叠', k + ' ' + u + '接起来，重叠 ' + k + ' − 1 = ' + (k - 1) + '（处）' + (k > 2 ? '，每处 ' + c + ' 厘米，一共 ' + c + ' × ' + (k - 1) + ' = ' + c * (k - 1) + '（厘米）' : '') + '。']
    if (f === 'mei') return mk('jie', { theme: f, stem: '把 ' + k + ' ' + u + '一样长的' + t[1] + t[2] + '成一长条，' + t[3] + (k > 2 ? '每处' : '') + '重叠 ' + c + ' 厘米，' + t[2] + '好以后全长 ' + T + ' 厘米。每' + u + t[1] + '长几厘米？', fig: strips(k, T + ' 厘米'), ans: L, unit: '厘米', label: '每' + u + '长', suffix: '厘米。', sol: [n1, ['还原', '把重叠藏起来的加回去，就是 ' + k + ' ' + u + '的总长：' + T + ' + ' + c * (k - 1) + ' = ' + k * L + '（厘米）。'], ['平分', k * L + ' ÷ ' + k + ' = ' + L + '（厘米）。'], ['小心陷阱', '是加上重叠的，不是减去。']], key: f + ':' + [k, c, L] + t[1] })
    if (f === 'chu') return mk('jie', { theme: f, stem: '把 ' + k + ' ' + u + '都是 ' + L + ' 厘米长的' + t[1] + t[2] + '成一长条，全长 ' + T + ' 厘米。' + t[3] + (k > 2 ? '，每处一样长，每处' : '') + '重叠几厘米？', fig: strips(k, T + ' 厘米'), ans: c, unit: '厘米', label: (k > 2 ? '每处' : '') + '重叠', suffix: '厘米。', sol: [['第 1 步', '不重叠的话有 ' + L + ' × ' + k + ' = ' + k * L + '（厘米）。'], ['第 2 步', '少了 ' + k * L + ' − ' + T + ' = ' + c * (k - 1) + '（厘米），都是重叠藏起来的。'], ['第 3 步', k + ' ' + u + '有 ' + (k - 1) + ' 处重叠' + (k > 2 ? '：' + c * (k - 1) + ' ÷ ' + (k - 1) + ' = ' + c + '（厘米）' : '，就是 ' + c + ' 厘米') + '。']], key: f + ':' + [k, c, L] + t[1] })
    /* 两根不一样长，倒求其中一根 */
    var a = c + R(5, 30), b = c + R(5, 30)
    return mk('jie', { theme: f, stem: '一' + u + '长 ' + a + ' 厘米的' + t[1] + '和另一' + u + t[1] + t[2] + '成一长条，' + t[3] + '重叠 ' + c + ' 厘米，全长 ' + (a + b - c) + ' 厘米。另一' + u + '长几厘米？', fig: strips(2, (a + b - c) + ' 厘米'), ans: b, unit: '厘米', label: '另一' + u + '长', suffix: '厘米。', sol: [['还原', '加回重叠的，两' + u + '一共 ' + (a + b - c) + ' + ' + c + ' = ' + (a + b) + '（厘米）。'], ['减一减', a + b + ' − ' + a + ' = ' + b + '（厘米）。']], key: f + ':' + [a, b, c] + t[1] })
  }

  var TOPIC = {
    id: 'chongdie2',
    no: '24',
    stage: 'L2B',
    name: '重叠问题：都没有的和只有一样的',
    lesson: {
      v2: true,
      type: 'method',
      title: '重叠问题（二） · 方法讲解',
      goal: '会画两个圈，分清只有一样的、两样都有的、都没有的；会倒着求每根有多长。',
      think: { q: '全班 40 人，喜欢语文的有 30 人，喜欢数学的有 25 人。两样都喜欢的至少有几人？', a: '至少 15 人。30 + 25 = 55，比 40 多 15，这 15 人一定数了两次。要是有人两样都不喜欢，两样都喜欢的还会更多。' },
      sections: [
        { kind: 'hook', paras: ['「重叠问题」学过：两样都有的人数了两次，要减去一次。', '全班 20 人，带水壶的 12 人，带水果的 9 人，两样都带的 4 人。有没有人什么都没带？画两个圈来看，圈外面也有人！'], figHTML: venn(8, 4, 5, '？', '水壶', '水果') },
        { kind: 'move', name: '圈外面，是都没有的', tip: '先算圈里有几人，全班减去它。', steps: ['两样加起来，减去都有的，是圈里的人。', '全班 − 圈里的 = 都没有的。', '倒着问，就先把圈外面的去掉或加上。'], pitfall: '全班人数不一定等于圈里的人数。', variants: ['wu'] },
        { kind: 'move', name: '「只」有一样，减去都有的', tip: '带水壶的 12 人里，有 4 人也带了水果。', steps: ['只有这一样 = 有这一样的 − 两样都有的。', '只有一样的一共：两边各减一次，再加起来。', '题目说的已经是「只」，就不重复，直接加。'], pitfall: '看清楚有没有「只」字。', figHTML: venn('12−4', 4, '9−4', null, '水壶', '水果'), variants: ['zhi'] },
        { kind: 'move', name: '求另一样，别忘都有的', tip: '另一个圈里有两块：只有它的，和都有的。', steps: ['圈里的人 − 第一样的人 = 只有第二样的。', '再加上两样都有的，就是第二样。'], pitfall: '减完还要加上都有的。', variants: ['ling'] },
        { kind: 'move', name: '接起来的，先加回重叠', tip: '重叠的地方藏起来了，加回去才是原来的总长。', steps: ['数一数有几处重叠：根数 − 1。', '全长 + 重叠的 = 所有根加起来的长。', '一样长的，再平均分。'], pitfall: '正着算是减重叠，倒着求每根是加重叠。', figHTML: strips(2, '全长'), variants: ['jie'] },
        { kind: 'pick', rows: [['问两样都没有的，或者知道都没有的', '圈外面，是都没有的', ['wu']], ['说「只」有一样', '「只」有一样，减去都有的', ['zhi']], ['知道一样，求另一样', '求另一样，别忘都有的', ['ling']], ['粘起来、钉起来，求每根', '接起来的，先加回重叠', ['jie']]] },
        { kind: 'chant', chant: '两个圆圈分四块，都有中间都没外；只有一样减中间，接长倒求加回来。' }
      ]
    },
    variants: [
      { id: 'wu', setting: 'vCd2Wu', label: '两样都没有的', idea: '先算圈里一共有几人，用全班减去圈里的，就是圈外面都没有的。', gen: U.retry(genWu) },
      { id: 'zhi', setting: 'vCd2Zhi', label: '只有一样的', idea: '有这一样的人里去掉两样都有的，剩下的才是只有这一样的。', gen: U.retry(genZhi) },
      { id: 'ling', setting: 'vCd2Ling', label: '求另一样', idea: '一共的减去第一样，是只有第二样的，再加上两样都有的。', gen: U.retry(genLing) },
      { id: 'jie', setting: 'vCd2Jie', label: '接起来倒求每根', idea: '把重叠藏起来的长度加回全长，就是几根的总长，再平均分。', gen: U.retry(genJie) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '重叠问题（二）练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.chongdie2 = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
