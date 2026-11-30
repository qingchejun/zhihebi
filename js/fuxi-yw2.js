/**
 * 语文复习卷 · 统编版二年级上册（2026-11-30 起期中、期末）。
 *
 * 题型照各地二上期末卷整理（docs/superpowers/specs/2026-11-30-grade2a-yuwen-qimo.md）：看拼音写词语、多音字选读音、
 * 部首查字法、形近字选字、补全词语、句子、背诵填空、课内阅读、留言条、写话。
 * 站长定的规矩和一年级一样（js/fuxi-yw.js）：只用统编课本——词语来自书后词语表（js/shizi-ci-data.js），
 * 古诗来自 js/shizi-shi-data.js，日积月累、成语、形近字、句子、课文都从课本原页（国家中小学智慧教育平台，2025 版）逐字核过；
 * 真卷里的课外短文换成课文原文，看图写话换成课本里的写话题目（文字，不配图）。
 *
 * 和一年级语文卷同样的返回形状，js/fuxi-main.js 按语文课本挑用哪个。
 * 题目对象：{ kind, stem, answer, pts?, opts?, py? }；stem 里 {1} 一个字的括号、{} 长括号、{_} 一条长横线；
 * kind 'tzg' 看拼音写词语；kind 'xh' 写话（下面留格子线）。
 * 无 DOM 依赖，node 下由 tools/check-fuxi-yw2.js 校验（要先 require js/shizi-ci-data.js、js/shizi-shi-data.js）。
 */
;(function (root) {
  'use strict'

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
    id: 'rj2a',
    name: '统编版二年级上册',
    units: ['', '第一单元', '第二单元（识字）', '第三单元', '第四单元', '第五单元', '第六单元', '第七单元', '第八单元'],
    midterm: 4,
    final: 8,
    choices: { mid: [4], final: [8] }
  }

  /* 词语表的课号 → 第几单元（课本目录） */
  function unitOf(lesson) {
    var m = /^课文 (\d+)/.exec(lesson)
    if (m) {
      var k = Number(m[1])
      return k <= 3 ? 1 : k <= 6 ? 3 : k <= 10 ? 4 : k <= 13 ? 5 : k <= 17 ? 6 : k <= 20 ? 7 : 8
    }
    if (/^识字/.test(lesson)) return 2
    var g = /语文园地(.)/.exec(lesson)
    return g ? '一二三四五六七八'.indexOf(g[1]) + 1 : 0
  }

  /* ---------- 课本内容（都从课本原页核过） ---------- */

  /* 多音字：[字, [读音, 词], [读音, 词]]，词用课本里的（课文、词语表、日积月累），少数是最常见的词 */
  var DUO = [
    ['长', ['cháng', '长短'], ['zhǎng', '长大'], 1],
    ['发', ['fā', '出发'], ['fà', '头发'], 1],
    ['为', ['wéi', '四海为家'], ['wèi', '因为'], 1],
    ['种', ['zhǒng', '种子'], ['zhòng', '种树'], 3],
    ['好', ['hǎo', '好像'], ['hào', '好客'], 4],
    ['数', ['shǔ', '数星星'], ['shù', '数学'], 3],
    ['应', ['yìng', '不应人'], ['yīng', '应该'], 3],
    ['空', ['kōng', '天空'], ['kòng', '空地'], 1],
    ['号', ['háo', '寒号鸟'], ['hào', '号码'], 4],
    ['重', ['chóng', '重复'], ['zhòng', '重量'], 5],
    ['着', ['zháo', '着急'], ['zhe', '看着'], 5],
    ['得', ['dé', '得到'], ['de', '大得很'], 5],
    ['只', ['zhī', '船只'], ['zhǐ', '只有'], 7],
    ['见', ['xiàn', '风吹草低见牛羊'], ['jiàn', '看见'], 7],
    ['似', ['sì', '天似穹庐'], ['shì', '似的'], 7],
    ['处', ['chù', '到处'], ['chǔ', '相处'], 2],
    ['曲', ['qǔ', '歌曲'], ['qū', '弯曲'], 3],
    ['都', ['dōu', '都是'], ['dū', '首都'], 1],
    ['教', ['jiāo', '教书'], ['jiào', '教室'], 1]
  ]

  /* 部首查字法（语文园地二教）：字 部首 除去部首几画 拼音；画数按 js/shizi-xie-data.js 的笔画算出来（tools/check-fuxi-yw2.js 核对） */
  var CHA = ('宽宀7kuān 孩子6hái 洋氵6yáng 海氵7hǎi 作亻5zuò 法氵5fǎ 胆月5dǎn 肚月3dù 识讠5shí 转车4zhuǎn 块土4kuài 座广7zuò ' +
    '园囗4yuán 群羊7qún 领页5lǐng 树木5shù 杨木3yáng 松木4sōng 柏木5bǎi 桂木6guì 拍扌5pāi 休亻4xiū 保亻7bǎo 护扌4hù 肥月4féi ' +
    '体亻5tǐ 诚讠6chéng 提扌9tí 圆囗7yuán 挂扌6guà 玩王4wán 活氵6huó 给纟6gěi 诉讠5sù 晚日7wǎn 奶女2nǎi 您心7nín 很彳6hěn ' +
    '铁钅5tiě 环王4huán 炉火4lú 烟火6yān 银钅6yín 仙亻3xiān 顶页2dǐng 位亻5wèi 狗犭5gǒu 湖氵9hú 城土6chéng 枝木4zhī 钉钅2dìng ' +
    '味口5wèi 话讠6huà 抬扌5tái 信亻7xìn 冻冫5dòng 做亻9zuò 冷冫5lěng 像亻11xiàng 种禾4zhòng 棵木8kē 想心9xiǎng 怪忄5guài ' +
    '货贝4huò 科禾4kē 楼木9lóu 视礻4shì 路足6lù 裤衤7kù 村木3cūn 被衤5bèi 猫犭8māo 船舟5chuán 论讠4lùn 该讠6gāi 伙亻4huǒ ' +
    '伴亻5bàn 汽氵4qì 闭门3bì 忙忄3máng').split(' ').map(function (s) {
    var m = /^(.)(.)(\d+)(.+)$/.exec(s)
    return { ch: m[1], bs: m[2], n: Number(m[3]), py: m[4] }
  })
  /* 这个字在第几单元的写字表里（期中只查前四单元的字） */
  var XIE_U = { 1: '两条哪宽那短孩成升连起海洋许作法如果已经别轻发胆肚识转夹', 2: '处块座园群队领树之杨松柏化金桂拍世界彩丛休朋友保护季肥农事谷体辛苦初年丑诚',
    3: '丽提吗圆哥秋挂啊宝玩活些总给诉曲名香数晚奶您爷很变勺张汉图泥铁环', 4: '依尽穷层照炉烟川直银仙顶巨位闪狗形状湖区胜岛弯现就外份枝客城市孔钉味号丰' }
  function chaUnit(ch) {
    for (var u = 1; u <= 4; u++) if (XIE_U[u].indexOf(ch) >= 0) return u
    return 5
  }

  /* 形近字、同音字（语文园地三、六、七）：[字们, 词们]，词里的「_」是要填的那个字 */
  var XING = [
    [['青', '清', '晴', '情'], ['_草', '_水', '_天', '心_'], 6],
    [['巴', '把', '爸', '吧'], ['尾_', '一_伞', '_爸', '走_'], 6],
    [['包', '饱', '抱', '炮'], ['书_', '吃_', '_住', '鞭_'], 6],
    [['方', '放', '防', '房'], ['_向', '_学', '消_', '_子'], 6],
    [['马', '妈', '蚂', '吗'], ['小_', '_妈', '_蚁', '好_'], 6],
    [['峰', '蜂', '锋'], ['山_', '蜜_', '刀_'], 6],
    [['进', '近'], ['_来', '远_'], 3],
    [['坐', '座'], ['_下', '_位'], 3],
    [['带', '戴'], ['彩_', '穿_'], 7],
    [['以', '已'], ['_后', '_经'], 7],
    [['再', '在'], ['_见', '正_'], 7],
    [['士', '土'], ['战_', '_地'], 7],
    [['园', '圆'], ['果_', '_心'], 7],
    [['汽', '气'], ['_水', '_体'], 7],
    [['做', '作'], ['_事', '_家'], 7]
  ]

  /* 四字词语（语文园地三、五、七、八），[词, 单元] */
  var CY = [['含苞欲放', 3], ['花红柳绿', 3], ['百花争艳', 3], ['春色满园', 3],
    ['不言不语', 5], ['只言片语', 5], ['豪言壮语', 5], ['少言寡语', 5], ['三言两语', 5], ['自言自语', 5], ['千言万语', 5], ['甜言蜜语', 5],
    ['云开雾散', 7], ['微风习习', 7], ['云雾缭绕', 7], ['寒风呼啸', 7], ['冰天雪地', 7], ['鹅毛大雪', 7], ['风雨交加', 7], ['电闪雷鸣', 7],
    ['狼吞虎咽', 8], ['龙飞凤舞', 8], ['鸡鸣狗吠', 8], ['惊弓之鸟', 8], ['漏网之鱼', 8], ['害群之马', 8], ['胆小如鼠', 8], ['如虎添翼', 8], ['如鱼得水', 8]]

  /* 对对子（语文园地二识字加油站）、颜色词（语文园地四字词句运用）：期中卷用（期中范围里的字词题少） */
  var DUI = [['美', '丑'], ['爱', '恨'], ['真诚', '虚假'], ['热忱', '冷漠'], ['贫', '富'], ['冷', '暖'], ['饥寒', '温饱'], ['索取', '奉献']]
  var SE = [['白', '雪白、米白、奶白'], ['红', '火红、桃红、枣红'], ['黄', '土黄、鹅黄、金黄'], ['绿', '草绿、翠绿、墨绿']]

  /* 日积月累（不含古诗）：[前半, 后半, 单元, 出处] */
  var ZL = [
    ['一九二九不出手，', '三九四九冰上走。', 2, '数九歌'], ['五九六九，沿河看柳，', '七九河开，八九雁来。', 2, '数九歌'],
    ['九九加一九，', '耕牛遍地走。', 2, '数九歌'],
    ['有山皆图画，', '无水不文章。', 4], ['白马西风塞上，', '杏花烟雨江南。', 4], ['清风明月本无价，', '近水远山皆有情。', 4],
    ['雾锁山头山锁雾，', '天连水尾水连天。', 4],
    ['黑发不知勤学早，', '白首方悔读书迟。', 5], ['一日读书一日功，', '一日不读十日空。', 5], ['书山有路勤为径，', '学海无涯苦作舟。', 5],
    ['有志者', '事竟成。', 6, '《后汉书》'], ['穷且益坚，', '不坠青云之志。', 6, '王勃'],
    ['己所不欲，', '勿施于人。', 8, '《论语》'], ['与朋友交，', '言而有信。', 8, '《论语》'], ['不以规矩，', '不能成方圆。', 8, '《孟子》']
  ]

  /* 句子练习（课文、语文园地原句）：s 分值；a 答案（示例的写明「示例」） */
  var JU = [
    { u: 3, k: 'dian', stem: '给句子加上标点：一阵秋风吹过{1}树叶像蝴蝶一样飘落下来{1}', a: '，。', s: 2 },
    { u: 3, k: 'dian', stem: '给句子加上标点：我打开窗户一看{1}竟然下雪了{1}', a: '，！', s: 2 },
    { u: 3, k: 'dian', stem: '给句子加上标点：这棵树的叶子真奇怪{1}是什么树呢{1}', a: '，？', s: 2 },
    { u: 5, k: 'fan', stem: '换个说法，意思不变：叶子上的虫还用治？{_}', a: '叶子上的虫不用治。', s: 2 },
    { u: 5, k: 'fan', stem: '换个说法，意思不变：有几个虫子怕什么！{_}', a: '有几个虫子不可怕。', s: 2 },
    { u: 4, k: 'fan', stem: '换个说法，意思不变：那美丽如画的山水，怎能不令人流连忘返？{_}', a: '那美丽如画的山水令人流连忘返。', s: 2 },
    { u: 5, k: 'fang', stem: '照样子写一写。冻得直打哆嗦　热得直冒汗　冷得像冰窖　热得像{}', a: '蒸笼', s: 1 },
    { u: 4, k: 'fang', stem: '照样子写一写。爸爸的鞋像小船。柳条像{_}。', a: '示例：柳条像姑娘的长辫子（说得通就给分）', s: 2 },
    { u: 5, k: 'fang', stem: '照样子加上合适的词语：细长的葫芦藤　{}的天空　{}的气球', a: '示例：蓝蓝的天空、五颜六色的气球（说得通就给分）', s: 2 }
  ]

  /* 课内阅读：课文原文（带拼音，课本二上全文注音），「_」是不单独注音的字（哪儿 nǎr 的「儿」） */
  var READ = [
    {
      id: 'zwmm', u: 1, title: '植物妈妈有办法（节选）', poem: true,
      paras: [
        ['孩子如果已经长大，', 'hái zi rú guǒ yǐ jīng zhǎng dà'],
        ['就得告别妈妈，四海为家。', 'jiù děi gào bié mā ma sì hǎi wéi jiā'],
        ['牛马有脚，鸟有翅膀，', 'niú mǎ yǒu jiǎo niǎo yǒu chì bǎng'],
        ['植物旅行又用什么办法？', 'zhí wù lǚ xíng yòu yòng shén me bàn fǎ'],
        ['蒲公英妈妈准备了降落伞，', 'pú gōng yīng mā ma zhǔn bèi le jiàng luò sǎn'],
        ['把它送给自己的娃娃。', 'bǎ tā sòng gěi zì jǐ de wá wa'],
        ['只要有风轻轻吹过，', 'zhǐ yào yǒu fēng qīng qīng chuī guò'],
        ['孩子们就乘着风纷纷出发。', 'hái zi men jiù chéng zhe fēng fēn fēn chū fā'],
        ['苍耳妈妈有个好办法，', 'cāng ěr mā ma yǒu gè hǎo bàn fǎ'],
        ['她给孩子穿上带刺的铠甲。', 'tā gěi hái zi chuān shàng dài cì de kǎi jiǎ'],
        ['只要挂住动物的皮毛，', 'zhǐ yào guà zhù dòng wù de pí máo'],
        ['孩子们就能去田野、山洼。', 'hái zi men jiù néng qù tián yě shān wā']
      ],
      qs: {
        base: [
          { s: 1, stem: '这几节诗写了{1}种植物妈妈的办法。', a: '2' },
          { s: 2, stem: '蒲公英妈妈准备了{}，苍耳妈妈给孩子穿上{}。', a: '降落伞；带刺的铠甲' },
          { s: 2, stem: '蒲公英的孩子靠{}去旅行，苍耳的孩子靠{}去旅行。', a: '风；动物（挂住动物的皮毛）' },
          { s: 2, stem: '“四海为家”的“为”读{}。', a: 'wéi' },
          { s: 2, stem: '苍耳的孩子们能去哪里？{}', a: '田野、山洼' },
          { s: 3, stem: '你还知道哪种植物是怎样把种子送出去的？{_}', a: '示例：豌豆妈妈让豆荚晒在太阳底下，豆荚炸开，孩子们就蹦着跳着离开妈妈（说得通就给分）' }
        ],
        up: [
          { s: 1, stem: '这几节诗写了{1}种植物妈妈的办法。', a: '2' },
          { s: 2, stem: '诗里提了一个问题，把它抄下来：{_}', a: '植物旅行又用什么办法？' },
          { s: 2, stem: '“纷纷”是什么意思？在对的后面打“√”。', opts: ['一个接一个，很多很多（　）', '一个人慢慢地（　）'], a: '一个接一个，很多很多' },
          { s: 2, stem: '蒲公英的孩子靠{}去旅行，苍耳的孩子靠{}去旅行。', a: '风；动物（挂住动物的皮毛）' },
          { s: 3, stem: '用“只要……就……”说一句话：{_}', a: '示例：只要我每天读书，就能认识更多的字（说得通就给分）' },
          { s: 3, stem: '为什么说植物妈妈“有办法”？{_}', a: '示例：她们能想办法让孩子离开妈妈，到别的地方去安家（意思对就给分）' },
          { s: 3, stem: '你还知道哪种植物是怎样把种子送出去的？{_}', a: '示例：豌豆妈妈让豆荚晒在太阳底下，豆荚炸开，孩子们就蹦着跳着离开妈妈（说得通就给分）' }
        ]
      }
    },
    {
      id: 'zjgt', u: 5, title: '坐井观天（节选）',
      paras: [
        ['青蛙坐在井里。小鸟飞来，落在井沿上。', 'qīng wā zuò zài jǐng lǐ xiǎo niǎo fēi lái luò zài jǐng yán shàng'],
        ['青蛙问小鸟：“你从哪儿来呀？”', 'qīng wā wèn xiǎo niǎo nǐ cóng nǎr _ lái ya'],
        ['小鸟回答说：“我从天上来，飞了一百多里，口渴了，下来找点儿水喝。”', 'xiǎo niǎo huí dá shuō wǒ cóng tiān shàng lái fēi le yì bǎi duō lǐ kǒu kě le xià lái zhǎo diǎnr _ shuǐ hē'],
        ['青蛙说：“朋友，别说大话了！天不过井口那么大，还用飞那么远吗？”', 'qīng wā shuō péng you bié shuō dà huà le tiān bú guò jǐng kǒu nà me dà hái yòng fēi nà me yuǎn ma'],
        ['小鸟说：“你弄错了。天无边无际，大得很哪！”', 'xiǎo niǎo shuō nǐ nòng cuò le tiān wú biān wú jì dà de hěn na'],
        ['青蛙笑了，说：“朋友，我天天坐在井里，一抬头就能看见天。我不会弄错的。”', 'qīng wā xiào le shuō péng you wǒ tiān tiān zuò zài jǐng lǐ yì tái tóu jiù néng kàn jiàn tiān wǒ bú huì nòng cuò de'],
        ['小鸟也笑了，说：“朋友，你是弄错了。不信，你跳出井来看一看吧。”', 'xiǎo niǎo yě xiào le shuō péng you nǐ shì nòng cuò le bú xìn nǐ tiào chū jǐng lái kàn yi kàn ba']
      ],
      qs: {
        base: [
          { s: 1, stem: '这篇课文一共有{1}个自然段。', a: '7' },
          { s: 2, stem: '青蛙坐在{}里，小鸟落在{}上。', a: '井；井沿' },
          { s: 2, stem: '小鸟说天{_}，青蛙说天{_}。', a: '无边无际，大得很；不过井口那么大' },
          { s: 2, stem: '青蛙为什么说天只有井口那么大？在对的后面打“√”。', opts: ['它天天坐在井里，只能看到井口那么大的天（　）', '天真的只有井口那么大（　）'], a: '它天天坐在井里，只能看到井口那么大的天' },
          { s: 2, stem: '换个说法，意思不变：天不过井口那么大，还用飞那么远吗？{_}', a: '天不过井口那么大，不用飞那么远。' },
          { s: 3, stem: '如果青蛙跳出井口，它会看到什么？会说什么？{_}', a: '示例：它会看到无边无际的天空，会说“小鸟说得对，天真大呀！”（说得通就给分）' }
        ],
        up: [
          { s: 1, stem: '这篇课文一共有{1}个自然段。', a: '7' },
          { s: 3, stem: '小鸟和青蛙在争论什么？{_}', a: '天有多大' },
          { s: 2, stem: '课文里写天很大的词语是{}。', a: '无边无际' },
          { s: 2, stem: '“我不会弄错的”是{}说的，“你是弄错了”是{}说的。', a: '青蛙；小鸟' },
          { s: 3, stem: '它们说的天为什么不一样？在对的后面打“√”。', opts: ['青蛙在井里，小鸟在天上飞，看到的天不一样大（　）', '小鸟说大话骗青蛙（　）'], a: '青蛙在井里，小鸟在天上飞，看到的天不一样大' },
          { s: 2, stem: '“坐井观天”的“观”是什么意思？{}', a: '看' },
          { s: 3, stem: '这个故事告诉我们什么？{_}', a: '示例：看问题要全面，不要只看到一点点就以为自己全知道了（意思对就给分）' }
        ]
      }
    },
    {
      id: 'hulu', u: 5, title: '我要的是葫芦（节选）',
      paras: [
        ['从前，有个人种了一棵葫芦。细长的葫芦藤上长满了绿叶，还开出了几朵雪白的小花。花谢以后，藤上挂了几个小葫芦。多么可爱的小葫芦啊！那个人每天都要去看几次。',
          'cóng qián yǒu gè rén zhòng le yì kē hú lu xì cháng de hú lu téng shàng zhǎng mǎn le lǜ yè hái kāi chū le jǐ duǒ xuě bái de xiǎo huā huā xiè yǐ hòu téng shàng guà le jǐ gè xiǎo hú lu duō me kě ài de xiǎo hú lu a nà ge rén měi tiān dōu yào qù kàn jǐ cì'],
        ['有一天，他看见叶子上爬着一些蚜虫，心里想，有几个虫子怕什么！他盯着小葫芦自言自语地说：“我的小葫芦，快长啊，快长啊！长得赛过大南瓜才好呢！”',
          'yǒu yì tiān tā kàn jiàn yè zi shàng pá zhe yì xiē yá chóng xīn lǐ xiǎng yǒu jǐ gè chóng zi pà shén me tā dīng zhe xiǎo hú lu zì yán zì yǔ de shuō wǒ de xiǎo hú lu kuài zhǎng a kuài zhǎng a zhǎng de sài guò dà nán guā cái hǎo ne'],
        ['一个邻居看见了，对他说：“你别光盯着葫芦了，叶子上生了蚜虫，快治一治吧！”那个人感到很奇怪，说：“什么？叶子上的虫还用治？我要的是葫芦。”',
          'yí gè lín jū kàn jiàn le duì tā shuō nǐ bié guāng dīng zhe hú lu le yè zi shàng shēng le yá chóng kuài zhì yi zhì ba nà ge rén gǎn dào hěn qí guài shuō shén me yè zi shàng de chóng hái yòng zhì wǒ yào de shì hú lu'],
        ['没过几天，叶子上的蚜虫更多了。小葫芦慢慢地变黄了，一个一个都落了。',
          'méi guò jǐ tiān yè zi shàng de yá chóng gèng duō le xiǎo hú lu màn màn de biàn huáng le yí gè yí gè dōu luò le']
      ],
      qs: {
        base: [
          { s: 1, stem: '这段课文一共有{1}个自然段。', a: '4' },
          { s: 2, stem: '照课文填一填：{}的葫芦藤　{}的小花', a: '细长；雪白' },
          { s: 2, stem: '叶子上生了{}，邻居让他{}。', a: '蚜虫；快治一治' },
          { s: 2, stem: '那个人想要什么？在对的后面打“√”。', opts: ['葫芦（　）', '叶子（　）'], a: '葫芦' },
          { s: 2, stem: '最后小葫芦怎么样了？{_}', a: '小葫芦慢慢地变黄了，一个一个都落了。' },
          { s: 3, stem: '你想对种葫芦的人说什么？{_}', a: '示例：叶子上生了虫要快治，叶子好了葫芦才能长好（说得通就给分）' }
        ],
        up: [
          { s: 1, stem: '这段课文一共有{1}个自然段。', a: '4' },
          { s: 2, stem: '“自言自语”的意思是{_}。', a: '自己对自己说话' },
          { s: 3, stem: '换个说法，意思不变：叶子上的虫还用治？{_}', a: '叶子上的虫不用治。' },
          { s: 2, stem: '小葫芦为什么落了？在对的后面打“√”。', opts: ['叶子上的蚜虫没有治，叶子坏了（　）', '小葫芦长得太大了（　）'], a: '叶子上的蚜虫没有治，叶子坏了' },
          { s: 2, stem: '从“{}”这个词可以看出，那个人非常喜欢小葫芦。', a: '示例：每天都要去看几次（或：盯着、多么可爱）' },
          { s: 3, stem: '小葫芦都落了，种葫芦的人会想些什么，又会做些什么？{_}', a: '示例：他会想，原来叶子和葫芦是连在一起的；下次他会好好治虫（说得通就给分）' },
          { s: 3, stem: '这个故事告诉我们什么？{_}', a: '示例：事物之间是有联系的，不能只看到一样东西（意思对就给分）' }
        ]
      }
    }
  ]

  /* 写话、留言条（课本里的题目） */
  var XH = [
    { u: 4, stem: '写话：你最喜爱的玩具是什么？它是什么样子的？你为什么喜欢它？写几句话。注意一段话的开头要空两格。' },
    { u: 5, stem: '写话：读了《坐井观天》，想一想：如果青蛙跳出井口，会看到什么？会说些什么？写几句话。注意一段话的开头要空两格。' },
    { u: 5, stem: '写话：小葫芦一个一个都落了，种葫芦的人会想些什么，又会做些什么？写几句话。注意一段话的开头要空两格。' },
    { u: 1, stem: '写话：你知道哪种动物很有趣？写一写它有趣在哪里。注意一段话的开头要空两格。' },
    { u: 3, stem: '写话：你做过什么手工作品？写一写你做的是什么，是怎么做的。注意一段话的开头要空两格。' }
  ]
  var LIU = ['去办公室还书，老师不在。', '要和爷爷一起去超市，爸爸还没回家。']

  /* ---------- 各大题 ---------- */

  function words(upTo, kind) {
    var D = root.SumSum && root.SumSum.shiziCiData
    if (!D || !D.BOOKS.rj2a) return []
    var out = []
    D.BOOKS.rj2a.forEach(function (row) {
      var u = unitOf(row[0])
      if (!u || u > upTo) return
      row[1].split('|').forEach(function (x) {
        var p = x.split('=')
        var py = p[1].split(' ')
        if (Array.from(p[0]).length !== py.length) return /* 儿化词（一会儿 yí huìr）不出 */
        out.push({ w: p[0], py: py, u: u })
      })
    })
    /* 期末：多半出下半学期（第五单元起）的词 */
    if (kind === 'final') {
      var late = out.filter(function (x) { return x.u >= 5 })
      return { late: late, all: out }
    }
    return { late: out, all: out }
  }

  function secXie(upTo, kind, n) {
    var pool = words(upTo, kind)
    var two = function (x) { return x.w.length === 2 }
    var a = take(pool.late.filter(two), Math.ceil(n * 0.6))
    var used = {}
    a.forEach(function (x) { used[x.w] = 1 })
    var b = take(pool.all.filter(function (x) { return two(x) && !used[x.w] }), n - a.length)
    return shuffle(a.concat(b)).map(function (x) { return { kind: 'tzg', py: x.py, n: x.w.length, answer: x.w, key: x.w, pts: 2 } })
  }

  function secPick(upTo, n) {
    return take(DUO.filter(function (d) { return d[3] <= upTo }), n).map(function (d) {
      var r = rnd() < 0.5 ? d[1] : d[2]
      var w = r[1]
      var at = w.indexOf(d[0])
      var o = rnd() < 0.5 ? [d[1][0], d[2][0]] : [d[2][0], d[1][0]]
      return { kind: 'pick', stem: w.slice(0, at) + '【' + d[0] + '】' + w.slice(at + 1) + '（' + o[0] + '　' + o[1] + '）', answer: r[0], key: d[0] + r[0] }
    })
  }

  function yinxu(py) {
    var b = py.normalize('NFD').replace(/[̀-ͯ]/g, '')
    return (/^(zh|ch|sh)/.test(b) ? b[0] : b[0]).toUpperCase()
  }
  function secCha(upTo, up) {
    var pool = CHA.filter(function (c) { return upTo >= 8 || chaUnit(c.ch) <= upTo })
    return take(pool, 2).map(function (c) {
      return up
        ? { kind: 'fill', stem: '查「' + c.ch + '」字：用音序查字法，先查大写字母{1}；用部首查字法，先查部首{1}，再查{1}画。', answer: yinxu(c.py) + '；' + c.bs + '；' + c.n, key: c.ch, pts: 3 }
        : { kind: 'fill', stem: '用部首查字法查「' + c.ch + '」字，先查部首{1}，再查{1}画；它读{}。', answer: c.bs + '；' + c.n + '；' + c.py, key: c.ch, pts: 3 }
    })
  }

  function secXing(upTo, n) {
    var groups = take(XING.filter(function (g) { return g[2] <= upTo }), n)
    return groups.map(function (g) {
      var k = ri(0, g[0].length - 1)
      var opts = g[0].length > 2 ? take(g[0].filter(function (_, i) { return i !== k }), 1).concat([g[0][k]]) : g[0].slice()
      opts = shuffle(opts)
      return { kind: 'fill', stem: g[1][k].replace('_', '{1}') + '（' + opts.join('　') + '）', answer: g[0][k], key: g[1][k].replace('_', g[0][k]) }
    })
  }

  function secCy(upTo, n, up) {
    return take(CY.filter(function (c) { return c[1] <= upTo }), n).map(function (c) {
      var w = c[0]
      /* 空两个字：第 1、3 或 2、4 个（「千（言）万（语）」） */
      var at = rnd() < 0.5 ? [1, 3] : [0, 2]
      if (up && rnd() < 0.5) at = [2, 3]
      var s = Array.from(w).map(function (ch, i) { return at.indexOf(i) >= 0 ? '{1}' : ch }).join('')
      return { kind: 'fill', stem: s, answer: at.map(function (i) { return w[i] }).join('、'), key: w }
    })
  }

  function secJu(upTo, up) {
    var pool = JU.filter(function (j) { return j.u <= upTo })
    var out = []
    ;['dian', 'fan', 'fang'].forEach(function (k) {
      var list = pool.filter(function (j) { return j.k === k })
      take(list, up && k !== 'dian' ? 2 : 1).forEach(function (j) { out.push(j) })
    })
    return out.map(function (j) { return { kind: 'fill', stem: j.stem, answer: j.a, key: 'ju' + JU.indexOf(j), pts: j.s } })
  }

  function secDui(n) {
    return take(DUI, n).map(function (d) {
      return { kind: 'fill', stem: d[0] + '对' + (d[1].length > 1 ? '{}' : '{1}'), answer: d[1], key: d[0] }
    })
  }
  function secSe() {
    return SE.map(function (x) { return { kind: 'fill', stem: '{1}' + x[0], answer: '示例：' + x[1] + '（写对一个就给分）', key: x[0] } })
  }

  /* 背诵填空：古诗填整句（2 分），日积月累填后半句（1 分） */
  function secBei(upTo, nPoem, nZl) {
    var D = root.SumSum && root.SumSum.shiziShiData
    var poems = D && D.BOOKS.rj2a ? D.BOOKS.rj2a.filter(function (p) { return unitOf(p.at) <= upTo }) : []
    var out = take(poems, nPoem).map(function (p) {
      var li = ri(0, p.lines.length - 1)
      var lines = p.lines.map(function (l, i) { return i === li ? '{_}' + l.slice(-1) : l })
      return { kind: 'fill', stem: '《' + p.t + '》' + lines.join(''), answer: p.lines[li].slice(0, -1), key: p.t + li, pts: 2 }
    })
    take(ZL.filter(function (z) { return z[2] <= upTo }), nZl).forEach(function (z) {
      out.push({ kind: 'fill', stem: z[0] + '{_}' + z[1].slice(-1) + (z[3] ? '——' + z[3] : ''), answer: z[1].slice(0, -1), key: z[0], pts: 2 })
    })
    return out
  }

  function secYd(upTo, up, avoid) {
    var pool = READ.filter(function (r) { return r.u <= upTo && r.id !== avoid })
    if (!pool.length) return null
    var r = pick(pool)
    var qs = r.qs[up ? 'up' : 'base']
    return {
      pre: { type: 'passage', id: r.id, title: r.title, poem: !!r.poem, paras: r.paras.map(function (p) { return { text: p[0], py: p[1].split(' ') } }) },
      items: qs.map(function (q, i) {
        var it = { kind: 'fill', stem: q.stem, answer: q.a, key: r.id + (up ? 'u' : 'b') + i, pts: q.s }
        if (q.opts) it.opts = q.opts
        return it
      })
    }
  }

  function secLiu() {
    var s = pick(LIU)
    return [{ kind: 'xh', lines: 5, stem: '写一张留言条：' + s + '注意写清楚标题、留给谁、什么事、自己的名字和时间。',
      answer: '格式 4 分（标题「留言条」、称呼顶格、事情写清楚、右下角写名字和时间），内容通顺 4 分', key: 'liu' + LIU.indexOf(s), pts: 8 }]
  }
  function secXh(upTo, pts) {
    var x = pick(XH.filter(function (h) { return h.u <= upTo }))
    return [{ kind: 'xh', lines: 7, stem: x.stem, answer: '内容写清楚、句子通顺 ' + (pts - 4) + ' 分，标点和开头空两格 2 分，没有错别字 2 分（不会写的字可以写拼音）', key: 'xh' + XH.indexOf(x), pts: pts }]
  }

  /* ---------- 组卷 ---------- */

  var TAGS = {
    'yw-xie': '看拼音写词语', 'yw-pick': '选读音', 'yw-cha': '查字典', 'yw-xing': '形近字', 'yw-cy4': '补全词语',
    'yw-dui': '对对子', 'yw-se': '照样子写词语', 'yw-ju': '句子练习', 'yw-bei': '背诵填空', 'yw-yd': '课内阅读', 'yw-liu': '留言条', 'yw-xh': '写话'
  }
  var LEVEL_NAME = { base: '（一）基础', up: '（二）提高' }
  var KIND_NAME = { mid: '期中', final: '期末' }
  var NO = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二']

  /* opts 同 js/fuxi-yw.js build */
  function build(opts) {
    opts = opts || {}
    rnd = makeRandom(opts.seed || 1)
    var kind = opts.kind === 'final' ? 'final' : 'mid'
    var up = opts.level === 'up'
    var only = opts.only && opts.only.length ? opts.only : null
    var upTo = BOOK.choices[kind].indexOf(opts.upTo) >= 0 ? opts.upTo : BOOK[kind === 'final' ? 'final' : 'midterm']
    var want = function (id) { return !only || only.indexOf(id) >= 0 }
    var secs = []
    function add(id, title, items, note, pre) {
      if (!items || !items.length || !want(id)) return
      items.forEach(function (q) { q.tag = id; if (!q.pts) q.pts = 1 })
      var score = items.reduce(function (s, q) { return s + q.pts }, 0)
      var each = items.every(function (q) { return q.pts === items[0].pts }) ? items[0].pts : 0
      secs.push({ id: id, title: title, items: items, score: score, pre: pre || null, note: items.length === 1 ? '' : note || (each ? '每' + (id === 'yw-xie' ? '个词' : '题') + ' ' + each + ' 分' : '') })
    }
    var yd = secYd(upTo, up, opts.avoid)
    var pick6 = secPick(upTo, 8)
    var cha = secCha(upTo, up)
    var xing = secXing(upTo, 8)
    var cy = secCy(upTo, 5, up)
    cy.forEach(function (q) { q.pts = 2 })
    var ju = secJu(upTo, up)
    var dui = kind === 'mid' ? secDui(4) : []
    var se = kind === 'mid' && upTo >= 4 ? secSe() : []
    var rest = [yd ? yd.items : [], up ? [] : upTo >= 6 ? secLiu() : [], secXh(upTo, up ? 12 : 10)]
    var sum = function (list) { return list.reduce(function (t, q) { return t + q.pts }, 0) }
    /* 背诵填空 12～16 分；多出来的分给看拼音写词语（一个词 2 分，最多 12 个词） */
    var other = pick6.length + sum(cha) + xing.length + sum(cy) + sum(ju) + dui.length + se.length + rest.reduce(function (t, l) { return t + sum(l) }, 0)
    var nXie = up ? 8 : 7
    while (100 - other - nXie * 2 > (kind === 'mid' ? 20 : 16) && nXie < 12) nXie++
    var xie = secXie(upTo, kind, nXie)
    add('yw-xie', '看拼音，写词语', xie)
    add('yw-pick', '给加点的字选择正确的读音，打“√”', pick6)
    add('yw-cha', '查字典', cha, '每空 1 分')
    add('yw-xing', '选字填空', xing)
    add('yw-cy4', '补全词语', cy, '每个词 2 分')
    add('yw-dui', '对一对，填一填（意思相反）', dui)
    add('yw-se', '照样子写一写：白色——雪白', se)
    add('yw-ju', '句子练习', ju, '')
    var fixed = secs.reduce(function (s, x) { return s + x.score }, 0) + rest.reduce(function (s, list) { return s + sum(list) }, 0)
    var beiPts = Math.max(8, 100 - fixed)
    var nPoem = Math.min(4, Math.floor(beiPts / 4))
    var bei = secBei(upTo, nPoem, Math.floor((beiPts - nPoem * 2) / 2))
    /* 单数分：最后一句日积月累改成 1 分的填空 */
    var got = bei.reduce(function (s, q) { return s + q.pts }, 0)
    if (got < beiPts && bei.length) { var z = bei[bei.length - 1]; z.pts += beiPts - got }
    add('yw-bei', '背一背，填一填', bei, '不会写的字可以写拼音')
    if (yd) add('yw-yd', '读课文，做一做', yd.items, '', yd.pre)
    if (!up && upTo >= 6) add('yw-liu', '学写留言条', rest[1], '')
    add('yw-xh', '写话', rest[2], '')
    secs.forEach(function (s, i) { s.no = NO[i] })
    var total = secs.reduce(function (s, x) { return s + x.score }, 0)
    return {
      scope: { book: BOOK.id, upTo: upTo, name: BOOK.name, unitName: BOOK.units[upTo] },
      kind: kind, level: up ? 'up' : 'base',
      title: only ? '二年级语文上册 · 错题练习卷' : '二年级语文上册 · ' + KIND_NAME[kind] + '复习卷' + LEVEL_NAME[up ? 'up' : 'base'],
      sub: BOOK.name + '　考到' + BOOK.units[upTo].replace(/（.*）/, ''),
      sections: secs, bonus: null, total: total
    }
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.fuxiYw2 = { BOOK: BOOK, TAGS: TAGS, build: build, CHA: CHA, DUO: DUO, XING: XING, CY: CY, ZL: ZL, READ: READ, DUI: DUI, unitOf: unitOf }
  if (typeof module === 'object' && module.exports) module.exports = root.SumSum.fuxiYw2
})(typeof window !== 'undefined' ? window : globalThis)
