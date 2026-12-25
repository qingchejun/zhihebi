/**
 * 拼音第 14～25 课：读熟练、写得对、用得上（2026-12-25，细目见「拼音25课细目」）。
 *   LESSONS：steps 是一整张练习纸（一步一步，[这一步叫什么, 出什么]）；small 是每日一张里今天这课出什么；
 *     old：改版前专题里的哪几项（都过了就算学过）；time：读两遍、记秒数；days：分几天（第 19 课两篇短文一天一篇）
 *   HEAD：一种题一栏的标题、提示；CATS：算哪一类；DOWN：错了以后换成哪种小题再考
 *   make(api)：题库。第 k 课 t 这种题的全部候选；sub 相同的尽量不挨着抽
 * 句子、短文、词在 js/pinyin-du-data.js（生成的）。流程和抽题在 js/pinyin-course.js，画法在 js/pinyin-paper.js。
 */
;(function (root) {
  'use strict'

  const D = root.SumSum.pinyinDuData
  const NB = '\u00a0'

  const LESSONS = [
    { n: 14, name: '两拼三拼直接读', one: '眼睛一次看完整个音，嘴里不出声拼。', time: true,
      steps: [['带着弧线读', { arc: 9 }], ['去掉弧线，直接读', { quick: 16 }], ['只差中间一个音', { mid: 6 }]], small: { arc: 2, quick: 6, mid: 2 },
      teach: [['怎么从拼到直接读', '先让孩子看着整个音，心里拼好，嘴巴只说最后的结果。嘴里还在 g、u、ā 地拼，就先回到有弧线的那几个。'],
        ['三个音的', '中间的音很短，但不能丢。guā 丢了 u 就成了 gā。']],
      wrong: [['还是要出声拼', '把音节写在纸条上，看一眼就盖住，再让孩子说。每天 5 个就够。'], ['中间的音丢了', '手指点三下，慢慢读一遍，再快快读一遍。']] },
    { n: 15, name: '整体认读音节', one: '16 个一起认，看到就读，不拼。', old: ['whole1', 'whole2'], time: true,
      steps: [['打乱读，16 个', { zheng: 16 }], ['找一找', { zcirc: 3 }], ['长得像的，分清楚', { zpair: 6 }], ['放进词里', { zword: 6 }]], small: { zheng: 5, zcirc: 1, zpair: 2, zword: 2 },
      teach: [['一共 16 个', '翘舌 zhi chi shi ri，平舌 zi ci si，还有 yi wu yu、ye yue yuan、yin yun ying。'],
        ['为什么不拼', '这些音整个记住就行，拆开拼反而读不对。比如 yuan 不读「衣乌安」。']],
      wrong: [['拿去拼了', '指着整个音，家长读一遍，孩子跟一遍，不拆开。'], ['yan 也圈了', 'yan 不在 16 个里面。它读「烟」，和 ian 是一个音。'], ['yuan 和 yun 混', 'yuan 嘴会张开一下，yun 一直撮着。']] },
    { n: 16, name: '词语连着读', one: '几个音连成一个词，读完知道是什么。', old: ['words'], time: true,
      steps: [['读词语', { dword: 15 }], ['连一连', { wlink: 1 }], ['圈出不是一类的', { odd: 4 }]], small: { dword: 6, wlink: 1, odd: 2 },
      teach: [['连着读', '中间不停。先慢慢读 píng、guǒ，再连成「苹果」。'], ['读完说意思', '读出来了却不知道是什么，等于没读懂。让孩子说一说，或者指一指家里哪里有。']],
      wrong: [['一个一个往外蹦', '家长先把词连着说一遍，孩子跟着说，再自己看着读。'], ['读对了说不出意思', '用这个词说一句话给孩子听，再让孩子自己说一句。']] },
    { n: 17, name: '轻声、儿化和变调', one: '写的和读的，有时不一样。', time: true,
      steps: [['轻声：又轻又短', { soft: 6 }], ['儿化：舌头卷一下', { erhua: 6 }], ['变调：写的和读的不一样', { third: 4, yibu: 6 }]], small: { soft: 2, erhua: 2, third: 3, yibu: 3 },
      teach: [['轻声', '头上没有声调的，读得又轻又短，跟在前一个音后面。'], ['儿化', 'r 不单独读，前一个音读完，舌头马上卷起来。'],
        ['两个三声挨着', '前一个读成二声。写的是 nǐ hǎo，读的是 ní hǎo。写的时候不改。'], ['「一」和「不」', '后面是四声，读 yí、bú；后面是别的声调，读 yì、bù。课本里直接写变了以后的调。']],
      wrong: [['轻声读重了', '两个音当成一长一短，第二个只有第一个的一半。'], ['「一、不」选错', '先看后面那个字是不是四声，是四声就选二声。'], ['三声变调忘了', '用平时说话的样子说一遍「你好」，听听自己是怎么说的。']] },
    { n: 18, name: '读句子', one: '按词停顿，读完说意思。', old: ['sentences'], time: true,
      steps: [['读句子，再回答', { sent: 6 }], ['猜谜语', { riddle: 2 }]], small: { sent: 5, riddle: 1 },
      teach: [['在哪里停', '一个词连着读，词和词中间可以停一点点。看到逗号停一下，看到句号停久一点。'], ['读完要会说', '每句下面有一个小问题，孩子自己读问题，用嘴回答就行。']],
      wrong: [['读完不知道说什么', '再读一遍，读到一个词就让孩子停下来想一想样子。'], ['停的地方不对', '家长读一遍，孩子听哪里停，再跟着读。网页上每句都有喇叭。']] },
    { n: 19, name: '读短文', one: '一口气读完一段，并且读懂。', time: true, days: 2,
      steps: [['自己读，只有拼音', { story: 1 }], ['汉字和拼音一起读', { ruby: 1 }]],
      teach: [['怎么读', '第一遍慢慢读，不认识的地方停下来拼；第二遍连着读。'], ['两篇可以分两天', '上面一篇只有拼音，下面一篇有汉字。有汉字的那篇，认识的字直接读，不认识再看拼音。']],
      wrong: [['题目答不出来', '不要直接说答案，让孩子回去找是哪一句，再读一遍。'], ['读到一半忘了前面', '一句一句来，每读完一句说一说讲了什么。']] },
    { n: 20, name: '标调和 ü 的写法', one: '四条规矩，一条一条来。', old: ['accent', 'i-dot', 'v-dot', 'yw'],
      steps: [['声调标在哪', { tmark: 3, fix: 3 }], ['i 戴帽子，点摘掉', { idot: 3 }], ['ü 的两点，什么时候摘', { uzi: 6 }], ['i u ü 打头，前面加 y w', { solo: 6 }]], small: { tmark: 2, fix: 2, idot: 1, uzi: 2, solo: 2 },
      teach: [['声调标在哪', '先找 a；没有 a，找 o 和 e；i 和 u 在一起，标在后面那个。'], ['i 上标调', '点摘掉，再写声调。'], ['ü 的两点', '见到 j q x y，两点摘掉，还读 ü；见到 n l，两点留着，因为 nu 和 nü 是两个音。'],
        ['i u ü 自己当一个音', 'i 前面加 y，u 前面加 w；ü 前面加 y，两点摘掉。后面还跟着别的音，就把 i 换成 y，把 u 换成 w：ia 写成 ya，uo 写成 wo。in 和 ing 不换，前面加 y。']],
      wrong: [['iu 和 ui 标错', '都标在后面那个：liù 标 u，shuǐ 标 i。'], ['lü 写成 lu', '问孩子：读的是「绿」还是「路」？是「绿」就要两点。']] },
    { n: 21, name: '听音写拼音', one: '先写声母，再写韵母，最后标调。',
      steps: [['听音节', { dsyl: 6 }], ['听词语', { dword2: 6 }], ['听句子', { dsent: 1 }]], small: { dsyl: 4, dword2: 3, dsent: 1 },
      teach: [['听一个，写三步', '先听整个音，写声母；再写后面的韵母；最后标声调。'], ['不知道是第几声', '把四声从头念一遍，对上哪个就是哪个。'], ['怎么念', '点网页上的喇叭，或者家长照着下面的词表念。每个念两遍，中间停一停。']],
      wrong: [['声母写错', '看是不是老混的那几组：b d、n l、平舌翘舌。回第 8～10 课，印那一组的纸。'], ['韵母写错', '前后鼻音、ai ei 这些，回第 11、12 课。'], ['只错声调', '回第 13 课，听音标调。']] },
    { n: 22, name: '看词语写拼音', one: '自己先读准，再写。',
      steps: [['看字写拼音', { zw: 6 }], ['看词写拼音', { ww: 6 }], ['给一句话注音', { note: 1 }], ['自己写一句', { free: 1 }]], small: { zw: 3, ww: 2, note: 1, free: 1 },
      teach: [['先读再写', '写之前自己读出声。读不准的先问，读准了再写。'], ['自己写一句', '写什么都行，写得出来、别人读得懂就好。每天写一句，比抄十遍有用。']],
      wrong: [['平翘舌、前后鼻音写错', '多半是平时就这么说。先练着读准，再写。'], ['声调漏了', '写完用手指着，一个音一个音地检查头上有没有声调。轻声不用标。']] },
    { n: 23, name: '隔音符号和大写', one: '认大写字母，知道什么时候用。',
      steps: [['大写和小写', { abl: 1, abf: 2 }], ['隔音符号', { cnt: 4, sep: 4 }], ['开头要大写', { cap: 4, caps: 1 }]], small: { abl: 1, cnt: 2, sep: 2, cap: 2 },
      teach: [['字母顺序', '一共 26 个，和英语字母的顺序一样。查字典、打字都用得上，唱字母歌记最快。'], ['隔音符号', 'a o e 开头的音跟在别的音后面，中间加一个 ’ 隔开。xī’ān 是「西安」，xiān 是「先」。'],
        ['什么时候大写', '一句话的第一个字母；人的姓和名，各自的第一个字母；地名的第一个字母。']],
      wrong: [['大写小写对不上', '先记长得不一样的：A a、B b、D d、E e、G g、H h、N n、Q q、R r。别的大小写差不多。'], ['每个音都大写了', '只有第一个字母大写。名字是两个字的连着写，只大写一次：Lǐ Xiǎomíng。']] },
    { n: 24, name: '查字典', one: '四步：定首字母，找字母，找音节，翻到那页。',
      steps: [['查哪个大写字母', { d1: 6 }], ['字典里哪个在前面', { d2: 6 }], ['在小音节表里找页码', { d3: 4 }], ['拿家里的字典查', { d4: 5 }]], small: { d1: 2, d2: 2, d3: 2, d4: 2 },
      teach: [['四步', '比如查「花」huā：第一步，首字母是 H；第二步，在音节表里找到 H；第三步，在 H 下面找到 huā，看页码；第四步，翻到那页，找到「花」。'],
        ['谁在前面', '先比第一个字母；一样就比第二个，再一样比第三个。都一样，比声调。'], ['页码', '各家字典的页码不一样，孩子自己填，家长翻开看一眼对不对。']],
      wrong: [['首字母找错', '问：这个字的拼音，第一个字母是什么？把它写成大写。zh ch sh 也只看第一个字母 Z C S。'], ['在一页里找不到', '同一个音的字按声调排：先一声，再二声、三声、四声。']] },
    { n: 25, name: '拼音打字', one: '不打声调，ü 打 v，打完要挑对字。',
      steps: [['写出要按哪些键', { k1: 10 }], ['打出来，挑对的字', { k2: 6 }], ['到电脑或手机上打', { k3: 2 }]], small: { k1: 4, k2: 3, k3: 1 },
      teach: [['不打声调', '只按字母键，声调不用打。'], ['ü 怎么打', '键盘上没有 ü，用 v 代替：lǜ 打 lv，nǚ 打 nv。j q x y 后面还是打 u：xué 打 xue。'], ['挑对字', '一个音有好几个字，打完要看一看，是不是想要的那个。整个词一起打，不容易错。']],
      wrong: [['挑错字', '把字放回句子里读一读，意思通不通。'], ['lü 打成 lu', 'lu 打出来是「路」，lv 打出来才是「绿」。']] }
  ]

  const HEAD = {
    arc: ['带着弧线读', '看着弧线，心里拼，嘴里只说一个音'], quick: ['直接读', '看一眼就读，不出声拼'], mid: ['成对读', '左边三个音，右边两个音，听得出不一样才算对'],
    zheng: ['打乱读', '看到就读，不拼'], zcirc: ['找一找', '一行里有 3 个整体认读的，圈出来'], zpair: ['成对读', '长得像，读得不一样'], zword: ['读词语', '读完说一说意思'],
    dword: ['读词语', '连着读，读完说一说是什么'], wlink: ['连一连', '拼音和汉字连起来'], odd: ['圈出不是一类的', '四个里有一个不一样，圈出来，说说为什么'],
    soft: ['轻声', '后一个音没有声调，读得又轻又短'], erhua: ['儿化', 'r 不单独读，舌头卷一下'], third: ['两个三声', '前面是写的，圈出嘴里真正读的'], yibu: ['「一」和「不」', '看后面那个字是第几声，圈对的'],
    sent: ['读句子', '读两遍，再回答下面的小问题'], riddle: ['猜谜语', '读完猜一猜是什么'],
    tmark: ['标声调', '先找 a，再找 o e，i u 一起标后面'], fix: ['改错', '声调标错地方了，写对的'], idot: ['i 上标调', '点摘掉，再写声调'], uzi: ['ü 写进去', '见 j q x y 摘两点，见 n l 留着'], solo: ['写成音节', '前面要请 y 或 w 来帮忙'],
    dsyl: ['听音节', '听一个，写一个，声调也要标'], dword2: ['听词语', '听一个词，写一个词'], dsent: ['听句子', '听一句，写一句，中间空开'],
    zw: ['看字写拼音', '自己先读准，再写'], ww: ['看词写拼音', '两个音中间空开一点'], note: ['给一句话注音', '每个字上面写拼音'], free: ['自己写一句', '接着往下写，写什么都行'],
    abl: ['连一连', '大写和小写连起来'], abf: ['按顺序填', '填上少的大写字母'], cnt: ['是几个音', '圈出一个还是两个'], sep: ['连起来写', '该隔开的地方加 ’'], cap: ['改成大写', '名字的第一个字母要大写'], caps: ['改句子', '句子开头和名字要大写'],
    d1: ['定首字母', '写大写字母'], d2: ['谁在前面', '字典里先出现哪个，圈出来'], d3: ['找音节', '看小表，写页码'], d4: ['查字典', '写下自己字典上的页码'],
    k1: ['写按键', '不写声调，ü 写 v'], k2: ['挑对字', '左边是按的键，圈出对的字'], k3: ['打一句话', '打完读一遍，看有没有挑错字']
  }
  const CATS = { arc: 'pin', quick: 'pin', mid: 'pin', zheng: 'pin', zcirc: 'pin', zpair: 'pin', zword: 'pin', dword: 'pin', wlink: 'pin', odd: 'dong', soft: 'pin', erhua: 'pin', third: 'diao', yibu: 'diao',
    sent: 'dong', riddle: 'dong', story: 'dong', ruby: 'dong', sq: 'dong', tmark: 'xie', fix: 'xie', idot: 'xie', uzi: 'xie', solo: 'xie', dsyl: 'ting', dword2: 'ting', dsent: 'ting', zw: 'xie', ww: 'xie', note: 'xie', free: 'xie',
    abl: 'yong', abf: 'yong', cnt: 'yong', sep: 'yong', cap: 'yong', caps: 'yong', d1: 'yong', d2: 'yong', d3: 'yong', d4: 'yong', k1: 'yong', k2: 'yong', k3: 'yong' }
  /* 大题错了，换成同一类的小题再考。null：不再考（自己写一句，没有对错） */
  const DOWN = { arc: 'quick', zcirc: 'zheng', wlink: 'dword', dsent: 'dword2', note: 'zw', free: null, abl: 'abf', d4: 'd3', k3: 'k1', caps: 'cap', riddle: 'sent', story: 'sent', ruby: 'sent', sq: 'sent' }
  /* 以前学过的混进来考时，每课出哪种（第 18、19 课都出一句话） */
  const KEEP = { 14: ['quick', 'mid'], 15: ['zword', 'zheng'], 16: ['dword'], 17: ['yibu', 'third'], 18: ['sent'], 19: ['sent'], 20: ['fix', 'uzi'], 21: ['dword2'], 22: ['ww', 'zw'], 23: ['cnt', 'cap'], 24: ['d2', 'd1'], 25: ['k1', 'k2'] }

  const ABC = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ')

  function make(api) {
    const { parse, bare, toneOf, withTone, shuffle, hash, SYL, WORDS, real, sayOf, WHOLE, Z } = api
    const EASY = SYL.filter(e => !e.hard)
    const HAN = new Set(D.HAN)
    const printed = s => Array.from(s).every(c => HAN.has(c))
    const glue = a => a.map((x, i) => (i && /^[aoeāáǎàōóǒòēéěè]/.test(x) ? '’' : '') + x).join('')
    const typed = s => bare(s).replace(/ü/g, 'v').replace(/ /g, '')
    /* 一个字只有一个读音，写拼音、查字典时才不会有两个答案 */
    const CHARS = SYL.flatMap(e => e.zi.filter(z => D.SOLO.includes(z.z)).map(z => ({ z: z.z, s: e.s, e })))
    const TWO = WORDS.filter(w => w.han.length === 2)
    const runs = n => Array.from({ length: n }, (_, i) => i)
    const WHOLE_SYL = SYL.filter(e => WHOLE.has(bare(e.s)))
    const LIKE = ['yán', 'yǎn', 'yáng', 'yào', 'yòu', 'yǒng', 'yá', 'zá', 'zé', 'cā', 'cè', 'sè', 'sā', 'zhè', 'chē', 'shé', 'rè', 'wǒ', 'wá', 'wèi', 'jīn', 'xīn', 'jú', 'xué', 'lín', 'quán']
    /* 小音节表：字典里的顺序，页码是编的 */
    const ORDER = Array.from(new Set(CHARS.map(c => bare(c.s)))).filter(s => !s.includes('ü')).sort()

    const BANK = {
      /* 14 */
      arc: () => EASY.filter(e => e.ini && !'yw'.includes(e.ini) && !WHOLE.has(bare(e.s))).map(e => {
        const rest = e.s.slice(e.ini.length)
        return { text: e.s, parts: e.med ? [e.ini, rest[0], rest.slice(1)] : [e.ini, rest], sub: e.med ? 3 : 2 }
      }),
      quick: () => EASY.filter(e => e.ini && !WHOLE.has(bare(e.s))).map(e => ({ text: e.s, sub: e.med ? 3 : 2 })),
      mid: () => EASY.filter(e => e.med && e.ini !== 'y').flatMap(e => {
        const o = withTone(e.ini + (['j', 'q', 'x'].includes(e.ini) && e.fin[0] === 'ü' ? 'u' + e.fin.slice(1) : e.fin), e.tone)
        return real(bare(o), e.tone) ? [{ text: e.s + ' ' + o, sub: e.med + e.fin }] : []
      }),
      /* 15 */
      zheng: () => WHOLE_SYL.map(e => ({ text: e.s, sub: bare(e.s), far: e.hard })),
      zcirc: () => runs(40).map(i => {
        const w = shuffle(WHOLE_SYL.filter(e => !e.hard), 'zc' + i).filter((e, j, a) => a.findIndex(x => bare(x.s) === bare(e.s)) === j).slice(0, 3).map(e => e.s)
        return { text: shuffle(w.concat(shuffle(LIKE, 'zl' + i).slice(0, 4)), 'zz' + i).join(' '), ans: w.join(' '), sub: i }
      }),
      zpair: () => ['yīn yīng', 'yín yún', 'yuán yán', 'yuǎn yǎn', 'yún yuán', 'yè yuè', 'yě yǎ', 'zhǐ zǐ', 'chí cí', 'shì sì', 'shǐ sǐ', 'yǔ wǔ', 'yú yí', 'rì shì', 'chī qī', 'zhī jī', 'shī xī', 'yīng yāng'].filter(x => !x.includes('sǐ')).map(x => ({ text: x, sub: x[1] + x.length })),
      zword: () => TWO.filter(w => w.py.split(' ').some(s => WHOLE.has(bare(s)))).map(w => ({ text: w.py, han: w.han, sub: bare(w.py.split(' ').find(s => WHOLE.has(bare(s)))) })),
      /* 16：三个字的占三分之一 */
      dword: () => TWO.map((w, i) => ({ text: w.py, han: w.han, sub: i % 2 })).concat(D.THREE.map(w => ({ text: w.py, han: w.han, sub: 3 }))),
      wlink: () => {
        const ok = TWO.filter(w => printed(w.han))
        return runs(60).map(i => {
          const got = []
          for (const w of shuffle(ok, 'wl' + i)) if (got.length < 5 && !got.some(x => Array.from(x.han).some(c => w.han.includes(c)))) got.push(w)
          return { text: got.map(w => w.py.replace(/ /g, NB)).join(' '), hans: shuffle(got.map(w => w.han), 'wh' + i), pairs: got.map(w => [w.py, w.han]), sub: i }
        })
      },
      odd: () => D.KINDS.flatMap((k, i) => runs(6).map(j => {
        const mine = shuffle(k.list, 'o' + i + j).slice(0, 3)
        const others = D.KINDS.filter(x => x !== k)
        const o = others[hash('k' + i + j) % others.length]
        const x = o.list[hash('x' + i + j) % o.list.length]
        const all = shuffle(mine.concat(x), 'a' + i + j)
        return { text: all.map(w => w.py.replace(/ /g, NB)).join(' '), ans: x.py, han: x.han, why: '别的都是' + k.name, all: all.map(w => w.han), sub: i }
      })),
      /* 17 */
      soft: () => D.SOFT.map(w => ({ text: w.py, han: w.han, sub: w.han.slice(-1) })),
      erhua: () => D.ER.map((w, i) => ({ text: w.py, han: w.han, sub: i })),
      third: () => D.THIRD.map(w => {
        const [a, b] = w.py.split(' ')
        const ans = withTone(bare(a), 2) + ' ' + b
        return { text: w.py.replace(' ', NB), ans, opts: [ans, a + ' ' + withTone(bare(b), 2)], han: w.han, sub: 3 }
      }).concat(D.PLAIN3.filter(w => toneOf(w.py) === 3).map(w => {
        const [a, b] = w.py.split(' ')
        return { text: w.py.replace(' ', NB), ans: w.py, opts: [w.py, withTone(bare(a), 2) + ' ' + b], han: w.han, sub: 0 }
      })),
      yibu: () => D.YIBU.filter(w => printed(w.han)).map(w => {
        const [a, b] = w.py.split(' ')
        return { text: w.han + NB + w.py.replace(' ', NB), han: w.han, ans: w.py, opts: [w.py, withTone(bare(a), toneOf(a) === 2 ? 4 : 2) + ' ' + b], sub: w.han[0] + (toneOf(b) === 4 || w.han[1] === '个') }
      }),
      /* 18 */
      sent: () => D.SENT.map((x, i) => ({ text: x.py, han: x.han, q: x.q, qh: x.qh, a: x.a, aud: 'sen-' + i, lv: x.lv, sub: x.lv })),
      riddle: () => D.RIDDLE.map((x, i) => ({ text: x.py, han: x.han, a: x.a, aud: 'rid-' + i, sub: i })),
      /* 20 */
      tmark: () => EASY.filter(e => Array.from(bare(e.s)).filter(c => 'aoeiuü'.includes(c)).length > 1).map(e => ({ text: e.s, show: bare(e.s), tone: e.tone, ans: e.s, sub: e.fin })),
      fix: () => EASY.filter(e => ['ai', 'ei', 'ui', 'ao', 'ou', 'iu', 'ie', 'üe'].includes(e.fin) || (e.med && ['a', 'o'].includes(e.fin))).map(e => {
        const list = Array.from(bare(e.s))
        const right = Array.from(e.s).findIndex((c, i) => c !== list[i])
        const at = list.map((c, i) => i).filter(i => 'aoeiuü'.includes(list[i]) && i !== right)
        const i = at[at.length - 1]
        list[i] = withTone(list[i], e.tone)
        return { text: '改' + NB + e.s, show: list.join(''), ans: e.s, sub: e.med ? '3' : e.fin }
      }),
      idot: () => EASY.filter(e => e.s !== bare(e.s) && /[īíǐì]/.test(e.s)).map(e => ({ text: e.s, show: bare(e.s), tone: e.tone, ans: e.s, sub: e.fin })),
      uzi: () => EASY.filter(e => (e.fin[0] === 'ü') && ['j', 'q', 'x', 'y', 'n', 'l'].includes(e.ini)).map(e => {
        const f = withTone(e.med + e.fin, e.tone)
        return { text: e.s, parts: [e.ini, f], ans: e.s, sub: 'nl'.includes(e.ini) ? 'nl' : e.ini }
      }),
      solo: () => [['ī', 'yī'], ['ǐ', 'yǐ'], ['ǔ', 'wǔ'], ['ū', 'wū'], ['ǘ', 'yú'], ['ǚ', 'yǔ'], ['iá', 'yá'], ['iè', 'yè'], ['iào', 'yào'], ['iǒu', 'yǒu'], ['iān', 'yān'], ['iáng', 'yáng'], ['īn', 'yīn'], ['īng', 'yīng'],
        ['uǒ', 'wǒ'], ['uá', 'wá'], ['uài', 'wài'], ['uān', 'wān'], ['uén', 'wén'], ['uáng', 'wáng'], ['uéi', 'wéi'], ['üè', 'yuè'], ['üán', 'yuán'], ['ǘn', 'yún']].map(x => ({ text: x[1], show: x[0], ans: x[1], sub: bare(x[0])[0] })),
      /* 21 */
      dsyl: () => EASY.map(e => ({ text: '写' + NB + e.s, ans: e.s, say: sayOf(e), sub: e.fin })),
      dword2: () => TWO.filter((w, i) => w.py.split(' ').every(s => toneOf(s)) && w.py.split(' ').map(toneOf).join('') !== '33' && !/[一不]/.test(w.han)).filter((w, i) => i % 5 === 0).slice(0, 60).map(w => ({ text: '写' + NB + w.py.replace(' ', NB), ans: w.py, say: w.py + '（' + w.han + '）', han: w.han, sub: parse(w.py.split(' ')[0]).ini })),
      dsent: () => D.DICT.map((x, i) => ({ text: '写' + NB + x.py.replace(/ /g, NB), ans: x.py, say: x.han, han: x.han, aud: 'dic-' + i, sub: i })),
      /* 22 */
      zw: () => CHARS.map(c => ({ text: c.z + NB + c.s, han: c.z, ans: c.s, sub: parse(c.s).fin })),
      ww: () => TWO.filter(w => printed(w.han) && !/[一不]/.test(w.han)).map(w => ({ text: w.han + NB + w.py.replace(' ', NB), han: w.han, ans: w.py, sub: parse(w.py.split(' ')[0]).ini })),
      note: () => D.NOTE.map((x, i) => ({ text: x.han, han: x.han, ans: x.py, sub: i })),
      free: () => D.START.map((x, i) => ({ text: x.han + '……', py: x.py, han: x.han, sub: i })),
      /* 23 */
      abl: () => runs(50).map(i => {
        const hard = shuffle(Array.from('ABDEFGHILMNQRTY'), 'ab' + i).slice(0, 5).concat(shuffle(Array.from('CJKOPSUVWXZ'), 'ac' + i).slice(0, 3))
        const up = shuffle(hard, 'ad' + i)
        return { text: up.join(' '), hans: shuffle(up.map(x => x.toLowerCase()), 'ae' + i), pairs: up.map(x => [x, x.toLowerCase()]), sub: i }
      }),
      abf: () => runs(19).map(i => {
        const run = ABC.slice(i, i + 8)
        const gone = shuffle(runs(6), 'af' + i).slice(0, 3).map(x => x + 1).sort((a, b) => a - b)
        return { text: run.map((x, j) => gone.includes(j) ? '_' : x).join(NB), cells: run.map((x, j) => gone.includes(j) ? '' : x), ans: gone.map(j => run[j]).join(' '), sub: Math.floor(i / 7) }
      }),
      cnt: () => D.TWO1.flatMap(([a, b]) => [{ text: a, n: 2, ans: '两个', sub: 2 }, { text: b, n: 1, ans: '一个', sub: 1 }]),
      sep: () => D.SEP.map(w => ({ text: w.py, han: w.han, ans: glue(w.py.split(' ')), sub: 's' }))
        .concat(TWO.filter(w => printed(w.han) && w.py.split(' ').every(s => toneOf(s)) && !/^[aoeāáǎàōóǒòēéěè]/.test(w.py.split(' ')[1])).slice(0, 40).map(w => ({ text: w.py, han: w.han, ans: glue(w.py.split(' ')), sub: 'n', far: 1 }))),
      cap: () => D.PLACE.map(x => ({ text: x.py, han: x.han, ans: x.ans, kind2: '地名', sub: 'p' })).concat(D.PERSON.map(x => ({ text: x.py, han: x.han, ans: x.ans, kind2: '人名', sub: 'r' }))),
      caps: () => D.CAPS.map(x => ({ text: x.py, han: x.han, ans: x.ans, sub: /[A-Z].*[A-Z]/.test(x.ans) ? 1 : 0 })),
      /* 24 */
      d1: () => CHARS.map(c => ({ text: c.z + NB + c.s, han: c.z, py: c.s, ans: c.s[0] === bare(c.s)[0] ? c.s[0].toUpperCase() : bare(c.s)[0].toUpperCase(), sub: bare(c.s)[0] })),
      d2: () => runs(90).map(i => {
        const a = CHARS[hash('p' + i) % CHARS.length].s
        const same = i % 3 /* 三分之二的第一个字母一样，要往后比 */
        const list = CHARS.map(c => c.s).filter(s => bare(s) !== bare(a) && !/ü/.test(s) && (same ? bare(s)[0] === bare(a)[0] : bare(s)[0] !== bare(a)[0]))
        if (!list.length || /ü/.test(a)) return null
        const b = list[hash('q' + i) % list.length]
        const ans = bare(a) < bare(b) ? a : b
        return { text: [a, b].join(' '), opts: [a, b], ans, sub: same ? 1 : 0 }
      }).filter(Boolean),
      d3: () => CHARS.filter(c => ORDER.includes(bare(c.s)) && c.s === c.s.toLowerCase()).map(c => {
        const i = ORDER.indexOf(bare(c.s))
        const from = Math.max(0, Math.min(ORDER.length - 6, i - hash('w' + c.z) % 6))
        const table = ORDER.slice(from, from + 6).map((s, j) => [s, 20 + (from + j) * 4 + hash(s) % 3])
        return { text: c.z + NB + c.s, han: c.z, py: c.s, table, ans: String(table.find(x => x[0] === bare(c.s))[1]), sub: bare(c.s)[0] }
      }),
      d4: () => CHARS.map(c => ({ text: '查' + NB + c.z, han: c.z, py: c.s, sub: bare(c.s)[0] })),
      /* 25 */
      k1: () => TWO.filter(w => printed(w.han)).map(w => ({ text: w.py, han: w.han, ans: typed(w.py), sub: /ü|ǖ|ǘ|ǚ|ǜ/.test(w.py) ? 'v' : w.py.split(' ').some(s => parse(s).fin[0] === 'ü') ? 'u' : 'n' }))
        .concat([['绿草', 'lǜ cǎo'], ['绿树', 'lǜ shù'], ['女儿', 'nǚ ér'], ['女生', 'nǚ shēng'], ['绿叶', 'lǜ yè'], ['绿色', 'lǜ sè']].map(x => ({ text: x[1], han: x[0], ans: typed(x[1]), sub: 'v' })))
        .filter((x, i, a) => a.findIndex(y => y.text === x.text) === i),
      k2: () => D.CAND.map((x, i) => ({ text: x.han + NB + x.ans, show: x.han, keys: typed(x.py), ans: x.ans, hans: x.opts, sub: i })),
      k3: () => D.TYPE.map((x, i) => ({ text: x.han, han: x.han, ans: x.py.replace(/[.,?!]/g, '').split(' ').map(typed).join(' '), sub: i }))
    }
    const store = Object.create(null)
    /* 第 k 课 t 这种题的候选。第 19 课错了考第 18 课的句子 */
    return function bank(t, k) {
      const key = t + k
      return store[key] || (store[key] = (BANK[t] ? BANK[t]() : []).map(x => ({ t, lesson: k, pt: t, cat: CATS[t], ...x })))
    }
  }

  root.SumSum.pinyinDu = { LESSONS, HEAD, CATS, DOWN, KEEP, make }
})(typeof window !== 'undefined' ? window : globalThis)
