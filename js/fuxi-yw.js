/**
 * 语文复习卷（2026-11-29：统编版一年级上册期中（考到第四单元）、期末（全册））。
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
    choices: { mid: [4], final: [8] }
  }

  /* 识字表（书后识字表，按单元；拼音照课本） */
  var SHI = {
    1: '天tiān 地dì 人rén 你nǐ 我wǒ 他tā 一yī 二èr 三sān 四sì 五wǔ 上shàng 下xià 口kǒu 耳ěr 目mù 手shǒu 足zú 站zhàn 坐zuò ' +
       '日rì 月yuè 山shān 川chuān 水shuǐ 火huǒ 田tián 禾hé 六liù 七qī 八bā 九jiǔ 十shí',
    2: '爸bà 妈mā 大dà 马mǎ 路lù 土tǔ 本běn 学xué 校xiào 班bān 级jí 姓xìng 名míng 王wáng',
    3: '哥gē 弟dì 画huà 花huā 打dǎ 棋qí 积jī 木mù 字zì 词cí 句jù 子zǐ 桌zhuō 纸zhǐ 读dú 书shū 鱼yú 鸭yā 乌wū 鸦yā ' +
       '午wǔ 星xīng 期qī 语yǔ 文wén 数shù 写xiě 会huì',
    4: '白bái 菜cài 西xī 瓜guā 果guǒ 小xiǎo 桥qiáo 流liú 柳liǔ 开kāi 雪xuě 夜yè 色sè 美měi 蓝lán 云yún 草cǎo 原yuán ' +
       '冰bīng 自zì 行xíng 车chē 晚wǎn 昨zuó 今jīn 明míng 个gè 这zhè 去qù 年nián',
    5: '秋qiū 气qì 了le 树shù 叶yè 黄huáng 片piàn 从cóng 来lái 飞fēi 江jiāng 南nán 可kě 采cǎi 莲lián 戏xì 间jiān 东dōng 北běi 的de 家jiā 鸡jī 竹zhú 牙yá 用yòng 几jǐ 步bù 没méi 参cān 加jiā 鸟niǎo 说shuō 是shì 春chūn 青qīng 蛙wā 夏xià 着zhe 皮pí 地de 就jiù 冬dōng 男nán 女nǚ 关guān 正zhèng 反fǎn 先xiān 后hòu 内nèi 外wài',
    6: '对duì 歌gē 雨yǔ 风fēng 虫chóng 清qīng 绿lǜ 桃táo 红hóng 力lì 尖jiān 尘chén 众zhòng 双shuāng 林lín 森sēn 不bù 条tiáo 心xīn 金jīn 包bāo 尺chǐ 作zuò 业yè 笔bǐ 刀dāo 宝bǎo 贝bèi 少shǎo 课kè 早zǎo 升shēng 国guó 旗qí 中zhōng 们men 声shēng 起qǐ 多duō 么me 向xiàng 立lì 老lǎo 师shī 工gōng 厂chǎng 医yī 院yuàn 生shēng 门mén 卫wèi',
    7: '船chuán 弯wān 儿ér 两liǎng 头tóu 在zài 里lǐ 看kàn 见jiàn 闪shǎn 影yǐng 前qián 常cháng 黑hēi 狗gǒu 左zuǒ 右yòu 它tā 好hǎo 朋péng 友yǒu 件jiàn 有yǒu 和hé 做zuò 也yě 办bàn 到dào 又yòu 才cái 能néng 爷yé 奶nǎi 叔shū 姐jiě 妹mèi',
    8: '比bǐ 尾wěi 巴bā 谁shuí 长cháng 短duǎn 把bǎ 伞sǎn 兔tù 最zuì 公gōng 喝hē 只zhī 处chù 找zhǎo 着zháo 许xǔ 石shí 出chū 法fǎ 放fàng 进jìn 高gāo 点diǎn 数shǔ 彩cǎi 半bàn 空kōng 问wèn 回huí 答dá 方fāng 久jiǔ 更gèng 长zhǎng 牛niú 羊yáng 爪zhuǎ 元yuán 拼pīn 音yīn'
  }

  /* 写字表（书后写字表，按单元）：字 拼音 笔画名（笔画名与 js/shizi-xie-data.js 一致，check 脚本对过） */
  var XIE = {
    1: ['一yī 横', '二èr 横、横', '三sān 横、横、横', '上shàng 竖、横、横', '口kǒu 竖、横折、横', '耳ěr 横、竖、竖、横、横、横',
      '目mù 竖、横折、横、横、横', '手shǒu 撇、横、横、竖钩', '日rì 竖、横折、横、横', '火huǒ 点、撇、撇、捺',
      '田tián 竖、横折、横、竖、横', '禾hé 撇、横、竖、撇、捺', '六liù 点、横、撇、点', '七qī 横、竖弯钩', '八bā 撇、捺', '十shí 横、竖'],
    2: ['九jiǔ 撇、横折弯钩', '王wáng 横、横、竖、横'],
    3: ['午wǔ 撇、横、横、竖', '下xià 横、竖、点'],
    4: ['去qù 横、竖、横、撇折、点', '年nián 撇、横、横、竖、横、竖'],
    5: ['了le 横撇、竖钩', '子zǐ 横撇、竖钩、横', '大dà 横、撇、捺', '人rén 撇、捺', '可kě 横、竖、横折、横、竖钩', '叶yè 竖、横折、横、横、竖', '东dōng 横、撇折、竖钩、撇、点', '西xī 横、竖、横折、撇、竖弯、横', '竹zhú 撇、横、竖、撇、横、竖钩', '马mǎ 横折、竖折折钩、横', '牙yá 横、撇折、竖钩、撇', '用yòng 撇、横折钩、横、横、竖', '几jǐ 撇、横折弯钩', '四sì 竖、横折、撇、竖弯、横', '小xiǎo 竖钩、撇、点', '鸟niǎo 撇、横折钩、点、竖折折钩、横', '是shì 竖、横折、横、横、横、竖、横、撇、捺', '天tiān 横、横、撇、捺', '女nǚ 撇点、撇、横', '开kāi 横、横、撇、竖', '关guān 点、撇、横、横、撇、捺', '先xiān 撇、横、竖、横、撇、竖弯钩'],
    6: ['云yún 横、横、撇折、点', '雨yǔ 横、竖、横折钩、竖、点、点、点、点', '虫chóng 竖、横折、横、竖、横、点', '山shān 竖、竖折、竖', '水shuǐ 竖钩、横撇、撇、捺', '力lì 横折钩、撇', '男nán 竖、横折、横、竖、横、横折钩、撇', '土tǔ 横、竖、横', '木mù 横、竖、撇、捺', '心xīn 点、卧钩、点、点', '尺chǐ 横折、横、撇、捺', '本běn 横、竖、撇、捺、横', '刀dāo 横折钩、撇', '不bù 横、撇、竖、点', '少shǎo 竖、撇、点、撇', '中zhōng 竖、横折、横、竖', '五wǔ 横、竖、横折、横', '风fēng 撇、横折弯钩、撇、点', '立lì 点、横、点、撇、横', '正zhèng 横、竖、横、竖、横', '工gōng 横、竖、横', '厂chǎng 横、撇', '门mén 点、竖、横折钩', '卫wèi 横折钩、竖、横'],
    7: ['月yuè 撇、横折钩、横、横', '儿ér 撇、竖弯钩', '头tóu 点、点、横、撇、点', '里lǐ 竖、横折、横、横、竖、横、横', '见jiàn 竖、横折、撇、竖弯钩', '在zài 横、撇、竖、横、竖、横', '我wǒ 撇、横、竖钩、提、斜钩、撇、点', '左zuǒ 横、撇、横、竖、横', '右yòu 横、撇、竖、横折、横', '和hé 撇、横、竖、撇、点、竖、横折、横', '也yě 横折钩、竖、竖弯钩', '又yòu 横撇、捺', '才cái 横、竖钩、撇', '爸bà 撇、点、撇、捺、横折、竖、横、竖弯钩', '妈mā 撇点、撇、横、横折、竖折折钩、横'],
    8: ['比bǐ 横、竖提、撇、竖弯钩', '巴bā 横折、竖、横、竖弯钩', '长cháng 撇、横、竖提、捺', '公gōng 撇、捺、撇折、点', '只zhī 竖、横折、横、撇、点', '个gè 撇、捺、竖', '多duō 撇、横撇、点、撇、横撇、点', '石shí 横、撇、竖、横折、横', '出chū 竖折、竖、竖、竖折、竖', '来lái 横、点、撇、横、竖、撇、捺', '半bàn 点、撇、横、横、竖', '你nǐ 撇、竖、撇、横钩、竖钩、撇、点', '有yǒu 横、撇、竖、横折钩、横、横', '牛niú 撇、横、横、竖', '羊yáng 点、撇、横、横、横、竖', '果guǒ 竖、横折、横、横、横、竖、撇、捺', '白bái 撇、竖、横折、横、横']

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
  var POLY = {"地": ["de", "dì"], "他": ["tuó"], "一": ["yí", "yì"], "上": ["shǎng"], "耳": ["réng"], "足": ["jù"], "站": ["zhān"], "月": ["rù"], "火": ["huō"], "六": ["lù"], "七": ["qí"], "八": ["bá"], "九": ["jiū"], "大": ["dài", "tài"], "路": ["luò"], "土": ["dù", "chǎ", "tú"], "本": ["bēn"], "校": ["jiào", "jiǎo", "qiāo"], "姓": ["shēng"], "名": ["mìng"], "王": ["wàng", "yù"], "弟": ["tì", "tuí"], "打": ["dá"], "棋": ["jī"], "积": ["zhǐ"], "句": ["gōu", "gòu", "qú"], "子": ["zi"], "读": ["dòu"], "乌": ["wù"], "期": ["jī"], "语": ["yù"], "数": ["shǔ", "shuò", "shù"], "写": ["xiè"], "会": ["kuài"], "白": ["bó"], "果": ["luǒ", "guàn"], "色": ["shǎi"], "蓝": ["la"], "草": ["zào"], "冰": ["níng"], "行": ["háng", "héng", "xìng", "hàng"], "车": ["jū"], "明": ["mèng"], "个": ["gě", "gàn"], "这": ["zhèi"], "去": ["qū"], "年": ["nìng"], "气": ["qǐ"], "了": ["liǎo", "liào"], "叶": ["xié"], "片": ["piān", "pàn"], "从": ["zòng"], "南": ["nā"], "可": ["kè", "gē"], "采": ["cài"], "戏": ["hū"], "间": ["jiàn"], "北": ["bèi"], "的": ["dī", "dí", "dì"], "家": ["jia", "jià", "jie", "gū"], "牙": ["yà"], "几": ["jī"], "没": ["mò", "me"], "参": ["cēn", "shēn"], "鸟": ["diǎo"], "说": ["shuì", "yuè"], "是": ["tí"], "春": ["chǔn"], "青": ["jīng"], "蛙": ["jué"], "夏": ["jiǎ"], "着": ["zhāo", "zháo", "zhuó", "zhe"], "女": ["nǜ", "rǔ"], "正": ["zhēng"], "反": ["fàn"], "内": ["nà", "ruì"], "雨": ["yù"], "虫": ["huǐ"], "清": ["qìng"], "绿": ["lù"], "桃": ["tiāo", "zhào"], "红": ["gōng"], "众": ["yín"], "不": ["fǒu", "fōu", "fū", "bú"], "金": ["jìn"], "包": ["páo", "fú"], "尺": ["chě"], "作": ["zuō", "zuó"], "刀": ["diāo"], "少": ["shào"], "中": ["zhòng"], "们": ["mén"], "声": ["qìng"], "么": ["yāo", "mó", "ma"], "立": ["wèi"], "厂": ["hǎn", "yán", "ān"], "医": ["yì"], "儿": ["er", "rén"], "头": ["tou"], "里": ["li"], "看": ["kān"], "见": ["xiàn"], "前": ["jiǎn"], "它": ["tuó", "yí"], "好": ["hào"], "件": ["móu"], "有": ["yòu", "wěi"], "和": ["hè", "hú", "huó", "huò", "huo"], "也": ["yí"], "才": ["zāi"], "能": ["tái", "nái", "nài", "xióng"], "姐": ["jù", "xù", "zū"], "比": ["bì", "pí", "pǐ"], "尾": ["yǐ"], "谁": ["shéi"], "长": ["zhǎng", "cháng"], "把": ["bà", "pá"], "兔": ["tú", "chān"], "最": ["cuō"], "喝": ["hè", "yè", "kài"], "只": ["zhǐ"], "处": ["chǔ"], "找": ["huá"], "许": ["hǔ"], "石": ["dàn"], "放": ["fǎng", "fāng"], "高": ["gào"], "半": ["pàn"], "空": ["kòng", "kǒng"], "答": ["dā"], "方": ["fáng", "fǎng", "páng", "wǎng", "fēng"], "更": ["gēng"], "爪": ["zhǎo"], "拼": ["bìng"]}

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
    '七十 qī shí', '八十 bā shí', '九十 jiǔ shí', '十八 shí bā', '十九 shí jiǔ', '耳目 ěr mù', '七上八下 qī shàng bā xià',
    /* 第五单元起（期末） */
    '大人 dà rén', '人口 rén kǒu', '天上 tiān shàng', '下雨 xià yǔ', '雨水 yǔ shuǐ', '山水 shān shuǐ', '火山 huǒ shān', '白云 bái yún',
    '大小 dà xiǎo', '小鸟 xiǎo niǎo', '月牙 yuè yá', '竹叶 zhú yè', '东西 dōng xī', '开关 kāi guān', '女儿 nǚ ér', '男女 nán nǚ',
    '木头 mù tou', '石头 shí tou', '尺子 chǐ zi', '本子 běn zi', '不少 bù shǎo', '多少 duō shǎo', '中午 zhōng wǔ', '中心 zhōng xīn',
    '五月 wǔ yuè', '大风 dà fēng', '立正 lì zhèng', '工厂 gōng chǎng', '工人 gōng rén', '门口 mén kǒu', '大门 dà mén', '左右 zuǒ yòu',
    '左手 zuǒ shǒu', '右手 yòu shǒu', '长大 zhǎng dà', '出来 chū lái', '出门 chū mén', '一半 yí bàn', '半天 bàn tiān', '有用 yǒu yòng',
    '水牛 shuǐ niú', '山羊 shān yáng', '白天 bái tiān', '水果 shuǐ guǒ', '白马 bái mǎ', '小牛 xiǎo niú', '只有 zhǐ yǒu', '日月 rì yuè']

  /* 加一笔变新字（课本里认过的字）；check 脚本核对笔画数正好多一 */
  var ADD1 = [['一', '二'], ['二', '三'], ['一', '十'], ['口', '日'], ['日', '目'], ['日', '田'], ['日', '白'], ['十', '土'],
    ['木', '禾'], ['木', '本'], ['人', '大'], ['大', '天'], ['三', '王'], ['土', '王'], ['目', '自'],
    ['一', '七'], ['人', '个'], ['二', '土'], ['口', '中'], ['小', '少'], ['了', '子'], ['二', '工'], ['牛', '生']]

  /* 比一比再组词（语文园地一「读一读，比一比」的三对在前），给的组词只是答案页的示例 */
  var SIMILAR = [['人', '天', '大人', '天上'], ['口', '田', '人口', '田地'], ['日', '目', '日月', '耳目'], ['大', '天', '大小', '今天'],
    ['土', '王', '土地', '大王'], ['午', '年', '下午', '去年'], ['木', '禾', '积木', '禾苗'], ['八', '人', '八个', '大人'],
    ['了', '子', '好了', '儿子'], ['几', '九', '几个', '九个'], ['鸟', '乌', '小鸟', '乌鸦'], ['牛', '午', '水牛', '中午'], ['少', '小', '多少', '大小'],
    ['左', '右', '左手', '右手'], ['问', '间', '问好', '中间'], ['东', '车', '东西', '火车'], ['木', '本', '木头', '本子']]

  /* 反义词（语文园地五「男 女 关 正 反 先 后 内 外」，课文里的前后左右、长短） */
  var FAN = [['大', '小'], ['上', '下'], ['多', '少'], ['左', '右'], ['前', '后'], ['长', '短'], ['来', '去'], ['开', '关'], ['男', '女'],
    ['正', '反'], ['先', '后'], ['内', '外'], ['早', '晚'], ['天', '地'], ['黑', '白'], ['出', '进'], ['问', '答'], ['东', '西'], ['南', '北']]

  /* 加一加（识字 6《日月明》） */
  var JIA = [['日 + 月', '明'], ['田 + 力', '男'], ['小 + 大', '尖'], ['小 + 土', '尘'], ['人 + 人', '从'], ['人 + 人 + 人', '众'], ['木 + 木', '林'], ['木 + 木 + 木', '森']]

  /* 俗语、日积月累（语文园地五、七）：连一连前后半句 */
  var SUYU = [['一年之计在于春', '一日之计在于晨'], ['一寸光阴一寸金', '寸金难买寸光阴'], ['种瓜得瓜', '种豆得豆'], ['前人栽树', '后人乘凉'],
    ['千里之行', '始于足下'], ['百尺竿头', '更进一步']]

  /* 照样子写句子、连词成句（句子都是课文原句） */
  var JU = [
    { s: 2, stem: '照样子写：弯弯的月儿　闪闪的{}　蓝蓝的{}', a: '星星；天' },
    { s: 2, stem: '照样子写：谁的尾巴长？猴子的尾巴长。　谁的尾巴短？{}', a: '兔子的尾巴短。' },
    { s: 2, stem: '照样子写：谁的尾巴弯？公鸡的尾巴弯。　谁的尾巴扁？{}', a: '鸭子的尾巴扁。' },
    { s: 2, stem: '连词成句：好朋友　是　它　我的　{_}', a: '它是我的好朋友。' },
    { s: 2, stem: '连词成句：两件宝　有　人　{_}', a: '人有两件宝。' },
    { s: 2, stem: '连词成句：用脑　用手　又　{_}', a: '用手又用脑。' },
    { s: 2, stem: '连词成句：小画家　来了　一群　雪地里　{_}', a: '雪地里来了一群小画家。' },
    { s: 2, stem: '连词成句：往南飞　大雁　一群　{_}', a: '一群大雁往南飞。' }
  ]

  /* 笔顺规则（语文园地一、六、八「书写提示」） */
  var GUIZE = { 十: '先横后竖', 八: '先撇后捺', 云: '从上到下', 男: '从上到下', 叶: '从左到右', 竹: '从左到右', 月: '先外后内', 风: '先外后内', 小: '先中间后两边', 水: '先中间后两边' }

  /* 量词（语文园地三「一座山 一棵树 四只鸽子 七朵花」，还有课文里的「一只羊」「一座桥」） */
  var LIANG = { 座: ['一{1}山', '一{1}桥', '两{1}房'], 棵: ['一{1}树'], 只: ['四{1}鸽子', '一{1}羊', '一{1}船'], 朵: ['七{1}花', '一{1}白云'] }
  /* 期末再加课文里的（一条小黑狗、一把伞、一群大雁、一片叶子、一颗石子、一幅画） */
  var LIANG_F = { 条: ['一{1}小黑狗'], 把: ['一{1}伞'], 群: ['一{1}大雁', '一{1}小画家'], 片: ['一{1}叶子'], 颗: ['一{1}小石子'], 幅: ['一{1}画'],
    只: ['一{1}乌鸦', '一{1}小猴子'], 个: ['一{1}瓶子', '一{1}萝卜'], 朵: ['一{1}小花'], 座: ['一{1}山'] }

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
    { id: 'mn', u: 4, title: '悯农（其二）', author: ['唐', '李绅'], lines: ['锄禾日当午', '汗滴禾下土', '谁知盘中餐', '粒粒皆辛苦'] },
    /* 第五单元起（期末） */
    { id: 'qt', u: 5, title: '秋天', lines: ['天气凉了', '树叶黄了', '天那么蓝', '那么高'] },
    { id: 'jn', u: 5, title: '江南', lines: ['江南可采莲', '莲叶何田田', '鱼戏莲叶东', '鱼戏莲叶西'] },
    { id: 'xdl', u: 5, title: '雪地里的小画家', lines: ['小鸡画竹叶', '小狗画梅花', '小鸭画枫叶', '小马画月牙', '不用颜料不用笔', '几步就成一幅画'] },
    { id: 'yn', u: 5, title: '语文园地五 · 日积月累', lines: ['一年之计在于春', '一日之计在于晨', '一寸光阴一寸金', '寸金难买寸光阴'] },
    { id: 'dyg', u: 6, title: '对韵歌', lines: ['云对雨', '雪对风', '花对树', '鸟对虫', '山清对水秀', '柳绿对桃红'] },
    { id: 'sgq', u: 6, title: '升国旗', lines: ['五星红旗', '我们的国旗', '国歌声中', '徐徐升起', '向着国旗', '我们立正'] },
    { id: 'glyx', u: 6, title: '古朗月行（节选）', author: ['唐', '李白'], lines: ['小时不识月', '呼作白玉盘', '又疑瑶台镜', '飞在青云端'] },
    { id: 'xxdc', u: 7, title: '小小的船', lines: ['弯弯的月儿小小的船', '小小的船儿两头尖', '我在小小的船里坐', '只看见闪闪的星星蓝蓝的天'] },
    { id: 'ljb', u: 7, title: '两件宝', lines: ['人有两件宝', '双手和大脑', '双手会做工', '大脑会思考', '用手又用脑', '才能有创造'] },
    { id: 'zc', u: 7, title: '语文园地七 · 读一读，背一背', lines: ['早晨起来', '面向太阳', '前面是东', '后面是西', '左面是北', '右面是南'] },
    { id: 'bwb', u: 8, title: '比尾巴', lines: ['谁的尾巴长', '谁的尾巴短', '猴子的尾巴长', '兔子的尾巴短', '公鸡的尾巴弯', '鸭子的尾巴扁'] },
    { id: 'feng', u: 8, title: '风', author: ['唐', '李峤'], lines: ['解落三秋叶', '能开二月花', '过江千尺浪', '入竹万竿斜'] }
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
      } },
    /* 期末：卷一用课文原文（课内阅读），卷二用语文园地「和大人一起读」（像课外阅读），分值 14 / 16；拼音里 _ 表示这个字不单独注音（儿化「一会儿 yí huìr」） */
    { id: 'qiu', u: 5, kind: 'final', title: '秋天', from: '第五单元课文 1，原文',
      paras: [
        ['天气凉了，树叶黄了，一片片叶子从树上落下来。', 'tiān qì liáng le shù yè huáng le yí piàn piàn yè zi cóng shù shàng luò xià lái'],
        ['天那么蓝，那么高。一群大雁往南飞，一会儿排成个“人”字，一会儿排成个“一”字。', 'tiān nà me lán nà me gāo yì qún dà yàn wǎng nán fēi yí huìr _ pái chéng gè rén zì yí huìr _ pái chéng gè yī zì'],
        ['啊！秋天来了！', 'a qiū tiān lái le']
      ],
      qs: {
        base: [
          { s: 2, stem: '这篇课文一共有{1}个自然段。', a: '3' },
          { s: 2, stem: '天气{1}了，树叶{1}了。', a: '凉；黄' },
          { s: 3, stem: '一群大雁往{1}飞，一会儿排成个“{1}”字，一会儿排成个“{1}”字。', a: '南；人；一' },
          { s: 4, stem: '秋天的天是什么样的？那么{1}，那么{1}。', a: '蓝；高' },
          { s: 3, stem: '一片片叶子从树上落下来。对的打“√”，错的打“×”。（　）', a: '√' }
        ]
      } },
    { id: 'xue', u: 5, kind: 'final', title: '雪地里的小画家', from: '第五单元课文 3，原文', poem: true,
      paras: [
        ['下雪啦，下雪啦！', 'xià xuě la xià xuě la'],
        ['雪地里来了一群小画家。', 'xuě dì lǐ lái le yì qún xiǎo huà jiā'],
        ['小鸡画竹叶，小狗画梅花，', 'xiǎo jī huà zhú yè xiǎo gǒu huà méi huā'],
        ['小鸭画枫叶，小马画月牙。', 'xiǎo yā huà fēng yè xiǎo mǎ huà yuè yá'],
        ['不用颜料不用笔，', 'bú yòng yán liào bú yòng bǐ'],
        ['几步就成一幅画。', 'jǐ bù jiù chéng yì fú huà'],
        ['青蛙为什么没参加？', 'qīng wā wèi shén me méi cān jiā'],
        ['他在洞里睡着啦。', 'tā zài dòng lǐ shuì zháo la']
      ],
      qs: {
        base: [
          { s: 2, stem: '雪地里来了{}。', a: '一群小画家' },
          { s: 4, stem: '小鸡画{}，小狗画{}，小鸭画{}，小马画{}。', a: '竹叶；梅花；枫叶；月牙' },
          { s: 3, stem: '青蛙为什么没参加？{}', a: '他在洞里睡着啦' },
          { s: 2, stem: '小画家们是用笔画画的。对的打“√”，错的打“×”。（　）', a: '×' },
          { s: 3, stem: '这首儿歌一共有{1}句话。', a: '6' }
        ]
      } },
    { id: 'yz', u: 7, kind: 'final', title: '影子', from: '第七单元课文 6，原文', poem: true,
      paras: [
        ['影子在前，', 'yǐng zi zài qián'],
        ['影子在后，', 'yǐng zi zài hòu'],
        ['影子常常跟着我，', 'yǐng zi cháng cháng gēn zhe wǒ'],
        ['就像一条小黑狗。', 'jiù xiàng yì tiáo xiǎo hēi gǒu'],
        ['影子在左，', 'yǐng zi zài zuǒ'],
        ['影子在右，', 'yǐng zi zài yòu'],
        ['影子常常陪着我，', 'yǐng zi cháng cháng péi zhe wǒ'],
        ['它是我的好朋友。', 'tā shì wǒ de hǎo péng yǒu']
      ],
      qs: {
        base: [
          { s: 2, stem: '影子在{1}，影子在{1}。', a: '前；后' },
          { s: 3, stem: '影子常常跟着我，就像{}。', a: '一条小黑狗' },
          { s: 2, stem: '影子在{1}，影子在{1}。', a: '左；右' },
          { s: 2, stem: '它是我的{}。', a: '好朋友' },
          { s: 2, stem: '影子常常{1}着我，常常{1}着我。', a: '跟；陪' },
          { s: 3, stem: '影子常常陪着我。对的打“√”，错的打“×”。（　）', a: '√' }
        ]
      } },
    { id: 'wb', u: 8, kind: 'final', title: '比尾巴', from: '第八单元课文 8，原文', poem: true,
      paras: [
        ['谁的尾巴长？', 'shuí de wěi ba cháng'],
        ['谁的尾巴短？', 'shuí de wěi ba duǎn'],
        ['谁的尾巴好像一把伞？', 'shuí de wěi ba hǎo xiàng yì bǎ sǎn'],
        ['猴子的尾巴长。', 'hóu zi de wěi ba cháng'],
        ['兔子的尾巴短。', 'tù zi de wěi ba duǎn'],
        ['松鼠的尾巴好像一把伞。', 'sōng shǔ de wěi ba hǎo xiàng yì bǎ sǎn'],
        ['谁的尾巴弯？', 'shuí de wěi ba wān'],
        ['谁的尾巴扁？', 'shuí de wěi ba biǎn'],
        ['谁的尾巴最好看？', 'shuí de wěi ba zuì hǎo kàn'],
        ['公鸡的尾巴弯。', 'gōng jī de wěi ba wān'],
        ['鸭子的尾巴扁。', 'yā zi de wěi ba biǎn'],
        ['孔雀的尾巴最好看。', 'kǒng què de wěi ba zuì hǎo kàn']
      ],
      qs: {
        base: [
          { s: 2, stem: '猴子的尾巴{1}，兔子的尾巴{1}。', a: '长；短' },
          { s: 2, stem: '谁的尾巴好像一把伞？{}的尾巴。', a: '松鼠' },
          { s: 2, stem: '公鸡的尾巴{1}，鸭子的尾巴{1}。', a: '弯；扁' },
          { s: 2, stem: '谁的尾巴最好看？{}的尾巴。', a: '孔雀' },
          { s: 3, stem: '这首儿歌里一共有{1}个问句（带“？”的句子）。', a: '6' },
          { s: 3, stem: '兔子的尾巴长。对的打“√”，错的打“×”。（　）', a: '×' }
        ]
      } },
    { id: 'wy', u: 8, kind: 'final', title: '乌鸦喝水', from: '第八单元课文 9，原文',
      paras: [
        ['一只乌鸦口渴了，到处找水喝。乌鸦看见一个瓶子，瓶子里有水。但是，瓶子里水不多，瓶口又小，乌鸦喝不着水。怎么办呢？', 'yì zhī wū yā kǒu kě le dào chù zhǎo shuǐ hē wū yā kàn jiàn yí gè píng zi píng zi lǐ yǒu shuǐ dàn shì píng zi lǐ shuǐ bù duō píng kǒu yòu xiǎo wū yā hē bù zháo shuǐ zěn me bàn ne'],
        ['乌鸦看见旁边有许多小石子，想出办法来了。', 'wū yā kàn jiàn páng biān yǒu xǔ duō xiǎo shí zǐ xiǎng chū bàn fǎ lái le'],
        ['乌鸦把小石子一颗一颗地放进瓶子里。瓶子里的水渐渐升高，乌鸦就喝着水了。', 'wū yā bǎ xiǎo shí zǐ yì kē yì kē de fàng jìn píng zi lǐ píng zi lǐ de shuǐ jiàn jiàn shēng gāo wū yā jiù hē zháo shuǐ le']
      ],
      qs: {
        base: [
          { s: 2, stem: '这篇课文一共有{1}个自然段。', a: '3' },
          { s: 2, stem: '一只乌鸦口渴了，到处{}。', a: '找水喝' },
          { s: 4, stem: '乌鸦为什么喝不着水？瓶子里{}，瓶口{}。', a: '水不多；又小' },
          { s: 3, stem: '乌鸦想出了什么办法？在对的后面打“√”。', opts: ['把瓶子推倒（　）', '把小石子一颗一颗地放进瓶子里（　）'], a: '把小石子一颗一颗地放进瓶子里' },
          { s: 3, stem: '瓶子里的水渐渐升高了。对的打“√”，错的打“×”。（　）', a: '√' }
        ]
      } },
    { id: 'lb', u: 5, kind: 'final', title: '拔萝卜', from: '语文园地五「和大人一起读」，原文删去后半',
      paras: [
        ['老公公种了一个萝卜。萝卜长大了，老公公去地里拔萝卜。', 'lǎo gōng gong zhòng le yí gè luó bo luó bo zhǎng dà le lǎo gōng gong qù dì lǐ bá luó bo'],
        ['老公公拉着萝卜叶子，“嗨哟！嗨哟！”拔呀拔，拔不动。', 'lǎo gōng gong lā zhe luó bo yè zi hāi yō hāi yō bá ya bá bá bú dòng'],
        ['老公公喊老婆婆来帮忙。老婆婆拉着老公公，老公公拉着萝卜叶子，“嗨哟！嗨哟！”拔呀拔，拔不动。', 'lǎo gōng gong hǎn lǎo pó po lái bāng máng lǎo pó po lā zhe lǎo gōng gong lǎo gōng gong lā zhe luó bo yè zi hāi yō hāi yō bá ya bá bá bú dòng'],
        ['老婆婆喊小姑娘来帮忙，小姑娘喊小狗来帮忙，小狗喊小猫来帮忙……', 'lǎo pó po hǎn xiǎo gū niang lái bāng máng xiǎo gū niang hǎn xiǎo gǒu lái bāng máng xiǎo gǒu hǎn xiǎo māo lái bāng máng']
      ],
      qs: {
        up: [
          { s: 2, stem: '这篇短文一共有{1}个自然段。', a: '4' },
          { s: 2, stem: '老公公种了一个{}。', a: '萝卜' },
          { s: 4, stem: '谁来帮忙拔萝卜？照先后写：老婆婆、{}、{}、{}。', a: '小姑娘；小狗；小猫' },
          { s: 4, stem: '老婆婆拉着{}，老公公拉着{}。', a: '老公公；萝卜叶子' },
          { s: 2, stem: '用“＿＿”画出拔萝卜时喊的话。', a: '嗨哟！嗨哟！' },
          { s: 2, stem: '后来怎么样了？萝卜拔出来了吗？{}', a: '示例：大家一起拔，萝卜拔出来了。（说得通就给分）' }
        ]
      } },
    { id: 'hs', u: 6, kind: 'final', title: '小松鼠找花生', from: '语文园地六「和大人一起读」，缩短改写',
      paras: [
        ['大树旁边的地里长着许多花生。花生已经开花了，一朵朵金黄色的小花，在阳光下格外鲜艳。', 'dà shù páng biān de dì lǐ zhǎng zhe xǔ duō huā shēng huā shēng yǐ jīng kāi huā le yì duǒ duǒ jīn huáng sè de xiǎo huā zài yáng guāng xià gé wài xiān yàn'],
        ['小松鼠问鼹鼠：“这是什么花啊？”鼹鼠说：“这是花生的花。到了秋天，会结花生。”', 'xiǎo sōng shǔ wèn yǎn shǔ zhè shì shén me huā a yǎn shǔ shuō zhè shì huā shēng de huā dào le qiū tiān huì jiē huā shēng'],
        ['小松鼠每天都到地里去，看看结花生了没有。他等啊，等啊，等到花都落光了，也没看见花生。', 'xiǎo sōng shǔ měi tiān dōu dào dì lǐ qù kàn kan jiē huā shēng le méi yǒu tā děng a děng a děng dào huā dōu luò guāng le yě méi kàn jiàn huā shēng'],
        ['小松鼠感到很奇怪，自言自语地说：“是谁把花生摘走了呢？”', 'xiǎo sōng shǔ gǎn dào hěn qí guài zì yán zì yǔ de shuō shì shuí bǎ huā shēng zhāi zǒu le ne']
      ],
      qs: {
        up: [
          { s: 2, stem: '这篇短文一共有{1}个自然段。', a: '4' },
          { s: 2, stem: '花生的小花是{}色的。', a: '金黄' },
          { s: 2, stem: '鼹鼠说，到了{}，会结花生。', a: '秋天' },
          { s: 3, stem: '小松鼠每天都到地里去做什么？{}', a: '看看结花生了没有' },
          { s: 2, stem: '小松鼠看见花生了吗？在对的后面打“√”。', opts: ['看见了（　）', '没看见（　）'], a: '没看见' },
          { s: 2, stem: '用“＿＿”画出小松鼠自言自语说的话。', a: '是谁把花生摘走了呢？' },
          { s: 3, stem: '花都落光了。对的打“√”，错的打“×”。（　）', a: '√' }
        ]
      } },
    { id: 'hz', u: 7, kind: 'final', title: '猴子捞月亮', from: '语文园地七「和大人一起读」，缩短改写',
      paras: [
        ['有只小猴子在井边玩。他往井里一看，里面有个月亮。小猴子叫起来：“糟啦，糟啦！月亮掉在井里啦！”', 'yǒu zhī xiǎo hóu zi zài jǐng biān wán tā wǎng jǐng lǐ yí kàn lǐ miàn yǒu gè yuè liang xiǎo hóu zi jiào qǐ lái zāo la zāo la yuè liang diào zài jǐng lǐ la'],
        ['大猴子、老猴子听见了，都跑过来，跟着叫起来。', 'dà hóu zi lǎo hóu zi tīng jiàn le dōu pǎo guò lái gēn zhe jiào qǐ lái'],
        ['猴子们爬上了井旁边的大树，一只拉一只，一直挂到井里头。小猴子伸手去捞月亮，手刚碰到水，月亮就不见了。', 'hóu zi men pá shàng le jǐng páng biān de dà shù yì zhī lā yì zhī yì zhí guà dào jǐng lǐ tou xiǎo hóu zi shēn shǒu qù lāo yuè liang shǒu gāng pèng dào shuǐ yuè liang jiù bú jiàn le'],
        ['老猴子一抬头，看见月亮还在天上。他说：“不用捞了，月亮还好好地挂在天上呢！”', 'lǎo hóu zi yì tái tóu kàn jiàn yuè liang hái zài tiān shàng tā shuō bú yòng lāo le yuè liang hái hǎo hǎo de guà zài tiān shàng ne']
      ],
      qs: {
        up: [
          { s: 2, stem: '这篇短文一共有{1}个自然段。', a: '4' },
          { s: 2, stem: '小猴子在{}玩。', a: '井边' },
          { s: 3, stem: '小猴子往井里一看，以为月亮{}。', a: '掉在井里了' },
          { s: 2, stem: '猴子们是怎样捞月亮的？在对的后面打“√”。', opts: ['一只拉一只，挂到井里（　）', '跳进井里（　）'], a: '一只拉一只，挂到井里' },
          { s: 2, stem: '小猴子的手刚碰到水，月亮就{}。', a: '不见了' },
          { s: 2, stem: '月亮真的掉在井里了吗？{}', a: '没有，月亮还在天上' },
          { s: 3, stem: '老猴子一抬头，看见月亮还在天上。对的打“√”，错的打“×”。（　）', a: '√' }
        ]
      } }
  ]

  /* ---------- 各大题 ---------- */

  var TAGS = {
    'yw-sm': '写声母韵母', 'yw-pin': '拼音节', 'yw-tone': '标声调', 'yw-fen': '音节分类', 'yw-pick': '选读音',
    'yw-xie': '看拼音写字词', 'yw-bh': '笔画笔顺', 'yw-zi': '加一笔', 'yw-bi': '比一比组词', 'yw-lian': '连一连',
    'yw-liang': '量词', 'yw-shi': '时间词', 'yw-cy': '成语填数字', 'yw-bei': '背诵填空', 'yw-yd': '短文阅读', 'yw-kai': '说一说', 'yw-fan': '反义词', 'yw-jia': '加一加', 'yw-suyu': '俗语连一连', 'yw-ju': '句子练习'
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
      if (!parsePy(c.py).t) return false /* 轻声的不出 */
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
  /* 多音字成对出（两个词里同一个字读法不同），干扰项就是另一个读音 */
  var POLY_PAIRS = [
    [['数学', 0, 'shù', 3, 'shǔ'], ['数一数', 0, 'shǔ', 3, 'shù']],
    [['自行车', 1, 'xíng', 4, 'háng'], ['树成行', 2, 'háng', 4, 'xíng']],
    [['尾巴长', 2, 'cháng', 8, 'zhǎng'], ['长出', 0, 'zhǎng', 8, 'cháng']],
    [['喝着水', 1, 'zháo', 8, 'zhe'], ['跟着', 1, 'zhe', 7, 'zháo']],
    [['地里', 0, 'dì', 5, 'de'], ['顽皮地', 2, 'de', 5, 'dì']],
    [['数不清', 0, 'shǔ', 8, 'shù'], ['数学', 0, 'shù', 8, 'shǔ']]
  ]
  var CTX = [
    ['马路', 1, 'lù', 2], ['大地', 1, 'dì', 1], ['下棋', 1, 'qí', 3], ['积木', 0, 'jī', 3], ['读书', 1, 'shū', 3],
    ['星期', 1, 'qī', 3], ['语文', 0, 'yǔ', 3], ['写字', 1, 'zì', 3], ['白菜', 1, 'cài', 4], ['小桥', 1, 'qiáo', 4],
    ['草原', 0, 'cǎo', 4], ['蓝天', 0, 'lán', 4], ['今年', 0, 'jīn', 4], ['明天', 0, 'míng', 4], ['坐下', 0, 'zuò', 1],
    ['站好', 0, 'zhàn', 1], ['山川', 1, 'chuān', 1], ['学校', 1, 'xiào', 2], ['名字', 0, 'míng', 2], ['姓名', 0, 'xìng', 2],
    ['昨天', 0, 'zuó', 4], ['晚上', 0, 'wǎn', 4], ['流水', 0, 'liú', 4], ['西瓜', 1, 'guā', 4], ['冰天雪地', 0, 'bīng', 4],
    ['秋天', 0, 'qiū', 5], ['树叶', 0, 'shù', 5], ['江南', 0, 'jiāng', 5], ['青蛙', 1, 'wā', 5], ['春天', 0, 'chūn', 5], ['竹叶', 0, 'zhú', 5],
    ['森林', 0, 'sēn', 6], ['尘土', 0, 'chén', 6], ['作业', 0, 'zuò', 6], ['早上', 0, 'zǎo', 6], ['国旗', 1, 'qí', 6], ['老师', 1, 'shī', 6], ['门卫', 1, 'wèi', 6],
    ['船儿', 0, 'chuán', 7], ['影子', 0, 'yǐng', 7], ['朋友', 0, 'péng', 7], ['做工', 0, 'zuò', 7], ['姐姐', 0, 'jiě', 7],
    ['雨伞', 1, 'sǎn', 8], ['回答', 1, 'dá', 8], ['许多', 0, 'xǔ', 8], ['拼音', 0, 'pīn', 8], ['短短的', 0, 'duǎn', 8], ['最好', 0, 'zuì', 8]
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
      /* 多音字挑一对（期末两对）两条都出，再配别的词 */
      var pairs = POLY_PAIRS.filter(function (pp) { return pp[0][3] <= upTo && pp[1][3] <= upTo })
      var polyN = upTo >= 8 ? 2 : 1
      var chosenP = []
      shuffle(pairs).forEach(function (pp) {
        if (chosenP.length < polyN && !chosenP.some(function (c) { return c[0][0] === pp[0][0] || c[1][0] === pp[1][0] || c[0][0] === pp[1][0] })) chosenP.push(pp)
      })
      var poly = [].concat.apply([], chosenP)
      var restAll = shuffle(CTX.filter(function (x) { return x[3] <= upTo }))
      var outU = poly.map(function (x) { return pickItem(x[0], x[1], x[2], upTo, x[4]) })
      for (var r = 0; r < restAll.length && outU.length < n; r++) {
        var it = pickItem(restAll[r][0], restAll[r][1], restAll[r][2], upTo)
        if (it) outU.push(it)
      }
      return shuffle(outU)
    }
    /* 有干扰读音可出的字才出 */
    var out = []
    var cs = shuffle(uniqBy(chars.filter(function (c) { return parsePy(c.py).t }), function (c) { return c.ch }))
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
    var unitOf = {}
    Object.keys(XIE_U).forEach(function (u) { XIE_U[u].forEach(function (c) { unitOf[c.ch] = Number(u) }) })
    return WORDS.map(function (w) {
      var p = w.split(' ')
      return { w: p[0], py: p.slice(1), u: Math.max.apply(null, p[0].split('').map(function (ch) { return unitOf[ch] || 99 })) }
    }).filter(function (x) { return x.w.split('').every(function (ch) { return have[ch] }) })
  }
  function secXie(xie, up, kind) {
    var words = wordPool(xie)
    /* 期末：词语都用下半学期（第五单元起）学的字 */
    if (kind === 'final') words = words.filter(function (x) { return x.u >= 5 || x.w.length === 4 })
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
      /* 基础：期中 3 个词 + 10 个单字；期末词多，6 个词 + 4 个单字。都是 16 个字 */
      var twoOnly = other.filter(function (x) { return x.w.length === 2 })
      var ws = twoOnly.length > 20 ? take(twoOnly, 6) : take(other, 2).concat(nums.slice(0, 1))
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
  function secBei(upTo, writable, known, up, kind) {
    var pieces = BEI.filter(function (p) { return p.u <= upTo })
    var n = up ? 5 : kind === 'final' ? 7 : 6
    /* 期末多出下半学期的篇目：先保证一半以上出自第五单元以后 */
    var order = kind === 'final' ? shuffle(pieces.filter(function (x) { return x.u >= 5 })).concat(shuffle(pieces.filter(function (x) { return x.u < 5 }))).slice(0, n + 2) : shuffle(pieces)
    var items = []
    for (var i = 0; items.length < n; i++) {
      var p = order[i % order.length]
      var ks = []
      for (var e = 0; e + 1 < p.lines.length; e += 2) if (!items.some(function (x) { return x.key === p.id + e })) ks.push(e)
      if (!ks.length) continue
      var k = pick(ks)
      items.push(beiItem(p, k, writable, known))
    }
    if (up) {
      var poets = pieces.filter(function (p) { return p.author && (kind !== 'final' || p.u >= 5) })
      var pp = pick(poets)
      items.push({ kind: 'fill', stem: '《' + pp.title + '》是{1}代诗人{}写的。', answer: pp.author[0] + '；' + pp.author[1], key: pp.id + 'au' })
    }
    return items
  }

  function secYd(upTo, up, avoid, kind) {
    var lv = up ? 'up' : 'base'
    var pool = READ.filter(function (r) { return r.u <= upTo && r.id !== avoid && (r.kind || 'mid') === kind && r.qs[lv] })
    var r = pick(pool)
    var qs = r.qs[lv]
    return {
      pre: { type: 'passage', id: r.id, title: r.title, poem: !!r.poem, paras: r.paras.map(function (p) { return { text: p[0], py: p[1].split(' ') } }) },
      items: qs.map(function (q, i) {
        var it = { kind: 'fill', stem: q.stem, answer: q.a, key: r.id + (up ? 'u' : 'b') + i, pts: q.s }
        if (q.opts) it.opts = q.opts
        return it
      })
    }
  }

  /* 反义词：基础卷给前一个写后一个，提高卷两头都有；一张卷里一个字只出现一次 */
  function secFan(known, up) {
    var used = {}
    var list = shuffle(FAN.filter(function (p) { return known[p[0]] && known[p[1]] })).filter(function (p) {
      if (used[p[0]] || used[p[1]]) return false
      used[p[0]] = used[p[1]] = 1
      return true
    }).slice(0, 6)
    return list.map(function (p) {
      var flip = up && rnd() < 0.5
      return { kind: 'fill', stem: (flip ? p[1] : p[0]) + '—{1}', answer: flip ? p[0] : p[1], key: p[0] + p[1] }
    })
  }
  function secJia() {
    return take(JIA, 6).map(function (x) { return { kind: 'fill', stem: x[0] + ' = {1}', answer: x[1], key: x[1] } })
  }
  function secSuyu() {
    var top = shuffle(SUYU).slice(0, 6)
    return [{ kind: 'lian', stem: '', fig: { type: 'lian', v: true, top: top.map(function (x) { return x[0] }), bottom: shuffle(top.map(function (x) { return x[1] })) },
      answer: top.map(function (x) { return x[0] + '，' + x[1] }).join('　'), key: 'suyu' }]
  }
  function secJu() {
    return take(JU, 4).map(function (x, i) { return { kind: 'fill', stem: x.stem, answer: x.a, key: 'ju' + JU.indexOf(x), pts: x.s } })
  }
  function secLiangF(up) {
    var ws = take(Object.keys(LIANG_F), 4)
    return {
      pre: up ? null : { type: 'bank', words: shuffle(ws) },
      items: ws.map(function (w) { return { kind: 'fill', stem: pick(LIANG_F[w]), answer: w, key: w } })
    }
  }
  function secBhF(xie) {
    var pool = xie.filter(function (c) { return c.strokes.length >= 3 })
    var cnt = take(pool, 2).map(function (c) {
      var k = ri(2, c.strokes.length)
      return { kind: 'fill', stem: '「' + c.ch + '」一共有{1}画，第 ' + k + ' 笔是{}。', answer: c.strokes.length + '；' + c.strokes[k - 1], key: c.ch }
    })
    var names = ['先横后竖', '先撇后捺', '从上到下', '从左到右', '先外后内', '先中间后两边']
    var rule = take(Object.keys(GUIZE), 2).map(function (ch) {
      var right = rnd() < 0.5
      var said = right ? GUIZE[ch] : pick(names.filter(function (n) { return n !== GUIZE[ch] }))
      return { kind: 'fill', stem: '写「' + ch + '」的笔顺规则是“' + said + '”。对的打“√”，错的打“×”。{1}', answer: right ? '√' : '×（是' + GUIZE[ch] + '）', key: ch + said }
    })
    return cnt.concat(rule)
  }
  function secKaiF() {
    return [{ kind: 'fill', stem: '人有两件宝，双手和大脑。你的双手会做什么？我的双手会{}，还会{}。', answer: '示例：写字；画画（说得通就给分，不会写的字写拼音）', key: 'kaif' }]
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
    var only = opts.only && opts.only.length ? opts.only : null
    /* 错题练习卷里有期末才有的题型（反义词、加一加、俗语、句子），就按期末范围出 */
    if (only && only.some(function (t) { return ['yw-fan', 'yw-jia', 'yw-suyu', 'yw-ju'].indexOf(t) >= 0 })) kind = 'final'
    var upTo = BOOK.choices[kind].indexOf(opts.upTo) >= 0 ? opts.upTo : BOOK[kind === 'final' ? 'final' : 'midterm']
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
    if (kind === 'final') {
      PLAN_BASE = [['yw-pin', '拼一拼，写音节', 'blank'], ['yw-tone', '看汉字，给音节标上声调', 'blank'], ['yw-pick', '选出正确的读音，打“√”', 1],
        ['yw-xie', '看拼音，写词语', 'char'], ['yw-bh', '数一数，填一填', 'blank'], ['yw-zi', '加一笔，变新字', 'blank'], ['yw-bi', '比一比，再组词', 'blank'],
        ['yw-fan', '写出意思相反的字', 'blank'], ['yw-liang', '选一选，填量词', 'blank'], ['yw-lian', '读一读，连一连', 6],
        ['yw-bei', '背一背，填一填', 'blank'], ['yw-yd', '读课文，做一做', 'pts']]
      PLAN_UP = [['yw-pin', '拼一拼，写音节', 'blank'], ['yw-fen', '音节分分类', 2], ['yw-pick', '给加点的字选正确的读音，打“√”', 1],
        ['yw-xie', '看拼音，写词语', 'char'], ['yw-bh', '笔画笔顺', 'blank'], ['yw-jia', '加一加，变新字', 'blank'], ['yw-fan', '写出意思相反的字', 'blank'],
        ['yw-suyu', '连一连，读一读', 6], ['yw-ju', '句子练习', 'pts'], ['yw-liang', '填上合适的量词', 'blank'],
        ['yw-bei', '背一背，填一填', 'blank'], ['yw-yd', '读短文，做一做', 'pts'], ['yw-kai', '说一说，写一写', 'blank2']]
    }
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
        case 'yw-pin': items = secPin(chars, upTo, up, kind === 'final' ? (up ? 6 : 8) : (up ? 8 : 10)); break
        case 'yw-tone': items = secTone(chars, upTo, up, 6); break
        case 'yw-fen': var fen = secFen(chars, upTo); items = fen.items; pre = fen.pre; break
        case 'yw-pick': items = secPick(chars, upTo, up, kind === 'final' ? 8 : (up ? 8 : 10)); break
        case 'yw-xie': items = secXie(xie, up, kind); break
        case 'yw-bh': items = kind === 'final' && up ? secBhF(xie) : secBh(xie, up); break
        case 'yw-zi': items = secZi(known, up); break
        case 'yw-bi': items = secBi(known); break
        case 'yw-lian': items = secLian(chars, upTo, up); break
        case 'yw-liang':
          if (kind === 'final') { var lf = secLiangF(up); items = lf.items; pre = lf.pre } else { items = secLiang(); pre = { type: 'bank', words: shuffle(Object.keys(LIANG)) } }
          break
        case 'yw-fan': items = secFan(known, up); break
        case 'yw-jia': items = secJia(); break
        case 'yw-suyu': items = secSuyu(); break
        case 'yw-ju': items = secJu(); break
        case 'yw-shi': items = secShi(); break
        case 'yw-cy': items = secCy(); break
        case 'yw-bei': items = secBei(upTo, writable, known, up, kind); break
        case 'yw-yd': var yd = secYd(upTo, up, opts.avoid, kind); items = yd.items; pre = yd.pre; break
        case 'yw-kai': items = kind === 'final' ? secKaiF() : secKai(); break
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
      if (id === 'yw-lian' || id === 'yw-suyu') note = '连对一个 1 分'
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
