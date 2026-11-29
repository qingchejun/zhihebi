/**
 * 语文复习卷（2026-11-29 起：先做统编版一年级上册期中，考到第四单元；期末随后）。
 *
 * 站长定的三条：
 *   1. 只用统编课本（识字表、写字表、课文、语文园地），不用洪恩识字的字序，也不混任何孩子的错字集——卷子是给所有人的；
 *   2. 短文不超出教材、不自由发挥：用课本里的儿歌原文，或把课本里的故事缩短改写，不编新情节；
 *   3. 和数学一样每种卷两套：卷一基础（照真卷难度）、卷二提高（同样的知识要多想一步），满分 100。
 * 题型照真卷调研整理（docs/superpowers/specs/2026-11-29-qizhong-real-papers.md 语文节）。
 *
 * 拼音照课本标法（含一、不的变调，如「一车 yì chē」「不是 bú shì」）；课本原文的拼音从课本 PDF 的拼音层逐字解出来核对过
 * （tools/check-fuxi-yw.js 校验字数、拼音个数、分值）。
 *
 * 题目对象和数学卷一样：{ kind, stem, answer, opts?, fig? }，另有语文专用：
 *   stem 里的 {4} 是一个四线格空（写音节），{1} 是一个字的小括号空，{} 是长括号空，{_} 是一条长横线，【字】是加点字；
 *   kind 'tzg'：看拼音写字词，{ py: ['shàng','xià'] }，纸上是拼音 + 田字格；
 *   fig { type: 'lian', top: [...], bottom: [...] }：上下两排连一连；
 *   section.pre：大题标题下先放的东西（{ type: 'bank', words } 选词框 / { type: 'passage', title, paras } 注音短文）。
 *
 * 无 DOM 依赖，node 下由 tools/check-fuxi-yw.js 校验。要 js/pinyin-syllables.js（判断干扰读音是不是真有这个音节）。
 */
;(function (root) {
  'use strict'

  /* ---------- 随机源 ---------- */
  function makeRandom(seed) {
    var t = seed >>> 0
    return function () {
      t = (t + 0x6d2b79f5) >>> 0
      var r = Math.imul(t ^ (t >>> 15), t | 1)
      r ^= r + Math.imul(r ^ (r >>> 7), r | 61)
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296
    }
  }
  var rnd = Math.random
  function ri(a, b) { return Math.floor(rnd() * (b - a + 1)) + a }
  function pick(arr) { return arr[ri(0, arr.length - 1)] }
  function shuffle(a) {
    a = a.slice()
    for (var i = a.length - 1; i > 0; i--) {
      var j = ri(0, i)
      var t = a[i]; a[i] = a[j]; a[j] = t
    }
    return a
  }
  function take(arr, n) { return shuffle(arr).slice(0, n) }

  /* ---------- 课本范围 ---------- */

  var BOOK = {
    id: 'tb1a',
    name: '统编版一年级上册',
    units: ['', '第一单元 识字', '第二单元 汉语拼音（a o e～d t n l）', '第三单元 汉语拼音（g k h～y w）',
      '第四单元 汉语拼音（ai ei ui～ang eng ing ong）', '第五单元 阅读', '第六单元 识字', '第七单元 阅读', '第八单元 阅读'],
    midterm: 4,
    final: 8,
    /* 现在能出的：期中考到第四单元（真卷都是 1～4 单元）。期末做好后放开 */
    choices: { mid: [4], final: [] }
  }

  /* 识字表（书后识字表，按单元；拼音照课本） */
  var SHI = {
    1: '天tiān 地dì 人rén 你nǐ 我wǒ 他tā 一yī 二èr 三sān 四sì 五wǔ 上shàng 下xià 口kǒu 耳ěr 目mù 手shǒu 足zú 站zhàn 坐zuò ' +
       '日rì 月yuè 山shān 川chuān 水shuǐ 火huǒ 田tián 禾hé 六liù 七qī 八bā 九jiǔ 十shí',
    2: '爸bà 妈mā 大dà 马mǎ 路lù 土tǔ 本běn 学xué 校xiào 班bān 级jí 姓xìng 名míng 王wáng',
    3: '哥gē 弟dì 画huà 花huā 打dǎ 棋qí 积jī 木mù 字zì 词cí 句jù 子zǐ 桌zhuō 纸zhǐ 读dú 书shū 鱼yú 鸭yā 乌wū 鸦yā ' +
       '午wǔ 星xīng 期qī 语yǔ 文wén 数shù 写xiě 会huì',
    4: '白bái 菜cài 西xī 瓜guā 果guǒ 小xiǎo 桥qiáo 流liú 柳liǔ 开kāi 雪xuě 夜yè 色sè 美měi 蓝lán 云yún 草cǎo 原yuán ' +
       '冰bīng 自zì 行xíng 车chē 晚wǎn 昨zuó 今jīn 明míng 个gè 这zhè 去qù 年nián'
  }

  /* 写字表（书后写字表，按单元）：字 拼音 笔画名（笔画名与 js/shizi-xie-data.js 一致，check 脚本对过） */
  var XIE = {
    1: ['一yī 横', '二èr 横、横', '三sān 横、横、横', '上shàng 竖、横、横', '口kǒu 竖、横折、横', '耳ěr 横、竖、竖、横、横、横',
      '目mù 竖、横折、横、横、横', '手shǒu 撇、横、横、竖钩', '日rì 竖、横折、横、横', '火huǒ 点、撇、撇、捺',
      '田tián 竖、横折、横、竖、横', '禾hé 撇、横、竖、撇、捺', '六liù 点、横、撇、点', '七qī 横、竖弯钩', '八bā 撇、捺', '十shí 横、竖'],
    2: ['九jiǔ 撇、横折弯钩', '王wáng 横、横、竖、横'],
    3: ['午wǔ 撇、横、横、竖', '下xià 横、竖、点'],
    4: ['去qù 横、竖、横、撇折、点', '年nián 撇、横、横、竖、横、竖']
  }

  function parseList(s) {
    return s.split(' ').map(function (x) { return { ch: x[0], py: x.slice(1) } })
  }
  var SHI_U = {}
  Object.keys(SHI).forEach(function (u) { SHI_U[u] = parseList(SHI[u]) })
  var XIE_U = {}
  Object.keys(XIE).forEach(function (u) {
    XIE_U[u] = XIE[u].map(function (x) {
      var p = x.split(' ')
      return { ch: p[0][0], py: p[0].slice(1), strokes: p[1].split('、') }
    })
  })
  function upToList(map, u) {
    var out = []
    for (var i = 1; i <= u; i++) out = out.concat(map[i] || [])
    return out
  }

  /* ---------- 拼音工具 ---------- */

  var TONE = { a: 'āáǎà', o: 'ōóǒò', e: 'ēéěè', i: 'īíǐì', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' }
  /* 'shàng' → { b: 'shang', t: 4 } */
  function parsePy(py) {
    var b = ''
    var t = 0
    for (var i = 0; i < py.length; i++) {
      var c = py[i]
      var hit = ''
      Object.keys(TONE).forEach(function (v) {
        var k = TONE[v].indexOf(c)
        if (k >= 0) { hit = v; t = k + 1 }
      })
      b += hit || c
    }
    return { b: b, t: t }
  }
  /* 标调：有 a 标 a，没 a 找 o、e，i u 并列标在后一个 */
  function markPy(b, t) {
    if (!t) return b
    var i = b.indexOf('a')
    if (i < 0) i = b.indexOf('o')
    if (i < 0) i = b.indexOf('e')
    if (i < 0) {
      for (var k = b.length - 1; k >= 0; k--) if ('iuü'.indexOf(b[k]) >= 0) { i = k; break }
    }
    if (i < 0) return b
    return b.slice(0, i) + TONE[b[i]][t - 1] + b.slice(i + 1)
  }

  var INITIALS = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w']
  var WHOLE = ['zhi', 'chi', 'shi', 'ri', 'zi', 'ci', 'si', 'yi', 'wu', 'yu', 'ye', 'yue', 'yuan', 'yin', 'yun', 'ying']
  /* 各单元学到的声母、韵母、整体认读音节（第二单元拼音 1～4、第三单元拼音 5～9、第四单元拼音 10～14） */
  var PY_UNIT = {
    ini: { b: 2, p: 2, m: 2, f: 2, d: 2, t: 2, n: 2, l: 2, g: 3, k: 3, h: 3, j: 3, q: 3, x: 3, z: 3, c: 3, s: 3, zh: 3, ch: 3, sh: 3, r: 3, y: 3, w: 3 },
    fin: { a: 2, o: 2, e: 2, i: 2, u: 2, 'ü': 2, ai: 4, ei: 4, ui: 4, ao: 4, ou: 4, iu: 4, ie: 4, 'üe': 4, er: 4, an: 4, en: 4, in: 4, un: 4, 'ün': 4, ang: 4, eng: 4, ing: 4, ong: 4 },
    whole: { zhi: 3, chi: 3, shi: 3, ri: 3, zi: 3, ci: 3, si: 3, yi: 3, wu: 3, yu: 3, ye: 4, yue: 4, yuan: 4, yin: 4, yun: 4, ying: 4 }
  }
  var COMPOUND = ['ai', 'ei', 'ui', 'ao', 'ou', 'iu', 'ie', 'üe', 'er', 'an', 'en', 'in', 'un', 'ün', 'ang', 'eng', 'ing', 'ong']

  /* 拆音节：{ ini, med, fin, whole }；j q x y 后的 u 是 ü（写法去点） */
  function splitPy(b) {
    if (WHOLE.indexOf(b) >= 0) return { whole: true, ini: '', med: '', fin: b }
    var ini = ''
    for (var i = 0; i < INITIALS.length; i++) if (b.indexOf(INITIALS[i]) === 0) { ini = INITIALS[i]; break }
    var rest = b.slice(ini.length)
    if ('jqxy'.indexOf(ini) >= 0 && ini && rest[0] === 'u') rest = 'ü' + rest.slice(1)
    if (!ini && rest === 'er') return { ini: '', med: '', fin: 'er' }
    if (PY_UNIT.fin[rest]) return { ini: ini, med: '', fin: rest }
    var med = rest[0]
    var fin = rest.slice(1)
    if ('iuü'.indexOf(med) >= 0 && PY_UNIT.fin[fin]) return { ini: ini, med: med, fin: fin }
    return null
  }
  function pyUnit(b) {
    var s = splitPy(b)
    if (!s) return 99
    if (s.whole) return PY_UNIT.whole[b]
    var u = Math.max(PY_UNIT.ini[s.ini] || (s.ini ? 99 : 2), PY_UNIT.fin[s.fin])
    if (s.med) u = Math.max(u, 3, PY_UNIT.fin[s.med]) /* 三拼音节从第三单元 g k h 起学 */
    return u
  }
  function realSyllable(b) {
    var P = root.SumSum && root.SumSum.pinyinSyllables
    if (!P) return true
    return !!P.syllables[b.replace(/^([jqxy])ü/, '$1u')]
  }

  /* 真有的带调音节：常用字（GB2312 一级字）里出现过的「音节 + 声调」，干扰项只从这里挑，不造 xín、sí 这种没有的音。
     由 pypinyin 对一级字取全部读音生成（2026-11-29） */
  var REAL_TONES = {}
  ;('a1234 ai1234 an134 ang124 ao1234 ba1234 bai234 ban134 bang134 bao1234 bei134 ben134 beng1234 bi1234 bian134 ' +
    'biao13 bie1234 bin14 bing134 bo1234 bu1234 ca1 cai1234 can1234 cang12 cao1234 ce4 cen1 ceng24 cha1234 chai124 ' +
    'chan1234 chang1234 chao1234 che134 chen1234 cheng1234 chi1234 chong1234 chou1234 chu1234 chua1 chuai134 ' +
    'chuan1234 chuang1234 chui124 chun123 chuo14 ci1234 cong12 cou34 cu124 cuan124 cui134 cun1234 cuo134 da1234 ' +
    'dai134 dan134 dang134 dao134 de2 dei3 deng134 di1234 dian134 diao134 die123 ding134 diu1 dong134 dou134 du1234 ' +
    'duan134 dui14 dun14 duo1234 e1234 en1 er234 fa1234 fan1234 fang1234 fei1234 fen1234 feng1234 fo2 fou13 fu1234 ' +
    'ga123 gai134 gan134 gang134 gao134 ge1234 gei3 gen14 geng134 gong134 gou134 gu1234 gua134 guai134 guan134 ' +
    'guang134 gui134 gun34 guo1234 ha1234 hai1234 han1234 hang1234 hao234 he124 hei1 hen234 heng124 hong1234 hou234 ' +
    'hu1234 hua124 huai24 huan1234 huang1234 hui1234 hun124 huo1234 ji1234 jia1234 jian134 jiang134 jiao1234 jie1234 ' +
    'jin134 jing134 jiong13 jiu134 ju1234 juan134 jue124 jun14 ka13 kai134 kan134 kang1234 kao34 ke1234 kei1 ken3 ' +
    'keng1 kong134 kou134 ku134 kua134 kuai4 kuan13 kuang124 kui1234 kun134 kuo4 la1234 lai24 lan234 lang234 lao1234 ' +
    'le14 lei1234 leng1234 li1234 lia3 lian234 liang234 liao1234 lie34 lin1234 ling1234 liu1234 long1234 lou1234 ' +
    'lu234 luan234 lun124 luo1234 lü234 lüe34 ma1234 mai234 man234 mang23 mao1234 mei234 men124 meng1234 mi1234 ' +
    'mian234 miao234 mie4 min23 ming234 miu4 mo1234 mou23 mu234 na1234 nai234 nan24 nang12 nao234 ne24 nei34 nen4 ' +
    'neng2 ni1234 nian1234 niang24 niao34 nie14 nin2 ning234 niu23 nong24 nu234 nuan3 nuo24 nü34 nüe4 o24 ou134 ' +
    'pa124 pai1234 pan124 pang1234 pao1234 pei124 pen124 peng1234 pi1234 pian124 piao1234 pie13 pin1234 ping124 ' +
    'po1234 pou123 pu1234 qi1234 qia134 qian1234 qiang1234 qiao1234 qie1234 qin1234 qing1234 qiong12 qiu12 qu1234 ' +
    'quan1234 que124 qun123 ran23 rang1234 rao234 re234 ren234 reng124 ri4 rong123 rou24 ru234 ruan3 rui34 run4 ruo4 ' +
    'sa134 sai14 san134 sang134 sao134 se4 sen13 seng1 sha1234 shai134 shan134 shang134 shao1234 she1234 shei2 ' +
    'shen1234 sheng1234 shi1234 shou1234 shu1234 shua134 shuai134 shuan14 shuang13 shui234 shun34 shuo14 si134 ' +
    'song134 sou134 su124 suan14 sui1234 sun13 suo134 ta134 tai124 tan1234 tang1234 tao1234 te4 teng2 ti1234 ' +
    'tian1234 tiao1234 tie134 ting1234 tong1234 tou124 tu1234 tuan1234 tui1234 tun1234 tuo1234 wa1234 wai134 wan1234 ' +
    'wang1234 wei1234 wen1234 weng134 wo134 wu1234 xi1234 xia124 xian1234 xiang1234 xiao1234 xie1234 xin124 xing1234 ' +
    'xiong124 xiu134 xu1234 xuan1234 xue1234 xun124 ya1234 yan1234 yang1234 yao1234 ye1234 yi1234 yin1234 ying1234 ' +
    'yo1 yong1234 you1234 yu1234 yuan1234 yue124 yun1234 za123 zai134 zan234 zang14 zao1234 ze24 zei2 zen3 zeng14 ' +
    'zha1234 zhai1234 zhan134 zhang134 zhao1234 zhe1234 zhei4 zhen134 zheng134 zhi1234 zhong134 zhou1234 zhu1234 ' +
    'zhua13 zhuai134 zhuan134 zhuang14 zhui14 zhun13 zhuo12 zi134 zong134 zou134 zu123 zuan134 zui134 zun12 zuo1234 ').trim().split(' ').forEach(function (x) {
    var m = x.match(/^([a-zü]+)(\d+)$/)
    if (m) REAL_TONES[m[1]] = m[2]
  })
  function realTone(b, t) { return !!REAL_TONES[b] && REAL_TONES[b].indexOf(String(t)) >= 0 }
  /* 识字表里多音字的其他读音：这些也是对的，不能拿来当干扰项（「数」的 shǔ、「行」的 háng） */
  var POLY = {"地": ["de"], "他": ["tuó"], "一": ["yí", "yì"], "上": ["shǎng"], "耳": ["réng"], "足": ["jù"], "站": ["zhān"], "月": ["rù"], "火": ["huō"], "六": ["lù"], "七": ["qí"], "八": ["bá"], "九": ["jiū"], "大": ["dài", "tài"], "路": ["luò"], "土": ["dù", "chǎ", "tú"], "本": ["bēn"], "校": ["jiào", "jiǎo", "qiāo"], "姓": ["shēng"], "名": ["mìng"], "王": ["wàng", "yù"], "弟": ["tì", "tuí"], "打": ["dá"], "棋": ["jī"], "积": ["zhǐ"], "句": ["gōu", "gòu", "qú"], "子": ["zi"], "读": ["dòu"], "乌": ["wù"], "期": ["jī"], "语": ["yù"], "数": ["shǔ", "shuò"], "写": ["xiè"], "会": ["kuài"], "白": ["bó"], "果": ["luǒ", "guàn"], "色": ["shǎi"], "蓝": ["la"], "草": ["zào"], "冰": ["níng"], "行": ["háng", "héng", "xìng", "hàng"], "车": ["jū"], "明": ["mèng"], "个": ["gě", "gàn"], "这": ["zhèi"], "去": ["qū"], "年": ["nìng"]}

  /* 选读音的干扰项：平翘舌、n l、r l、f h、前后鼻音，没有就换声调；都得是真有的音、不能是这个字的另一个读音 */
  var INI_SWAP = { zh: 'z', z: 'zh', ch: 'c', c: 'ch', sh: 's', s: 'sh', n: 'l', l: 'n', r: 'l', f: 'h', h: 'f' }
  var FIN_SWAP = { in: 'ing', ing: 'in', en: 'eng', eng: 'en', an: 'ang', ang: 'an' }
  function distractor(py, upTo, ch) {
    var p = parsePy(py)
    var bad = (POLY[ch] || []).concat([py])
    var s = splitPy(p.b)
    var cands = []
    if (s && !s.whole) {
      if (INI_SWAP[s.ini]) cands.push(INI_SWAP[s.ini] + (s.med + s.fin))
      if (FIN_SWAP[s.fin]) cands.push(s.ini + s.med + FIN_SWAP[s.fin])
    } else if (s && s.whole && /^(zh|ch|sh|z|c|s)i$/.test(p.b)) {
      cands.push(INI_SWAP[p.b.slice(0, -1)] + 'i')
    }
    cands = cands.map(function (b) { return b.replace(/^([jqxy])ü/, '$1u') }).filter(function (b) {
      return realSyllable(b) && pyUnit(b) <= upTo && realTone(b, p.t)
    }).map(function (b) { return markPy(b, p.t) }).filter(function (d) { return bad.indexOf(d) < 0 })
    var toneC = [1, 2, 3, 4].filter(function (t) { return t !== p.t && realTone(p.b, t) })
      .map(function (t) { return markPy(p.b, t) }).filter(function (d) { return bad.indexOf(d) < 0 })
    if (cands.length && (!toneC.length || rnd() < 0.75)) return pick(cands)
    return toneC.length ? pick(toneC) : null
  }

  /* ---------- 课本里的材料 ---------- */

  /* 看拼音写词语：字都在写字表里（u 自动按最晚的那个字算） */
  var WORDS = ['上下 shàng xià', '下午 xià wǔ', '去年 qù nián', '十一 shí yī', '二十 èr shí', '三十 sān shí', '六十 liù shí',
    '七十 qī shí', '八十 bā shí', '九十 jiǔ shí', '十八 shí bā', '十九 shí jiǔ', '耳目 ěr mù', '七上八下 qī shàng bā xià']

  /* 加一笔变新字（课本里认过的字）；check 脚本核对笔画数正好多一 */
  var ADD1 = [['一', '二'], ['二', '三'], ['一', '十'], ['口', '日'], ['日', '目'], ['日', '田'], ['日', '白'], ['十', '土'],
    ['木', '禾'], ['木', '本'], ['人', '大'], ['大', '天'], ['三', '王'], ['土', '王'], ['目', '自'],
    ['一', '七'], ['人', '个'], ['二', '土']]

  /* 比一比再组词（语文园地一「读一读，比一比」的三对在前），给的组词只是答案页的示例 */
  var SIMILAR = [['人', '天', '大人', '天上'], ['口', '田', '人口', '田地'], ['日', '目', '日月', '耳目'], ['大', '天', '大小', '今天'],
    ['土', '王', '土地', '大王'], ['午', '年', '下午', '去年'], ['木', '禾', '积木', '禾苗'], ['八', '人', '八个', '大人']]

  /* 量词（语文园地三「一座山 一棵树 四只鸽子 七朵花」，还有课文里的「一只羊」「一座桥」） */
  var LIANG = { 座: ['一{1}山', '一{1}桥', '两{1}房'], 棵: ['一{1}树'], 只: ['四{1}鸽子', '一{1}羊', '一{1}船'], 朵: ['七{1}花', '一{1}白云'] }

  /* 时间词（语文园地四识字加油站） */
  var SHIJIAN = [['今天的前一天是{}，后一天是{}。', '昨天；明天'], ['今年的前一年是{}，后一年是{}。', '去年；明年'],
    ['这个月的前一个月是{}，后一个月是{}。', '上个月；下个月']]

  /* 成语填数字（语文园地三日积月累） */
  var CHENGYU = [['{1}模{1}样', '一；一'], ['{1}心{1}意', '一；一'], ['独{1}无{1}', '一；二'], ['{1}头{1}臂', '三；六'],
    ['{1}颜{1}色', '五；六'], ['{1}全{1}美', '十；十']]


  /* 连一连：词语搭配（拼音 6「打鼓 下棋 搭积木」、拼音 8「擦桌子 折纸 读书」、拼音 14「滑冰 骑自行车」） */
  var DAPEI = [['打', '鼓', 3], ['下', '棋', 3], ['搭', '积木', 3], ['擦', '桌子', 3], ['折', '纸', 3], ['读', '书', 3], ['滑', '冰', 4], ['骑', '自行车', 4]]

  /* 笔顺规则（语文园地一书写提示：先横后竖 十、田；先撇后捺 八、禾） */
  var BISHUN = [['十', '先写横，再写竖', true], ['十', '先写竖，再写横', false], ['八', '先写撇，再写捺', true],
    ['八', '先写捺，再写撇', false], ['禾', '最后一笔是捺', true], ['禾', '第一笔是横', false], ['田', '第一笔是竖', true], ['口', '一共有四画', false]]

  /* 背诵（课本要求背的课文、日积月累）。lines 是一句一句，每两句一道题 */
  var BEI = [
    { id: 'jmshht', u: 1, title: '金木水火土', lines: ['一二三四五', '金木水火土', '天地分上下', '日月照今古'] },
    { id: 'zrs', u: 1, title: '口耳目手足', lines: ['站如松', '坐如钟', '行如风', '卧如弓'] },
    { id: 'mi', u: 1, title: '语文园地一 · 猜一猜', lines: ['一片两片三四片', '五片六片七八片', '九片十片无数片', '飞入芦花都不见'] },
    { id: 'ye', u: 1, title: '咏鹅', author: ['唐', '骆宾王'], lines: ['鹅，鹅，鹅', '曲项向天歌', '白毛浮绿水', '红掌拨清波'] },
    { id: 'hua', u: 2, title: '画', lines: ['远看山有色', '近听水无声', '春去花还在', '人来鸟不惊'] },
    { id: 'mn', u: 4, title: '悯农（其二）', author: ['唐', '李绅'], lines: ['锄禾日当午', '汗滴禾下土', '谁知盘中餐', '粒粒皆辛苦'] }
  ]

  /* 短文：课本里的儿歌原文，或把课本里的故事缩短（不编新情节）。
     paras：每段 [字, 拼音]，拼音一个字一个、标点不占；qs.base / qs.up 是两套卷的问题，分值各凑 10 / 16 */
  var READ = [
    { id: 'tu', u: 2, title: '小白兔和小灰兔', from: '语文园地二「和大人一起读」，缩短改写',
      paras: [
        ['老山羊在地里收白菜，小白兔和小灰兔来帮忙。', 'lǎo shān yáng zài dì lǐ shōu bái cài xiǎo bái tù hé xiǎo huī tù lái bāng máng'],
        ['老山羊送给小灰兔一车白菜，送给小白兔一包菜籽。', 'lǎo shān yáng sòng gěi xiǎo huī tù yì chē bái cài sòng gěi xiǎo bái tù yì bāo cài zǐ'],
        ['小白兔种上菜籽，常常给白菜浇水、拔草。白菜很快长大了。', 'xiǎo bái tù zhòng shàng cài zǐ cháng cháng gěi bái cài jiāo shuǐ bá cǎo bái cài hěn kuài zhǎng dà le'],
        ['小灰兔把白菜吃完了，又到老山羊家里去要白菜。小白兔说：“只有自己种，才有吃不完的菜。”',
          'xiǎo huī tù bǎ bái cài chī wán le yòu dào lǎo shān yáng jiā lǐ qù yào bái cài xiǎo bái tù shuō zhǐ yǒu zì jǐ zhòng cái yǒu chī bù wán de cài']
      ],
      qs: {
        base: [
          { s: 2, stem: '这篇短文一共有{1}个自然段。', a: '4' },
          { s: 4, stem: '老山羊送给小灰兔{}，送给小白兔{}。', a: '一车白菜；一包菜籽' },
          { s: 2, stem: '小白兔的白菜是哪儿来的？在对的后面打“√”。', opts: ['老山羊送的（　）', '自己种的（　）'], a: '自己种的' },
          { s: 2, stem: '小灰兔把白菜吃完了。对的打“√”，错的打“×”。（　）', a: '√' }
        ],
        up: [
          { s: 2, stem: '这篇短文一共有{1}个自然段，第三自然段有{1}句话。', a: '4；2' },
          { s: 4, stem: '老山羊送给小灰兔{}，送给小白兔{}。', a: '一车白菜；一包菜籽' },
          { s: 4, stem: '小白兔常常给白菜做什么？{}、{}。', a: '浇水；拔草' },
          { s: 2, stem: '小白兔的白菜是哪儿来的？在对的后面打“√”。', opts: ['老山羊送的（　）', '自己种的（　）'], a: '自己种的' },
          { s: 2, stem: '用“＿＿”在短文里画出小白兔说的话。', a: '只有自己种，才有吃不完的菜。' },
          { s: 2, stem: '小灰兔为什么又去要白菜？在对的后面打“√”。', opts: ['他把白菜吃完了（　）', '他想帮老山羊（　）'], a: '他把白菜吃完了' }
        ]
      } },
    { id: 'fei', u: 3, title: '谁会飞', from: '第三单元「和大人一起读」，民间歌谣原文',
      paras: [
        ['谁会飞？鸟会飞。鸟儿怎样飞？扇扇翅膀去又回。', 'shuí huì fēi niǎo huì fēi niǎo ér zěn yàng fēi shān shan chì bǎng qù yòu huí'],
        ['谁会跑？马会跑。马儿怎样跑？四脚腾空仰天叫。', 'shuí huì pǎo mǎ huì pǎo mǎ ér zěn yàng pǎo sì jiǎo téng kōng yǎng tiān jiào'],
        ['谁会游？鱼会游。鱼儿怎样游？摇摇尾巴摆摆头。', 'shuí huì yóu yú huì yóu yú ér zěn yàng yóu yáo yao wěi ba bǎi bai tóu']
      ],
      qs: {
        base: [
          { s: 3, stem: '鸟会{1}，马会{1}，鱼会{1}。', a: '飞；跑；游' },
          { s: 3, stem: '鱼儿怎样游？{}', a: '摇摇尾巴摆摆头' },
          { s: 2, stem: '这首儿歌有{1}小节。', a: '3' },
          { s: 2, stem: '马儿会飞。对的打“√”，错的打“×”。（　）', a: '×' }
        ],
        up: [
          { s: 3, stem: '鸟会{1}，马会{1}，鱼会{1}。', a: '飞；跑；游' },
          { s: 3, stem: '鸟儿怎样飞？{}', a: '扇扇翅膀去又回' },
          { s: 3, stem: '马儿怎样跑？{}', a: '四脚腾空仰天叫' },
          { s: 2, stem: '这首儿歌有{1}小节，每小节有{1}句话。', a: '3；4' },
          { s: 2, stem: '“摇摇尾巴摆摆头”说的是谁？{1}', a: '鱼' },
          { s: 3, stem: '照样子，用儿歌里的话写一写：谁会飞？鸟会飞。　谁会{1}？{1}会{1}。', a: '游；鱼；游（或：跑；马；跑）' }
        ]
      } },
    { id: 'yang', u: 4, title: '两只羊', from: '第四单元拼音 14「读一读」，原文',
      paras: [
        ['桥东走来一只羊，桥西走来一只羊，一起走到小桥上。', 'qiáo dōng zǒu lái yì zhī yáng qiáo xī zǒu lái yì zhī yáng yì qǐ zǒu dào xiǎo qiáo shàng'],
        ['你也不肯让，我也不肯让，扑通掉进河中央。', 'nǐ yě bù kěn ràng wǒ yě bù kěn ràng pū tōng diào jìn hé zhōng yāng']
      ],
      qs: {
        base: [
          { s: 4, stem: '桥东走来{}，桥西走来{}。', a: '一只羊；一只羊' },
          { s: 2, stem: '两只羊一起走到了哪里？{}', a: '小桥上' },
          { s: 2, stem: '两只羊最后怎么了？在对的后面打“√”。', opts: ['走过了小桥（　）', '掉进了河里（　）'], a: '掉进了河里' },
          { s: 2, stem: '两只羊都不肯让。对的打“√”，错的打“×”。（　）', a: '√' }
        ],
        up: [
          { s: 4, stem: '桥东走来{}，桥西走来{}。', a: '一只羊；一只羊' },
          { s: 2, stem: '这首儿歌一共有{1}句话。', a: '2' },
          { s: 2, stem: '两只羊一起走到了哪里？{}', a: '小桥上' },
          { s: 2, stem: '两只羊为什么掉进了河里？在对的后面打“√”。', opts: ['桥太小了（　）', '谁也不肯让（　）'], a: '谁也不肯让' },
          { s: 2, stem: '用“＿＿”画出写两只羊掉进河里的那句。', a: '扑通掉进河中央。' },
          { s: 4, stem: '你想对这两只羊说什么？{}', a: '示例：你们让一让就能过桥了。（说得通就给分）' }
        ]
      } },
    { id: 'niao', u: 4, title: '小鸟念书', from: '语文园地四「和大人一起读」，缩短改写',
      paras: [
        ['老师教大家念书。老师念一句，我们跟着念一句。', 'lǎo shī jiāo dà jiā niàn shū lǎo shī niàn yí jù wǒ men gēn zhe niàn yí jù'],
        ['窗外的风念着：“淅淅沙沙。”窗外的鸟念着：“叽叽喳喳。”', 'chuāng wài de fēng niàn zhe xī xi shā shā chuāng wài de niǎo niàn zhe jī ji zhā zhā'],
        ['我们都笑了。哈哈！小鸟念错啦！', 'wǒ men dōu xiào le hā hā xiǎo niǎo niàn cuò la']
      ],
      qs: {
        base: [
          { s: 2, stem: '这篇短文一共有{1}个自然段。', a: '3' },
          { s: 4, stem: '窗外的风念着{}，窗外的鸟念着{}。', a: '淅淅沙沙；叽叽喳喳' },
          { s: 2, stem: '老师念一句，我们{}。', a: '跟着念一句' },
          { s: 2, stem: '小鸟念对了。对的打“√”，错的打“×”。（　）', a: '×' }
        ],
        up: [
          { s: 2, stem: '这篇短文一共有{1}个自然段，第一自然段有{1}句话。', a: '3；2' },
          { s: 4, stem: '窗外的风念着{}，窗外的鸟念着{}。', a: '淅淅沙沙；叽叽喳喳' },
          { s: 2, stem: '老师念一句，我们{}。', a: '跟着念一句' },
          { s: 2, stem: '用“＿＿”画出风念的话。', a: '淅淅沙沙。' },
          { s: 2, stem: '我们为什么笑了？在对的后面打“√”。', opts: ['小鸟念错了（　）', '老师念错了（　）'], a: '小鸟念错了' },
          { s: 4, stem: '窗外还有谁会“念书”？照样子写一写：窗外的{1}念着：“{}。”', a: '示例：雨点儿；沙沙（说得通就给分）' }
        ]
      } }
  ]

  /* ---------- 各大题 ---------- */

  var TAGS = {
    'yw-sm': '写声母韵母', 'yw-pin': '拼音节', 'yw-tone': '标声调', 'yw-fen': '音节分类', 'yw-pick': '选读音',
    'yw-xie': '看拼音写字词', 'yw-bh': '笔画笔顺', 'yw-zi': '加一笔', 'yw-bi': '比一比组词', 'yw-lian': '连一连',
    'yw-liang': '量词', 'yw-shi': '时间词', 'yw-cy': '成语填数字', 'yw-bei': '背诵填空', 'yw-yd': '短文阅读', 'yw-kai': '说一说'
  }

  /* 一个字的小括号空、四线格空的个数 */
  function blanks(stem) { return (String(stem).match(/\{1\}|\{4\}|\{_\}|\{\}/g) || []).length }

  /* 声母 / 韵母按顺序补全 */
  var SM_ROWS = [['b', 'p', 'm', 'f'], ['d', 't', 'n', 'l'], ['g', 'k', 'h'], ['j', 'q', 'x'], ['zh', 'ch', 'sh', 'r'], ['z', 'c', 's'], ['y', 'w']]
  var YM_ROWS = [['单韵母', ['a', 'o', 'e', 'i', 'u', 'ü']], ['复韵母', ['ai', 'ei', 'ui', 'ao', 'ou', 'iu', 'ie', 'üe', 'er']],
    ['前鼻韵母', ['an', 'en', 'in', 'un', 'ün']], ['后鼻韵母', ['ang', 'eng', 'ing', 'ong']]]
  function rowItem(label, row, nb) {
    var hole = take(row.map(function (_, i) { return i }), nb).sort(function (a, b) { return a - b })
    return {
      kind: 'py', stem: (label ? label + '：' : '') + row.map(function (x, i) { return hole.indexOf(i) >= 0 ? '{4}' : x }).join('　'),
      answer: hole.map(function (i) { return row[i] }).join(' ')
    }
  }
  function secSm(up) {
    if (!up) {
      /* 七行声母挑六行，两行长的各空两个：一共 8 空 */
      var drop = pick(SM_ROWS.slice(2))
      var rows = SM_ROWS.filter(function (r) { return r !== drop })
      var dbl = take(rows.filter(function (r) { return r.length === 4 }), 2)
      return rows.map(function (r) { return rowItem('', r, dbl.indexOf(r) >= 0 ? 2 : 1) })
    }
    return YM_ROWS.map(function (r) { return rowItem(r[0], r[1], r[1].length > 5 ? 2 : 1) })
  }

  /* 拼一拼，写音节：两拼「m — ǎ → 」，三拼「h — u — ā → 」 */
  function pinParts(py) {
    var p = parsePy(py)
    var s = splitPy(p.b)
    if (!s || s.whole || !s.ini) return null
    var fin = markPy(s.fin, p.t)
    return s.med ? [s.ini, s.med, fin] : [s.ini, fin]
  }
  function pinPool(chars, upTo) {
    var seen = {}
    return chars.filter(function (c) {
      var b = parsePy(c.py).b
      if (seen[b] || pyUnit(b) > upTo) return false
      seen[b] = 1
      return !!pinParts(c.py)
    })
  }
  function secPin(chars, upTo, up, n) {
    var pool = pinPool(chars, upTo)
    var three = pool.filter(function (c) { return pinParts(c.py).length === 3 })
    var two = pool.filter(function (c) {
      var parts = pinParts(c.py)
      /* 基础卷不出 j q x y 和 ü 相拼（要去点） */
      return parts.length === 2 && (up || !/^[jqxy]$/.test(parts[0]) || !/^[üǖǘǚǜ]/.test(parts[1]))
    })
    var nThree = up ? Math.min(three.length, Math.ceil(n / 2)) : Math.min(three.length, 2)
    var list = take(three, nThree).concat(take(two, n - nThree))
    return shuffle(list).map(function (c) {
      /* j q x 和 ü 相拼：纸上拆开写 ü，答案按书写规则去点 */
      return { kind: 'py', stem: pinParts(c.py).join(' — ') + ' → {4}', answer: c.py, key: c.ch }
    })
  }

  /* 看汉字，给音节标声调 */
  function secTone(chars, upTo, up, n) {
    var pool = chars.filter(function (c) { var p = parsePy(c.py); return p.t && pyUnit(p.b) <= upTo })
    if (up) {
      /* 提高：挑标调容易错的（iu ui、复韵母、三拼） */
      var hard = pool.filter(function (c) { return /iu|ui|ao|ou|ie|ia|uo|ua/.test(parsePy(c.py).b) })
      pool = hard.length >= n ? hard : pool
    }
    return take(uniqBy(pool, function (c) { return parsePy(c.py).b }), n).map(function (c) {
      return { kind: 'py', stem: c.ch + '　' + parsePy(c.py).b + ' → {4}', answer: c.py, key: c.ch }
    })
  }
  function uniqBy(arr, f) {
    var seen = {}
    return arr.filter(function (x) { var k = f(x); if (seen[k]) return false; seen[k] = 1; return true })
  }

  /* 音节分类：两拼 / 三拼 / 整体认读，各三个 */
  function secFen(chars, upTo) {
    var pool = uniqBy(chars.filter(function (c) { return pyUnit(parsePy(c.py).b) <= upTo }), function (c) { return parsePy(c.py).b })
    var kinds = { two: [], three: [], whole: [] }
    pool.forEach(function (c) {
      var s = splitPy(parsePy(c.py).b)
      if (!s) return
      if (s.whole) kinds.whole.push(c.py)
      else if (s.med) kinds.three.push(c.py)
      else if (s.ini) kinds.two.push(c.py)
    })
    var pk = { two: take(kinds.two, 3), three: take(kinds.three, 3), whole: take(kinds.whole, 3) }
    var all = shuffle(pk.two.concat(pk.three, pk.whole))
    return { pre: { type: 'text', text: all.join('　　') }, items: [
      { kind: 'py', stem: '两拼音节：{_}', answer: pk.two.join(' ') },
      { kind: 'py', stem: '三拼音节：{_}', answer: pk.three.join(' ') },
      { kind: 'py', stem: '整体认读音节：{_}', answer: pk.whole.join(' ') }
    ] }
  }

  /* 选读音：基础卷单个字「书（shū　sū）」，提高卷放在词里「【数】学」 */
  var CTX = [
    ['数学', 0, 'shù', 3, 'shǔ'], ['数一数', 0, 'shǔ', 3, 'shù'], ['自行车', 1, 'xíng', 4, 'háng'], ['树成行', 2, 'háng', 4, 'xíng'],
    ['马路', 1, 'lù', 2], ['大地', 1, 'dì', 1], ['下棋', 1, 'qí', 3], ['积木', 0, 'jī', 3], ['读书', 1, 'shū', 3],
    ['星期', 1, 'qī', 3], ['语文', 0, 'yǔ', 3], ['写字', 1, 'zì', 3], ['白菜', 1, 'cài', 4], ['小桥', 1, 'qiáo', 4],
    ['草原', 0, 'cǎo', 4], ['蓝天', 0, 'lán', 4], ['今年', 0, 'jīn', 4], ['明天', 0, 'míng', 4], ['坐下', 0, 'zuò', 1],
    ['站好', 0, 'zhàn', 1], ['山川', 1, 'chuān', 1], ['学校', 1, 'xiào', 2], ['名字', 0, 'míng', 2], ['姓名', 0, 'xìng', 2],
    ['昨天', 0, 'zuó', 4], ['晚上', 0, 'wǎn', 4], ['流水', 0, 'liú', 4], ['西瓜', 1, 'guā', 4], ['冰天雪地', 0, 'bīng', 4]
  ]
  /* alt：多音字的另一个读音，干扰项就用它 */
  function pickItem(word, at, py, upTo, alt) {
    var d = alt || distractor(py, upTo, word[at])
    if (!d) return null
    var o = rnd() < 0.5 ? [py, d] : [d, py]
    var w = word.length > 1 ? word.slice(0, at) + '【' + word[at] + '】' + word.slice(at + 1) : word
    return { kind: 'pick', stem: w + '（' + o[0] + '　' + o[1] + '）', answer: py, key: word[at] }
  }
  function secPick(chars, upTo, up, n) {
    if (up) {
      /* 前四条是两对多音字（数学 / 数一数、自行车 / 树成行）：挑一对两条都出，再配别的词 */
      var pool = CTX.filter(function (x) { return x[3] <= upTo })
      var pairs = [CTX.slice(0, 2), CTX.slice(2, 4)].filter(function (p) { return p[0][3] <= upTo })
      var poly = pick(pairs)
      var restAll = shuffle(pool.filter(function (x) { return CTX.indexOf(x) >= 4 }))
      var outU = poly.map(function (x) { return pickItem(x[0], x[1], x[2], upTo, x[4]) })
      for (var r = 0; r < restAll.length && outU.length < n; r++) {
        var it = pickItem(restAll[r][0], restAll[r][1], restAll[r][2], upTo)
        if (it) outU.push(it)
      }
      return shuffle(outU)
    }
    /* 有干扰读音可出的字才出 */
    var out = []
    var cs = shuffle(uniqBy(chars, function (c) { return c.ch }))
    for (var i = 0; i < cs.length && out.length < n; i++) {
      var q = pickItem(cs[i].ch, 0, cs[i].py, upTo)
      if (q) out.push(q)
    }
    return out
  }

  /* 看拼音写字词 */
  function wordPool(xie) {
    var have = {}
    xie.forEach(function (c) { have[c.ch] = c })
    return WORDS.map(function (w) {
      var p = w.split(' ')
      return { w: p[0], py: p.slice(1) }
    }).filter(function (x) { return x.w.split('').every(function (ch) { return have[ch] }) })
  }
  function secXie(xie, up) {
    var words = wordPool(xie)
    var isNum = function (x) { return /^[一二三六七八九十]+$/.test(x.w) }
    var nums = take(words.filter(isNum), 2)
    var other = words.filter(function (x) { return !isNum(x) && x.w.length <= (up ? 4 : 2) })
    var list
    if (up) {
      /* 提高：6 个词，带一个四字的，12 个字 */
      var four = take(other.filter(function (x) { return x.w.length === 4 }), 1)
      var twoW = take(other.filter(function (x) { return x.w.length === 2 }), 4 - four.length)
      list = shuffle(four.concat(twoW, nums))
      var n = list.reduce(function (s, x) { return s + x.w.length }, 0)
      while (n > 12 && list.length > 1) { var drop = list.pop(); n -= drop.w.length }
      if (n < 12) {
        var singles = take(xie.filter(function (c) { return !list.some(function (x) { return x.w.indexOf(c.ch) >= 0 }) }), 12 - n)
        list = list.concat(singles.map(function (c) { return { w: c.ch, py: [c.py] } }))
      }
    } else {
      /* 基础：3 个词 + 10 个单字，16 个字 */
      var ws = take(other, 2).concat(nums.slice(0, 1))
      var used = ws.map(function (x) { return x.w }).join('')
      var single = take(xie.filter(function (c) { return used.indexOf(c.ch) < 0 }), 16 - used.length)
      list = ws.concat(single.map(function (c) { return { w: c.ch, py: [c.py] } }))
    }
    return list.map(function (x) { return { kind: 'tzg', py: x.py, n: x.w.length, answer: x.w, key: x.w } })
  }

  /* 笔画：「禾」一共有（ ）画，第 3 笔是（ ） */
  function secBh(xie, up) {
    var pool = xie.filter(function (c) { return c.strokes.length >= 3 })
    var cnt = take(pool, up ? 2 : 4).map(function (c) {
      var k = ri(2, c.strokes.length)
      return { kind: 'fill', stem: '「' + c.ch + '」一共有{1}画，第 ' + k + ' 笔是{}。', answer: c.strokes.length + '；' + c.strokes[k - 1], key: c.ch }
    })
    if (!up) return cnt
    var have = {}
    xie.forEach(function (c) { have[c.ch] = 1 })
    var rule = take(BISHUN.filter(function (r) { return have[r[0]] }), 2).map(function (r) {
      return { kind: 'fill', stem: '写「' + r[0] + '」' + r[1] + '。对的打“√”，错的打“×”。{1}', answer: r[2] ? '√' : '×', key: r[0] + r[1] }
    })
    return cnt.concat(rule)
  }

  /* 加一笔变新字；提高卷一个字要写出两个新字 */
  function secZi(known, up) {
    var ok = ADD1.filter(function (p) { return known[p[0]] && known[p[1]] })
    var by = {}
    ok.forEach(function (p) { (by[p[0]] = by[p[0]] || []).push(p[1]) })
    var srcs = Object.keys(by)
    if (up) {
      return take(srcs.filter(function (s) { return by[s].length >= 2 }), 3).map(function (s) {
        return { kind: 'fill', stem: '「' + s + '」加一笔，能变成{1}、{1}。', answer: by[s].join('、') + '（写出两个就对）', key: s }
      })
    }
    return take(srcs, 4).map(function (s) {
      return { kind: 'fill', stem: '「' + s + '」加一笔变成{1}', answer: by[s].join('、') + (by[s].length > 1 ? '（写出一个就对）' : ''), key: s }
    })
  }

  function secBi(known) {
    /* 三对里不重字（「人 天」「大 天」不同时出） */
    var used = {}
    var list = shuffle(SIMILAR.filter(function (p) { return known[p[0]] && known[p[1]] })).filter(function (p) {
      if (used[p[0]] || used[p[1]]) return false
      used[p[0]] = used[p[1]] = 1
      return true
    }).slice(0, 3)
    return list.map(function (p) {
      return { kind: 'fill', stem: p[0] + '{}　　' + p[1] + '{}', answer: '示例：' + p[2] + '；' + p[3], key: p[0] + p[1] }
    })
  }

  /* 连一连：基础卷字和拼音，提高卷词语搭配（一题算 6 分） */
  function secLian(chars, upTo, up) {
    var pairs
    if (up) {
      pairs = take(uniqBy(DAPEI.filter(function (d) { return d[2] <= upTo }), function (d) { return d[0] }), 6).map(function (d) { return [d[0], d[1]] })
    } else {
      pairs = take(uniqBy(uniqBy(chars, function (c) { return c.ch }), function (c) { return c.py }), 6).map(function (c) { return [c.ch, c.py] })
    }
    var top = pairs.map(function (p) { return p[0] })
    var bottom = shuffle(pairs.map(function (p) { return p[1] }))
    return [{ kind: 'lian', stem: '', fig: { type: 'lian', top: top, bottom: bottom }, answer: pairs.map(function (p) { return p[0] + '—' + p[1] }).join('　'), key: top.join('') }]
  }

  function secLiang() {
    var words = shuffle(Object.keys(LIANG))
    return words.map(function (w) {
      return { kind: 'fill', stem: pick(LIANG[w]), answer: w, key: w }
    })
  }

  function secShi() {
    return take(SHIJIAN, 2).map(function (x) { return { kind: 'fill', stem: x[0], answer: x[1], key: x[0].slice(0, 2) } })
  }
  function secCy() {
    return take(CHENGYU, 3).map(function (x) { return { kind: 'fill', stem: x[0], answer: x[1], key: x[0] } })
  }


  /* 背诵填空：两句一题，挖两个字，先挖写字表里会写的字 */
  function beiItem(piece, k, writable, known) {
    var a = piece.lines[k]
    var b = piece.lines[k + 1]
    var text = a + '，' + b + '。'
    var pos = []
    var cnt = {}
    for (var c = 0; c < text.length; c++) cnt[text[c]] = (cnt[text[c]] || 0) + 1
    /* 「鹅，鹅，鹅」这种一句里重复三次的字不挖 */
    for (var i = 0; i < text.length; i++) if (/[一-鿿]/.test(text[i]) && cnt[text[i]] < 3) pos.push(i)
    /* 先挖会写的字，再挖认识的字，最后才挖别的（这些可以写拼音） */
    var chosen = []
    ;[function (x) { return writable[text[x]] }, function (x) { return known[text[x]] }, function () { return true }].forEach(function (f) {
      if (chosen.length < 2) chosen = chosen.concat(take(pos.filter(function (x) { return chosen.indexOf(x) < 0 && f(x) }), 2 - chosen.length))
    })
    chosen.sort(function (x, y) { return x - y })
    var stem = ''
    for (var j = 0; j < text.length; j++) stem += chosen.indexOf(j) >= 0 ? '{1}' : text[j]
    return { kind: 'fill', stem: stem, answer: chosen.map(function (i) { return text[i] }).join('；'), key: piece.id + k }
  }
  function secBei(upTo, writable, known, up) {
    var pieces = BEI.filter(function (p) { return p.u <= upTo })
    var n = up ? 5 : 6
    var order = shuffle(pieces)
    var items = []
    for (var i = 0; items.length < n; i++) {
      var p = order[i % order.length]
      var k = pick([0, 2])
      if (items.some(function (x) { return x.key === p.id + k })) k = 2 - k
      if (items.some(function (x) { return x.key === p.id + k })) continue
      items.push(beiItem(p, k, writable, known))
    }
    if (up) {
      var poets = pieces.filter(function (p) { return p.author })
      var pp = pick(poets)
      items.push({ kind: 'fill', stem: '《' + pp.title + '》是{1}代诗人{}写的。', answer: pp.author[0] + '；' + pp.author[1], key: pp.id + 'au' })
    }
    return items
  }

  function secYd(upTo, up, avoid) {
    var pool = READ.filter(function (r) { return r.u <= upTo && r.id !== avoid })
    var r = pick(pool)
    var qs = r.qs[up ? 'up' : 'base']
    return {
      pre: { type: 'passage', id: r.id, title: r.title, paras: r.paras.map(function (p) { return { text: p[0], py: p[1].split(' ') } }) },
      items: qs.map(function (q, i) {
        var it = { kind: 'fill', stem: q.stem, answer: q.a, key: r.id + (up ? 'u' : 'b') + i, pts: q.s }
        if (q.opts) it.opts = q.opts
        return it
      })
    }
  }

  function secKai() {
    return [{ kind: 'fill', stem: '口、耳、目、手、足能做哪些事？照样子写一写：口能说话。手能{}，足能{}。', answer: '示例：手能写字；足能走路（说得通就给分，不会写的字写拼音）', key: 'kai' }]
  }

  /* ---------- 组卷 ---------- */

  var LEVEL_NAME = { base: '（一）基础', up: '（二）提高' }
  var KIND_NAME = { mid: '期中', final: '期末' }

  /*
   * opts: { kind: 'mid', level: 'base' | 'up', seed, upTo, avoid（两套一起时卷一的短文，卷二换一篇）, only（错题练习卷：只出这几种题型） }
   * 返回和数学卷一样的 { scope, kind, level, title, sub, sections, bonus: null, total }
   */
  function build(opts) {
    opts = opts || {}
    rnd = makeRandom(opts.seed || 1)
    var kind = opts.kind === 'final' ? 'final' : 'mid'
    var up = opts.level === 'up'
    var upTo = BOOK.choices[kind].indexOf(opts.upTo) >= 0 ? opts.upTo : BOOK.midterm
    var only = opts.only && opts.only.length ? opts.only : null
    var chars = upToList(SHI_U, upTo)
    var xie = upToList(XIE_U, upTo)
    var known = {}
    chars.forEach(function (c) { known[c.ch] = 1 })
    var writable = {}
    xie.forEach(function (c) { writable[c.ch] = 1 })

    /* 分值表：基础 / 提高各 100 分 */
    var PLAN_UP = [['yw-sm', '按顺序写韵母', 'blank'], ['yw-pin', '拼一拼，写音节', 'blank'], ['yw-fen', '音节分分类', 2],
        ['yw-pick', '给加点的字选正确的读音，打“√”', 1], ['yw-xie', '看拼音，写字词', 'char'], ['yw-bh', '笔画笔顺', 'blank'],
        ['yw-zi', '加一笔，变新字', 'blank'], ['yw-lian', '读一读，连一连', 6], ['yw-shi', '想一想，填一填', 'blank'], ['yw-cy', '填数字，读成语', 'blank'],
        ['yw-bei', '背一背，填一填', 'blank'], ['yw-yd', '读短文，做一做', 'pts'], ['yw-kai', '说一说，写一写', 'blank2']]
    var PLAN_BASE = [['yw-sm', '按顺序写声母', 'blank'], ['yw-pin', '拼一拼，写音节', 'blank'], ['yw-tone', '看汉字，给音节标上声调', 'blank'],
        ['yw-pick', '选出正确的读音，打“√”', 1], ['yw-xie', '看拼音，写字词', 'char'], ['yw-bh', '数一数，填一填', 'blank'],
        ['yw-zi', '加一笔，变新字', 'blank'], ['yw-bi', '比一比，再组词', 'blank'], ['yw-lian', '读一读，连一连', 6],
        ['yw-liang', '选一选，填量词', 'blank'], ['yw-bei', '背一背，填一填', 'blank'], ['yw-yd', '读短文，做一做', 'pts']]
    /* 错题练习卷：基础卷有的题型按基础出，只在提高卷有的（音节分类、时间词、成语、说一说）按提高出 */
    var plan = only
      ? PLAN_BASE.map(function (r) { return r.concat([false]) }).concat(PLAN_UP.filter(function (r) {
        return !PLAN_BASE.some(function (b) { return b[0] === r[0] })
      }).map(function (r) { return r.concat([true]) }))
      : (up ? PLAN_UP : PLAN_BASE).map(function (r) { return r.concat([up]) })

    var secs = []
    plan.forEach(function (row) {
      var id = row[0]
      if (only && only.indexOf(id) < 0) return
      var pre = null
      var items
      var up = row[3]
      switch (id) {
        case 'yw-sm': items = secSm(up); break
        case 'yw-pin': items = secPin(chars, upTo, up, up ? 8 : 10); break
        case 'yw-tone': items = secTone(chars, upTo, up, 6); break
        case 'yw-fen': var fen = secFen(chars, upTo); items = fen.items; pre = fen.pre; break
        case 'yw-pick': items = secPick(chars, upTo, up, up ? 8 : 10); break
        case 'yw-xie': items = secXie(xie, up); break
        case 'yw-bh': items = secBh(xie, up); break
        case 'yw-zi': items = secZi(known, up); break
        case 'yw-bi': items = secBi(known); break
        case 'yw-lian': items = secLian(chars, upTo, up); break
        case 'yw-liang': items = secLiang(); pre = { type: 'bank', words: shuffle(Object.keys(LIANG)) }; break
        case 'yw-shi': items = secShi(); break
        case 'yw-cy': items = secCy(); break
        case 'yw-bei': items = secBei(upTo, writable, known, up); break
        case 'yw-yd': var yd = secYd(upTo, up, opts.avoid); items = yd.items; pre = yd.pre; break
        case 'yw-kai': items = secKai(); break
      }
      if (!items || !items.length) return
      items.forEach(function (q) { q.tag = id })
      var each = row[2]
      var score
      var note
      if (each === 'blank') { score = items.reduce(function (s, q) { return s + blanks(q.stem) }, 0); note = '每空 1 分' }
      else if (each === 'blank2') { score = items.reduce(function (s, q) { return s + 2 * blanks(q.stem) }, 0); note = '每空 2 分' }
      else if (each === 'char') { score = items.reduce(function (s, q) { return s + q.n }, 0); note = '每个字 1 分' }
      else if (each === 'pts') { score = items.reduce(function (s, q) { return s + q.pts }, 0); note = '' }
      else { score = typeof each === 'number' && items.length === 1 ? each : each * items.length; note = items.length === 1 ? '' : '每题 ' + each + ' 分' }
      if (id === 'yw-lian') note = '连对一个 1 分'
      if (id === 'yw-bei' || id === 'yw-kai') note += '，不会写的字可以写拼音'
      secs.push({ id: id, title: row[1], items: items, score: score, note: note.replace(/^，/, ''), pre: pre })
    })
    var CN = '一二三四五六七八九十'
    secs.forEach(function (s, i) { s.no = i < 10 ? CN[i] : '十' + CN[i - 10] })
    var total = secs.reduce(function (s, x) { return s + x.score }, 0)
    return {
      subj: 'yw',
      scope: { book: BOOK.id, upTo: upTo, name: BOOK.name, unitName: BOOK.units[upTo] },
      kind: kind,
      level: up ? 'up' : 'base',
      title: only ? '一年级语文上册 · 错题练习卷' : '一年级语文上册 · ' + KIND_NAME[kind] + '复习卷' + LEVEL_NAME[up ? 'up' : 'base'],
      sub: BOOK.name + '　考到' + BOOK.units[upTo].replace(/（.*）/, ''),
      sections: secs,
      bonus: null,
      total: total
    }
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.fuxiYw = {
    BOOK: BOOK, TAGS: TAGS, build: build,
    /* 给 check 脚本用 */
    _: { SHI: SHI_U, XIE: XIE_U, READ: READ, BEI: BEI, ADD1: ADD1, WORDS: WORDS, SIMILAR: SIMILAR, CTX: CTX, parsePy: parsePy, markPy: markPy, realTone: realTone, splitPy: splitPy, pyUnit: pyUnit, distractor: distractor }
  }
})(typeof window !== 'undefined' ? window : globalThis)
