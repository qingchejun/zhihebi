/**
 * 拼音第 14～19 课「分清楚」的内容（2026-12-25）：每课分几组，先做 8 题小测，混哪组练哪组。出题在 js/pinyin-course.js。
 *   side：shape 长得像 / ini 声母 / fin 韵母 / tone 声调。a、b 是要分的两边（shape 的 b d p q 是四个）
 *   how 怎么分；tip 家长带着试一试；mixed 两边都有的词；twist 绕口令（都是自己编的）；quiz 小测里出几题
 *   old：改版前专题里的哪几项（都过了就不用再测这组）；extra：附加组，有些地方的孩子才混
 */
;(function (root) {
  'use strict'

  /* 那里=nà lǐ|… */
  function W(text) { return text ? text.split('|').map(function (x) { var p = x.split('='); return { han: p[0], py: p[1] } }) : [] }

  var LESSONS = [
    { n: 14, name: '长得像的字母', one: '看圆肚子在竖线哪一边，竖往上还是往下。', groups: [
      { key: 'bdpq', name: 'b d p q', side: 'shape', a: ['b', 'd', 'p', 'q'], old: ['letters', 'bd', 'bp', 'dq', 'pq'], quiz: { circle: 1, pick: 1 },
        how: 'b d 的竖往上，p q 的竖往下。b p 的圆肚子在右边，d q 的在左边。', tip: '两只手握拳，竖起大拇指，手心对着自己：左手像 b，右手像 d。',
        mixed: '地板=dì bǎn|旁边=páng biān|跑道=pǎo dào|皮球=pí qiú|拍球=pāi qiú|大炮=dà pào|起步=qǐ bù|铺地=pū dì' },
      { key: 'mn', name: 'm n', side: 'shape', a: ['m', 'n'], old: ['mn'], quiz: { circle: 1, pick: 1 },
        how: 'm 有两座桥，n 只有一座桥。', tip: '用手指描一描，过几座桥就说几。', mixed: '农民=nóng mín|柠檬=níng méng|每年=měi nián|奶妈=nǎi mā|牛毛=niú máo' },
      { key: 'ft', name: 'f t', side: 'shape', a: ['f', 't'], old: ['ft'], quiz: { circle: 1, pick: 1 },
        how: 'f 的弯头在上面，像路灯。t 的弯钩在下面。', tip: '伸手摸一摸：弯在头上是 f，弯在脚下是 t。', mixed: '饭团=fàn tuán|方糖=fāng táng|粉条=fěn tiáo|头发=tóu fa|发烫=fā tàng' },
      { key: 'uv', name: 'u ü', side: 'shape', a: ['u', 'ü'], old: ['uv'], quiz: { circle: 1, pick: 1 },
        how: 'ü 头上有两点，u 没有。两点跟在 n、l 后面不能丢。', tip: '读 u 嘴往前伸；读 ü 先读 i，嘴再撮圆。', mixed: '绿树=lǜ shù|旅途=lǚ tú|绿布=lǜ bù|绿竹=lǜ zhú' }
    ] },
    { n: 15, name: 'n 和 l', one: '捏住鼻子试：n 读不出，l 照样能读。', groups: [
      { key: 'nl', name: 'n l', side: 'ini', a: ['n'], b: ['l'], old: ['nl'], quiz: { ear: 2, pick: 1, pair: 1 },
        how: '舌尖都顶住上牙后面。读 n，气从鼻子出来；读 l，气从舌头两边出来。', tip: '捏住鼻子读「你、里」：「你」读不出来，「里」照样能读。',
        mixed: '那里=nà lǐ|努力=nǔ lì|年龄=nián líng|能量=néng liàng|奶酪=nǎi lào|老年=lǎo nián|冷暖=lěng nuǎn|牛栏=niú lán',
        twist: '牛牛拉梨，奶奶拿梨。=niú niu lā lí, nǎi nai ná lí.|老奶奶挑来六篮梨。=lǎo nǎi nai tiāo lái liù lán lí.|奶牛来了，男孩拿篮来。=nǎi niú lái le, nán hái ná lán lái.' },
      { key: 'fh', name: 'f h', side: 'ini', a: ['f'], b: ['h'], extra: true, quiz: { ear: 1, pick: 1 },
        how: 'f 用上牙碰下嘴唇；h 嘴唇不碰，舌根往后，像哈气。', tip: '照镜子读「飞、黑」：读「飞」看得见上牙碰嘴唇。',
        mixed: '粉红=fěn hóng|凤凰=fèng huáng|黄蜂=huáng fēng|海风=hǎi fēng|花费=huā fèi|合法=hé fǎ|回复=huí fù|发挥=fā huī',
        twist: '风吹花，花飞回家。=fēng chuī huā, huā fēi huí jiā.|灰飞机飞过黄房子。=huī fēi jī fēi guò huáng fáng zi.' },
      { key: 'rl', name: 'r l', side: 'ini', a: ['r'], b: ['l'], extra: true, quiz: { ear: 1, pick: 1 },
        how: 'r 舌尖翘起来，不碰上面；l 舌尖顶住上牙后面，再放开。', tip: '读「热」，舌头悬着不碰；读「乐」，舌尖弹一下。',
        mixed: '日历=rì lì|老人=lǎo rén|路人=lù rén|热量=rè liàng|人类=rén lèi|热烈=rè liè|猎人=liè rén',
        twist: '热锅里，肉热了。=rè guō li, ròu rè le.|老人日日来买肉。=lǎo rén rì rì lái mǎi ròu.' }
    ] },
    { n: 16, name: '平舌翘舌', one: '舌尖平着还是翘着。', groups: [
      { key: 'zzh', name: 'z zh', side: 'ini', a: ['z'], b: ['zh'], old: ['zzh'], quiz: { ear: 1, pick: 1, pair: 1 },
        how: 'z 舌尖平平地顶住牙齿背后；zh 舌尖翘起来，顶住上面。', tip: '摊平手掌读 z，手指往上翘读 zh，边读边做。',
        mixed: '正在=zhèng zài|组长=zǔ zhǎng|张嘴=zhāng zuǐ|制造=zhì zào|作者=zuò zhě|尊重=zūn zhòng|种子=zhǒng zi|桌子=zhuō zi',
        twist: '早上找纸做竹子。=zǎo shang zhǎo zhǐ zuò zhú zi.|竹子栽在桌子左。=zhú zi zāi zài zhuō zi zuǒ.' },
      { key: 'cch', name: 'c ch', side: 'ini', a: ['c'], b: ['ch'], old: ['cch'], quiz: { ear: 1, pick: 1, pair: 1 },
        how: 'c 舌尖放平，ch 舌尖翘起来，两个都要喷出一股气。', tip: '手放在嘴前都有气，差的只是舌尖翘不翘。',
        mixed: '操场=cāo chǎng|菜场=cài chǎng|除草=chú cǎo|餐车=cān chē|财产=cái chǎn|车次=chē cì|出操=chū cāo|春蚕=chūn cán',
        twist: '菜场有车，车上有菜。=cài chǎng yǒu chē, chē shang yǒu cài.|小虫藏草丛，出来吃青菜。=xiǎo chóng cáng cǎo cóng, chū lái chī qīng cài.' },
      { key: 'ssh', name: 's sh', side: 'ini', a: ['s'], b: ['sh'], old: ['ssh'], quiz: { ear: 1, pick: 1 },
        how: 's 舌尖放平，气从牙缝里出来；sh 舌尖翘起来，气从上面的缝里出来。', tip: '拖长了读 s，舌尖慢慢往上翘，就变成 sh。',
        mixed: '松鼠=sōng shǔ|松树=sōng shù|宿舍=sù shè|算术=suàn shù|三十=sān shí|十四=shí sì|上色=shàng sè|随时=suí shí',
        twist: '松鼠三岁，上山数松树。=sōng shǔ sān suì, shàng shān shǔ sōng shù.|叔叔洒水，扫沙又扫石。=shū shu sǎ shuǐ, sǎo shā yòu sǎo shí.' }
    ] },
    { n: 17, name: '前后鼻音', one: '收尾时舌尖顶在前面，还是舌根抬在后面。', groups: [
      { key: 'anang', name: 'an ang', side: 'fin', a: ['an'], b: ['ang'], old: ['anang'], quiz: { ear: 1, pick: 1, fill: 1 },
        how: '读 an，最后舌尖顶住上牙后面；读 ang，最后舌根往后抬，嘴还张着。', tip: '读完停住不动，看看嘴：an 嘴快合上，ang 嘴大开着。',
        mixed: '上山=shàng shān|山羊=shān yáng|南方=nán fāng|傍晚=bàng wǎn|班长=bān zhǎng|反光=fǎn guāng|担当=dān dāng|方案=fāng àn' },
      { key: 'eneng', name: 'en eng', side: 'fin', a: ['en'], b: ['eng'], old: ['eneng'], quiz: { ear: 1, pick: 1, fill: 1 },
        how: '读 en，最后舌尖顶住前面；读 eng，舌根往后抬，舌尖不顶。', tip: '用舌尖检查：读完「门」，舌尖顶着；读完「风」，舌尖空着。',
        mixed: '城门=chéng mén|人生=rén shēng|真正=zhēn zhèng|生根=shēng gēn|本能=běn néng|门缝=mén fèng|分成=fēn chéng' },
      { key: 'ining', name: 'in ing', side: 'fin', a: ['in'], b: ['ing'], old: ['ining'], quiz: { ear: 1, pick: 1 },
        how: '读 in，最后舌尖顶住前面；读 ing，舌根往后抬。', tip: '读完「心」，舌尖顶着；读完「星」，舌尖空着，鼻子后面在响。',
        mixed: '心情=xīn qíng|金星=jīn xīng|民警=mín jǐng|精心=jīng xīn|亲情=qīn qíng|拼命=pīn mìng|平民=píng mín' }
    ] },
    { n: 18, name: '韵母双胞胎', one: '先看谁在前，嘴就从谁开始。', groups: [
      { key: 'aiei', name: 'ai ei', side: 'fin', a: ['ai'], b: ['ei'], old: ['aiei'], quiz: { ear: 1, fill: 1 },
        how: 'ai 从 a 开始，嘴先张大；ei 从 e 开始，嘴只张一半。', tip: '两根手指竖着放嘴边：读 ai 放得进，读 ei 放不进。', mixed: '黑白=hēi bái|背带=bēi dài|白费=bái fèi|内在=nèi zài|采煤=cǎi méi' },
      { key: 'ieei', name: 'ie ei', side: 'fin', a: ['ie'], b: ['ei'], old: ['ieei'], quiz: { pick: 1, fill: 1 },
        how: 'i 在前面就从 i 开始，像在笑；e 在前面就从 e 开始。', tip: '先读「爷」，再读「飞」，听听开头是谁。', mixed: '姐妹=jiě mèi|飞碟=fēi dié|黑夜=hēi yè' },
      { key: 'iuui', name: 'iu ui', side: 'fin', a: ['iu'], b: ['ui'], old: ['iuui'], quiz: { ear: 1, fill: 1 },
        how: 'iu 从 i 滑到 u，嘴越来越圆；ui 从 u 滑到 i，嘴越来越扁。声调都标在后面那个。', tip: '照镜子读「牛、水」，看嘴是变圆还是变扁。', mixed: '流水=liú shuǐ|水牛=shuǐ niú|推球=tuī qiú|秋水=qiū shuǐ|酒水=jiǔ shuǐ' },
      { key: 'aoou', name: 'ao ou', side: 'fin', a: ['ao'], b: ['ou'], old: ['aoou'], extra: true, quiz: { ear: 1 },
        how: 'ao 从 a 开始，嘴先张大；ou 从 o 开始，嘴一直是圆的。', tip: '读「猫、狗」，看开头嘴大不大。', mixed: '小狗=xiǎo gǒu|高楼=gāo lóu|老头=lǎo tóu|招手=zhāo shǒu|口哨=kǒu shào|头脑=tóu nǎo' },
      { key: 'erei', name: 'er ei', side: 'er', a: ['er'], b: ['ei'], extra: true, quiz: { ear: 1 },
        how: 'er 读的时候舌尖要卷起来；ei 不卷。er 前面从来不加别的字母。', tip: '读「二」，舌头往里卷；读「黑」，舌头放平。', mixed: '' }
    ] },
    { n: 19, name: '四个声调', one: '调变了，意思就变了。', groups: [
      { key: 't23', name: '二声和三声', side: 'tone', old: ['tone23'], quiz: { ear: 2, hmark: 1 },
        how: '二声一路往上扬；三声先往下，再上来。', tip: '用手画：二声像上坡，三声像下坡再上坡。' },
      { key: 't4', name: '四个声调混着', side: 'tone', old: ['tones', 'tone-change'], quiz: { mean: 2, hmark: 1 },
        how: '一声平，二声扬，三声拐弯，四声降。调一变，就成了另一个字。', tip: '不知道是第几声，就把四声从头念一遍，对上哪个是哪个。' },
      { key: 'two', name: '两个字连起来', side: 'tone', quiz: { hmark: 1, mean: 1 },
        how: '两个字连着读，各读各的调，前一个字的调不能跟着后一个跑。', tip: '一个字一个字用手画，再连起来画一遍。' }
    ] }
  ]
  LESSONS.forEach(function (l) {
    l.groups.forEach(function (g) {
      g.lesson = l.n
      g.mixed = W(g.mixed)
      g.twist = W(g.twist)
    })
  })

  /* 调不一样、意思就不一样（第 19 课选意思）：每组里随便挑两个 */
  var MEAN = W('花=huā|画=huà//妈=mā|马=mǎ//书=shū|树=shù//天=tiān|田=tián//八=bā|把=bǎ|爸=bà//白=bái|百=bǎi//鱼=yú|雨=yǔ//衣=yī|椅=yǐ//土=tǔ|兔=tù//山=shān|闪=shǎn//星=xīng|姓=xìng//果=guǒ|过=guò|国=guó//打=dǎ|大=dà//石=shí|是=shì//日=rì//四=sì//风=fēng//飞=fēi//力=lì|里=lǐ//午=wǔ|雾=wù//青=qīng|请=qǐng|情=qíng//高=gāo//多=duō|朵=duǒ//拍=pāi|排=pái'
    .replace(/\/\//g, '|//|')).reduce(function (out, w) {
    if (!w.py) out.push([])
    else out[out.length - 1].push(w)
    return out
  }, [[]]).filter(function (x) { return x.length > 1 })
  var MEAN2 = ['大鱼=dà yú|大雨=dà yǔ', '土地=tǔ dì|徒弟=tú dì', '水饺=shuǐ jiǎo|睡觉=shuì jiào', '小鱼=xiǎo yú|小雨=xiǎo yǔ', '小书=xiǎo shū|小树=xiǎo shù', '小花=xiǎo huā|小画=xiǎo huà', '看书=kàn shū|看树=kàn shù', '花朵=huā duǒ|画多=huà duō'].map(W)
  /* 听了标调的两字词。两个三声连着的不放（会变调，第 23 课讲） */
  var TWO = W('地图=dì tú|牛奶=niú nǎi|苹果=píng guǒ|火车=huǒ chē|老师=lǎo shī|大海=dà hǎi|学校=xué xiào|白云=bái yún|小鱼=xiǎo yú|鸡蛋=jī dàn|河马=hé mǎ|草地=cǎo dì|书包=shū bāo|皮球=pí qiú|雨衣=yǔ yī|大门=dà mén|飞机=fēi jī|马车=mǎ chē|下雨=xià yǔ|海洋=hǎi yáng|土豆=tǔ dòu|花园=huā yuán|足球=zú qiú|电话=diàn huà|回家=huí jiā|可乐=kě lè|积木=jī mù')

  root.SumSum = root.SumSum || {}
  root.SumSum.pinyinFen = { LESSONS: LESSONS, MEAN: MEAN, MEAN2: MEAN2, TWO: TWO }
})(typeof window !== 'undefined' ? window : globalThis)
