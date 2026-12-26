/**
 * 「今天」首页校验脚本。用法：node tools/check-today.js
 *
 * 首页的四张卡片全靠读各板块存在浏览器里的数据拼出来，读错的代价是家长点「打印」
 * 印出来的和卡片上写的不是一回事。所以这里压住：
 *   - 空浏览器（第一次来）每张卡都有合理的默认内容，不报错；
 *   - 奥数「接着学」指向大纲顺序里第一个没学的，全学完了改成综合复习；
 *   - 有视频的课标出时长，没视频的不标；
 *   - 识字的周次、字序区间、错字数和板块页上算的一致（已移出的不算错字）；
 *   - 口算 / 数独的摘要来自上次的设置，命中预设时用预设名；
 *   - 数据被改坏（不是 JSON、字段乱填）时退回默认值，不抛异常。
 */
'use strict'

require("../js/store.js") // 写入收口：各板块 settings 的 save 走它（对缺 localStorage 静默，node 下无害）
/* 板块脚本都是「挂到 root.SumSum 上」的写法，node 下 root 就是 globalThis */
require('../js/settings.js')
require('../js/kousuan-tags.js')
require('../js/kousuan-mode.js')
require('../js/aoshu-topics.js')
require('../js/aoshu-videos.js')
require('../js/shudu-core.js')
require('../js/shudu-settings.js')
require('../js/shizi-data.js')
require('../js/shizi-rj-data.js')
require('../js/shizi-core.js')
require('../js/shizi-xie.js')
require('../js/shizi-settings.js')
require('../js/pinyin-syllables.js')
require('../js/pinyin-words.js')
require('../js/pinyin-data.js')
require('../js/pinyin-core.js')
require('../js/pinyin-letters.js')
require('../js/pinyin-zi.js')
require('../js/pinyin-fen.js')
require('../js/pinyin-du-data.js')
require('../js/pinyin-du.js')
require('../js/pinyin-course.js')
require('../js/pinyin-storage.js')
require('../js/today-core.js')

var T = globalThis.SumSum.today

var problems = []
function check(cond, msg) {
  if (!cond) problems.push(msg)
}

function fakeStorage(init) {
  var m = Object.assign({}, init)
  return {
    getItem: function (k) {
      return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null
    }
  }
}

/* 2026-10-04 是星期日 */
var NOW = new Date(2026, 9, 4, 20, 30)

/* ---------- 空浏览器 ---------- */

var empty = T.build(fakeStorage({}), NOW)
/* 2026-12-04 课程重排：L1 补充并进 L1，按主题排、共 40 课；2026-12-06 插入 02 第几个和摆数、04 加减法应用后共 42 课；2026-12-07 插入 42 空瓶换水（补充）、44 趣味陷阱题（补充）、45 至少和至多后共 45 课；同日插入 08 加减混合运算、09 巧算加减法后共 47 课；同日插入 14 数列找规律（补充）、16 图形找规律（补充）、20 等量代换（补充）、45 排队问题（补充）后共 51 课；2026-12-08 插入 30 图形的加减、39 图形的拼和分后共 53 课；同日插入 10 巧算加减法（进阶）后共 54 课；同日插入 18 找规律（进阶）后共 55 课；同日插入 23 等量代换（进阶）后共 56 课；同日插入 33 火柴棒游戏（进阶）后共 57 课；2026-12-11 插入 32 图形计数（进阶）后共 58 课；2026-12-12 插入 42 正方体展开图（进阶）后共 59 课；同日插入 44 数独（进阶）后共 60 课；同日插入 47 图形的拼和分（进阶）后共 61 课；同日插入 50 枚举（进阶）后共 62 课；学完一年级上接着学二年级，学完前 18 课接着学 19 比长短；
   2026-12-08 分册：一年级上（L1）/ 一年级下（L1B）/ 二年级（L2），课号每册从 01 连续编；进阶课（adv）不进「接着学」，
   首页卡片的进度按下一课所在的册算 */
;(function () {
  var O = globalThis.SumSum.aoshu.OUTLINE
  check(O.filter(function (o) { return o.stage === 'L1' }).length === 62 && O.every(function (o) { return globalThis.SumSum.aoshu.STAGES.some(function (st) { return st.code === o.stage }) }), '大纲一年级上 62 课，每课都在 STAGES 列的册里')
  globalThis.SumSum.aoshu.STAGES.forEach(function (st) {
    var B = O.filter(function (o) { return o.stage === st.code })
    check(B.every(function (o, i) { return o.no === (i < 9 ? '0' : '') + (i + 1) }), st.name + '的课号要从 01 连续编到 ' + B.length)
    /* 同一册里同一个主题的课要挨着（进阶课插在同主题后面，不能落到别的主题中间） */
    var seenTheme = {}, last = null
    B.forEach(function (o) {
      if (!o.theme || o.theme === last) return
      check(!seenTheme[o.theme], st.name + '的主题「' + o.theme + '」被别的主题隔开了：' + o.id)
      seenTheme[o.theme] = 1
      last = o.theme
    })
  })
  check(O.every(function (o) { return !o.adv || /（进阶）$/.test(o.name) }), '进阶课课名要以「（进阶）」结尾')
  var A1 = O.filter(function (o) { return o.stage === 'L1' }).map(function (o) { return o.id })
  var r = T.build(fakeStorage({ 'sumsum:aoshu:learned:v1': JSON.stringify(A1) }), NOW)
  check(r.aoshu.next && r.aoshu.next.id === 'shushi' && r.aoshu.next.no === '01' && r.aoshu.next.tag === '一下 01', '学完一年级上接着学应是一下 01 竖式加减和改错：' + JSON.stringify(r.aoshu.next))
  var r10 = T.build(fakeStorage({ 'sumsum:aoshu:learned:v1': JSON.stringify(A1.slice(0, 18)) }), NOW)
  check(r10.aoshu.next && r10.aoshu.next.id === 'bichang' && r10.aoshu.next.no === '19' && r10.aoshu.next.lessonNo === '一上 · 第 19 课' && r10.aoshu.total === 62 && r10.aoshu.book === '一年级上', '学完前 18 课接着学应是一上 19 比长短，进度按一年级上 62 课算：' + JSON.stringify(r10.aoshu.next))
  /* 进阶课：找规律的普通课学完（进阶课没学），接着学跳过找规律（进阶）走比长短，并提示找规律（进阶）；还差一课没学不提示 */
  var A = globalThis.SumSum.aoshu
  var at = O.map(function (o) { return o.id }).indexOf('guilvjj')
  var upto = O.slice(0, at).map(function (o) { return o.id })
  var ra = T.build(fakeStorage({ 'sumsum:aoshu:learned:v1': JSON.stringify(upto) }), NOW)
  check(ra.aoshu.next && ra.aoshu.next.id === 'bichang', '进阶课不进接着学：' + JSON.stringify(ra.aoshu.next))
  check(ra.aoshu.adv && ra.aoshu.adv.id === 'guilvjj', '找规律普通课学完要提示找规律（进阶）：' + JSON.stringify(ra.aoshu.adv))
  var rb = T.build(fakeStorage({ 'sumsum:aoshu:learned:v1': JSON.stringify(upto.slice(0, -1)) }), NOW)
  check(!rb.aoshu.adv || rb.aoshu.adv.id !== 'guilvjj', '找规律还差一课没学，不提示找规律（进阶）：' + JSON.stringify(rb.aoshu.adv))
  check(A.lessonTag(O[at]) === '一上 18' && A.lessonNo(O[0]) === '一上 · 第 01 课', '课号写法：' + A.lessonTag(O[at]))
  /* 真的进阶课：数与计算的普通课都学完（进阶课没学），接着学走找规律；巧算加减法（进阶）2026-12-23 起暂不出题，不提示 */
  var calc = O.filter(function (o) { return o.stage === 'L1' && o.theme === '数与计算' && !o.adv }).map(function (o) { return o.id })
  var rc = T.build(fakeStorage({ 'sumsum:aoshu:learned:v1': JSON.stringify(calc) }), NOW)
  check(rc.aoshu.next && rc.aoshu.next.id === 'xulie' && !rc.aoshu.adv, '数与计算学完接着学数列找规律；巧算加减法（进阶）暂不出题，不提示：' + JSON.stringify(rc.aoshu.next) + JSON.stringify(rc.aoshu.adv))
  /* 2026-12-13 站长截图：课程重排后，早先按老顺序学过的课散在后面（11～14、16、21、33、48、49、51），01～06 学了、07 没学。
     推荐「从头数第一节没学的」= 07；后面「计数与枚举」普通课虽然学完了，也不能提示去挑战一上 50 枚举（进阶） */
  var L1 = O.filter(function (o) { return o.stage === 'L1' })
  var scattered = L1.filter(function (o) { return ['01', '02', '03', '04', '05', '06', '11', '12', '13', '14', '16', '21', '33'].indexOf(o.no) >= 0 || (o.theme === '计数与枚举' && !o.adv) }).map(function (o) { return o.id })
  var rs = T.build(fakeStorage({ 'sumsum:aoshu:learned:v1': JSON.stringify(scattered) }), NOW)
  check(rs.aoshu.next && rs.aoshu.next.no === '07' && rs.aoshu.next.tag === '一上 07', '01～06 学了、07 没学，接着学应是一上 07：' + JSON.stringify(rs.aoshu.next))
  check(!rs.aoshu.adv, '前面还有课没学，不提示后面主题的进阶课：' + JSON.stringify(rs.aoshu.adv))
  check(!A.advReady(function (id) { return scattered.indexOf(id) >= 0 }), 'advReady 也不能越过没学的普通课')
  O.forEach(function (o) {
    var t = globalThis.SumSum.aoshu.topics[o.id]
    if (t) check(t.no === o.no && t.stage === o.stage, o.id + ' 知识点文件的课号 / 阶段和大纲不一致：' + t.no + ' ' + t.stage)
  })
})()
check(empty.date === '10 月 4 日 星期日', '日期：' + empty.date)

check(empty.aoshu.learned === 0 && empty.aoshu.total === 62, '空浏览器 奥数进度：' + empty.aoshu.learned + '/' + empty.aoshu.total)
check(empty.aoshu.next && empty.aoshu.next.id === 'daxiao', '空浏览器 奥数接着学应是第 01 课：' + JSON.stringify(empty.aoshu.next))
check(empty.aoshu.href === 'aoshu.html?topic=daxiao&review=false', '空浏览器 奥数链接：' + empty.aoshu.href)
check(empty.aoshu.printHref === empty.aoshu.href + '#print', '奥数打印链接要带 #print：' + empty.aoshu.printHref)
check(empty.aoshu.video && empty.aoshu.video.src === '/v/aoshu/daxiao.mp4', '第 01 课有视频（2026-12-06 起），首页要标：' + JSON.stringify(empty.aoshu.video))
check(empty.aoshu.parts === '讲解 + 练习 + 解析', '奥数默认三部分都印：' + empty.aoshu.parts)

/* 2026-11-27 起新用户默认统编版：空浏览器是统编版、整册 */
check(empty.shizi.book === 'rj1a', '空浏览器 识字默认统编版：' + empty.shizi.book)
check(empty.shizi.wrong === 0 && empty.shizi.repeats === 0, '空浏览器 错字数应为 0')
check(empty.shizi.due === 0 && empty.shizi.dueOnSheet === 0, '空浏览器 每日一卷到期数应为 0')
check(empty.shizi.mode === 'daily', '空浏览器 识字模式应是每日一卷')
check(empty.shizi.printHref === 'shizi.html#print', '识字打印链接不能带设置参数（带了会忽略本地进度）：' + empty.shizi.printHref)

var KMd = globalThis.SumSum.kousuanMode
check(KMd && empty.kousuan.title === '加减法混合', '空浏览器 口算标题是默认难度（出厂参数 20 以内加减混合）：' + empty.kousuan.title)
check(empty.kousuan.meta === '20 题 · 2 列 · A4 纵向', '空浏览器 口算摘要：' + empty.kousuan.meta)
check(empty.kousuan.printHref === 'kousuan.html#print', '口算打印链接：' + empty.kousuan.printHref)

check(empty.shudu.title === '四宫格 · 7 个提示', '空浏览器 数独标题：' + empty.shudu.title)
check(empty.shudu.printHref === 'shudu.html#print', '数独打印链接：' + empty.shudu.printHref)

/* ---------- 有进度的浏览器 ---------- */

var learned8 = ['daxiao', 'dijige', 'coushi', 'yiduobushao', 'yiduobushao2', 'jiajian', 'tianfu', 'shuzimi', 'shuzimi2']
var used = T.build(fakeStorage({
  'sumsum:aoshu:learned:v1': JSON.stringify(learned8),
  'sumsum:aoshu:v1': JSON.stringify({ topic: 'tuxing', lessonPage: false, answerPage: true }),
  'sumsum:shizi:v1': JSON.stringify({ week: 3, perWeek: 100, withWrong: true }),
  'sumsum:shizi:wrong:v3': JSON.stringify({
    鸟: { add: '2026-09-20', n: 3, k: 0, due: '' },
    闪: { add: '2026-09-21', n: 2, k: 1, due: '' },
    瓜: { n: 2, out: '2026-09-25', first: '2026-09-01' }, // 已毕业：不算错字，也不算反复错（2026-12-20 改：「其中」只数在集的）
    伞: { add: '2026-09-28', n: 1, k: 0, due: '' }
  }),
  'sumsum:settings:v1': JSON.stringify({ mode: 'addsub', min: 0, max: 20, carryMode: 'carryonly', count: 40, columns: 2 }),
  'sumsum:shudu:v1': JSON.stringify({ shape: 's6', clues: 18, count: 2, copies: 2 })
}), NOW)

check(used.aoshu.learned === 9, '奥数已学数：' + used.aoshu.learned)
check(used.aoshu.next.id === 'hebubian' && used.aoshu.next.no === '07', '学了 01～06 和 08～10，接着学应是 07 和不变与差不变：' + JSON.stringify(used.aoshu.next))
check(used.aoshu.video && used.aoshu.video.dur === globalThis.SumSum.aoshuVideos.of('hebubian').dur, '和不变与差不变有视频：' + JSON.stringify(used.aoshu.video))
check(used.aoshu.parts === '练习 + 解析', '关了讲解页，摘要就不该写讲解：' + used.aoshu.parts)

check(used.shizi.week === 3 && used.shizi.from === 201 && used.shizi.to === 300, '识字第 3 周应是 201–300：' + used.shizi.from + '–' + used.shizi.to)
check(used.shizi.wrong === 3, '错字集 3 个（已移出的瓜不算）：' + used.shizi.wrong)
check(used.shizi.repeats === 2, '反复错 2 个（鸟、闪；毕业的瓜不算，不然会出现「错字集 88 个，其中 107 个反复错」）：' + used.shizi.repeats)
check(used.shizi.dueOnSheet === 3, '今天卷上的错字 3 个（到期 3 个，不到 10 个全上）：' + used.shizi.dueOnSheet)
/* 到期的错字多过 10 个：卷上只放 10 个（DAILY_WRONG_MAX），卡片标题照卷面写，别写成「今天到期 71 个字」 */
;(function () {
  var m = {}
  '一二三四五六七八九十百千万'.split('').forEach(function (ch, i) { m[ch] = { add: '2026-09-20', n: i < 4 ? 2 : 1, k: 0, due: '' } })
  m.瓜 = { n: 5, out: '2026-09-25' }
  var r = T.build(fakeStorage({ 'sumsum:shizi:wrong:v3': JSON.stringify(m) }), NOW)
  check(r.shizi.wrong === 13 && r.shizi.due === 13 && r.shizi.dueOnSheet === 10, '13 个到期，卷上只放 10 个：' + JSON.stringify([r.shizi.wrong, r.shizi.due, r.shizi.dueOnSheet]))
  check(r.shizi.repeats === 4 && r.shizi.repeats <= r.shizi.wrong, '反复错只数在集的 4 个，不超过错字集：' + r.shizi.repeats)
})()
check(used.shizi.due === 3, '每日一卷到期 3 个（鸟/闪/伞 due 空=今天到期，瓜毕业不算）：' + used.shizi.due)
check(used.shizi.withWrong === true, '识字附错字页的开关要带出来')

/* 人教版：卡片写学到哪一课，单元检查是第几单元 */
var rjCard = T.build(fakeStorage({ 'sumsum:shizi:v1': JSON.stringify({ book: 'rj1a', lesson: 24, unit: 5 }) }), new Date(2026, 10, 22)).shizi
check(rjCard.book === 'rj1a' && rjCard.bookShort === '统编一上', '人教版卡片：字表名 ' + rjCard.bookShort)
check(rjCard.lessonLabel === '课文 4《四季》', '人教版卡片：学到 ' + rjCard.lessonLabel)
check(rjCard.xie && rjCard.xie.label === '课文 4《四季》' && rjCard.xie.chars === '四小鸟是天', '人教版卡片：写字练课文 4 ' + JSON.stringify(rjCard.xie))
check(rjCard.xie.href === '/xiezi', '人教版卡片：写字链接直达写字页（2026-11-28 起单独一页）')
/* 2026-11-28 起写字和认字的字表分开：认字用某恩，写字照样有（没选过从统编一上第一课开始） */
var hx = T.build(fakeStorage({ 'sumsum:shizi:v1': JSON.stringify({ book: 'hongen' }) }), new Date(2026, 10, 22)).shizi.xie
check(hx && hx.chars.length > 0, '认字用某恩：写字照样有，从一上开始：' + JSON.stringify(hx))
var hx2 = T.build(fakeStorage({ 'sumsum:shizi:v1': JSON.stringify({ book: 'hongen', xieBook: 'rj1b' }) }), new Date(2026, 10, 22)).shizi.xie
check(hx2 && hx && hx2.chars !== hx.chars, '写字单独选了一下：练一下的字')
check(rjCard.unitName === '第五单元' && rjCard.chars.length === 20, '人教版卡片：单元与缩略字 ' + rjCard.unitName + ' ' + rjCard.chars.length)
var rjAll = T.build(fakeStorage({ 'sumsum:shizi:v1': JSON.stringify({ book: 'rj1a' }) }), new Date(2026, 10, 22)).shizi
var lastTab = T.build(fakeStorage({ 'sumsum:shizi:v1': JSON.stringify({ mode: 'history' }) }), new Date(2026, 10, 22)).shizi
check(lastTab.mode === 'daily', '识字页上次停在「历史」，卡片仍是每日一卷：' + lastTab.mode)
check(rjAll.lessonLabel === '整册', '人教版没设进度时写「整册」：' + rjAll.lessonLabel)

check(used.kousuan.title === '20以内进退位', '命中预设时用预设名：' + used.kousuan.title)
check(used.kousuan.meta === '加减法混合 · 40 题 · 2 列 · A4 纵向', '口算摘要：' + used.kousuan.meta)

check(used.shudu.title === '六宫格 · 18 个提示', '数独标题：' + used.shudu.title)
check(used.shudu.meta === '2 题 · 2 份 · 自动排版', '数独摘要：' + used.shudu.meta)

/* 跳着学：第 01 课没学、后面学了一堆，接着学仍然回到 01 */
var skip = T.build(fakeStorage({ 'sumsum:aoshu:learned:v1': JSON.stringify(['coushi', 'tianfu']) }), NOW)
check(skip.aoshu.next.id === 'daxiao', '跳着学时接着学指向第一个没学的：' + skip.aoshu.next.id)

/* 全学完：没有「接着学」，改成综合复习 */
var allIds = globalThis.SumSum.aoshu.OUTLINE.map(function (o) { return o.id })
var done = T.build(fakeStorage({ 'sumsum:aoshu:learned:v1': JSON.stringify(allIds) }), NOW)
check(done.aoshu.next === null, '全学完不该还有接着学')
check(done.aoshu.href === 'aoshu.html?review=true', '全学完点进去应是综合复习：' + done.aoshu.href)

/* 已学列表里混进大纲里没有的 id（老版本留下的），不能把进度算多 */
var stale = T.build(fakeStorage({ 'sumsum:aoshu:learned:v1': JSON.stringify(['daxiao', 'no-such-topic']) }), NOW)
check(stale.aoshu.learned === 1, '不在大纲里的 id 不算进度：' + stale.aoshu.learned)

/* ---------- 数据被改坏 ---------- */

var broken
try {
  broken = T.build(fakeStorage({
    'sumsum:aoshu:learned:v1': '{oops',
    'sumsum:aoshu:v1': 'null',
    'sumsum:shizi:v1': JSON.stringify({ week: 999, perWeek: 'abc' }),
    'sumsum:shizi:wrong:v2': JSON.stringify([1, 2, 3]),
    'sumsum:shizi:wrong:v3': JSON.stringify([1, 2, 3]),
    'sumsum:settings:v1': JSON.stringify({ mode: 'nope', count: -5 }),
    'sumsum:shudu:v1': '"just a string"'
  }), NOW)
} catch (e) {
  problems.push('数据改坏时抛了异常：' + e.message)
}
if (broken) {
  check(broken.aoshu.learned === 0, '已学数据坏了应当作 0')
  check(broken.shizi.week === 16, '周次超出范围应钳到最后一周：' + broken.shizi.week)
  check(broken.shizi.wrong === 0, '错字集格式不对应当作空')
  check(broken.kousuan.title === '加减法混合', '口算模式乱填应退回默认：' + broken.kousuan.title)
  check(broken.shudu.title === '四宫格 · 7 个提示', '数独设置坏了应退回默认：' + broken.shudu.title)
}

/* 存储本身不可用（隐私模式下 getItem 直接抛） */
try {
  var hostile = T.build({ getItem: function () { throw new Error('denied') } }, NOW)
  check(hostile.aoshu.learned === 0 && hostile.shizi.week === 1, '存储不可用时应全用默认值')
} catch (e) {
  problems.push('存储不可用时抛了异常：' + e.message)
}

/* ---------- 视频登记表 ---------- */

var V = globalThis.SumSum.aoshuVideos
check(V.of('xulie').src === '/v/aoshu/xulie-4.mp4' && V.of('xulie').dur === '4:59' &&
  V.of('xulie').poster === 'https://video.zhihebi.com/aoshu/xulie-4.jpg', '数列找规律视频：' + JSON.stringify(V.of('xulie')))
check(V.of('shuzimi').src === '/v/aoshu/shuzimi-4.mp4' && V.of('shuzimi').dur === '5:25' &&
  V.of('shuzimi').poster === 'https://video.zhihebi.com/aoshu/shuzimi-4.jpg', '数字谜问题（基础篇）视频：' + JSON.stringify(V.of('shuzimi')))
check(V.of('yiduobushao').src === '/v/aoshu/yiduobushao-4.mp4' && V.of('yiduobushao').dur === '4:13' &&
  V.of('yiduobushao').poster === 'https://video.zhihebi.com/aoshu/yiduobushao-4.jpg', '移多补少（基础篇）视频：' + JSON.stringify(V.of('yiduobushao')))
check(V.of('yiduobushao2').src === '/v/aoshu/yiduobushao2-4.mp4' && V.of('yiduobushao2').dur === '5:35' &&
  V.of('yiduobushao2').poster === 'https://video.zhihebi.com/aoshu/yiduobushao2-4.jpg', '移多补少（提高篇）视频：' + JSON.stringify(V.of('yiduobushao2')))
check(V.of('shuzimi2').src === '/v/aoshu/shuzimi2-4.mp4' && V.of('shuzimi2').dur === '5:41' &&
  V.of('shuzimi2').poster === 'https://video.zhihebi.com/aoshu/shuzimi2-4.jpg', '数字谜问题（提高篇）视频：' + JSON.stringify(V.of('shuzimi2')))
check(V.of('tuxing').src === '/v/aoshu/tuxing-4.mp4' && V.of('tuxing').dur === '5:12' &&
  V.of('tuxing').poster === 'https://video.zhihebi.com/aoshu/tuxing-4.jpg', '图形找规律视频：' + JSON.stringify(V.of('tuxing')))
check(V.of('dengliang').src === '/v/aoshu/dengliang-4.mp4' && V.of('dengliang').dur === '4:15' &&
  V.of('dengliang').poster === 'https://video.zhihebi.com/aoshu/dengliang-4.jpg', '等量代换视频：' + JSON.stringify(V.of('dengliang')))
check(Object.keys(V.list).every(function (id) { var p = V.of(id).poster, f = V.files[id] || id; return p === '' || p === 'https://video.zhihebi.com/aoshu/' + f + '.jpg' }),
  '封面地址要么为空，要么是 aoshu/<文件名>.jpg（文件名默认是 id，重做过的见 FILE）')
Object.keys(V.posters).forEach(function (id) { check(Object.prototype.hasOwnProperty.call(V.list, id), '登记了封面却没有视频：' + id) })
check(V.of('chongdie').src === '/v/aoshu/chongdie-4.mp4' && V.of('chongdie').dur === '5:33' &&
  V.of('chongdie').poster === 'https://video.zhihebi.com/aoshu/chongdie-4.jpg', '重叠问题视频：' + JSON.stringify(V.of('chongdie')))
check(V.of('meiju').src === '/v/aoshu/meiju-4.mp4' && V.of('meiju').dur === '5:39' &&
  V.of('meiju').poster === 'https://video.zhihebi.com/aoshu/meiju-4.jpg', '枚举法初步视频：' + JSON.stringify(V.of('meiju')))
check(V.of('fendui').src === '/v/aoshu/fendui-4.mp4' && V.of('fendui').dur === '6:05' &&
  V.of('fendui').poster === 'https://video.zhihebi.com/aoshu/fendui-4.jpg', '分堆与枚举视频：' + JSON.stringify(V.of('fendui')))
check(V.of('kongping').src === '/v/aoshu/kongping-4.mp4' && V.of('kongping').dur === '5:45' &&
  V.of('kongping').poster === 'https://video.zhihebi.com/aoshu/kongping-4.jpg', '空瓶换水视频：' + JSON.stringify(V.of('kongping')))
check(V.of('huochai').src === '/v/aoshu/huochai-4.mp4' && V.of('huochai').dur === '5:44' &&
  V.of('huochai').poster === 'https://video.zhihebi.com/aoshu/huochai-4.jpg', '火柴棒游戏视频：' + JSON.stringify(V.of('huochai')))
check(V.of('jiange').src === '/v/aoshu/jiange-4.mp4' && V.of('jiange').dur === '4:58' &&
  V.of('jiange').poster === 'https://video.zhihebi.com/aoshu/jiange-4.jpg', '间隔问题视频：' + JSON.stringify(V.of('jiange')))
check(V.of('paidui').src === '/v/aoshu/paidui-4.mp4' && V.of('paidui').dur === '5:30' &&
  V.of('paidui').poster === 'https://video.zhihebi.com/aoshu/paidui-4.jpg', '排队问题视频：' + JSON.stringify(V.of('paidui')))
check(V.of('xianjing').src === '/v/aoshu/xianjing-4.mp4' && V.of('xianjing').dur === '5:24' &&
  V.of('xianjing').poster === 'https://video.zhihebi.com/aoshu/xianjing-4.jpg', '趣味陷阱题视频：' + JSON.stringify(V.of('xianjing')))
check(V.of('fenzu').src === '/v/aoshu/fenzu-4.mp4' && V.of('fenzu').dur === '5:21' &&
  V.of('fenzu').poster === 'https://video.zhihebi.com/aoshu/fenzu-4.jpg', '合理分组问题视频：' + JSON.stringify(V.of('fenzu')))
check(V.of('hebubian').src === '/v/aoshu/hebubian-4.mp4' && V.of('hebubian').dur === '5:32' &&
  V.of('hebubian').poster === 'https://video.zhihebi.com/aoshu/hebubian-4.jpg', '和不变与差不变视频：' + JSON.stringify(V.of('hebubian')))
// 大纲、视频登记表改了要马上生效：现在由 tools/stamp-assets.js 按内容盖指纹（不再手写 ?v=课数/最后一课）
;(function () {
  var r = require('child_process').spawnSync(process.execPath, [require('path').join(__dirname, 'stamp-assets.js'), '--check'], { encoding: 'utf8' })
  check(r.status === 0, '页面里 js/css 的内容指纹要是最新的（改完运行 node tools/stamp-assets.js）：' + r.stdout)
})()
check(V.of('bichang').src === '/v/aoshu/bichang-3.mp4' && V.of('bichang').dur === '4:32' &&
  V.of('bichang').poster === 'https://video.zhihebi.com/aoshu/bichang-3.jpg', '推理比较：比长短视频：' + JSON.stringify(V.of('bichang')))
check(V.of('bizhong').src === '/v/aoshu/bizhong-3.mp4' && V.of('bizhong').dur === '4:46' &&
  V.of('bizhong').poster === 'https://video.zhihebi.com/aoshu/bizhong-3.jpg', '推理比较：比轻重视频：' + JSON.stringify(V.of('bizhong')))
check(V.of('zhongbiao').src === '/v/aoshu/zhongbiao-3.mp4' && V.of('zhongbiao').dur === '4:48' &&
  V.of('zhongbiao').poster === 'https://video.zhihebi.com/aoshu/zhongbiao-3.jpg', '认识钟表：整时和半时视频：' + JSON.stringify(V.of('zhongbiao')))
check(V.of('zhongbiao2').src === '/v/aoshu/zhongbiao2-3.mp4' && V.of('zhongbiao2').dur === '4:53' &&
  V.of('zhongbiao2').poster === 'https://video.zhihebi.com/aoshu/zhongbiao2-3.jpg', '认识钟表：几时几分视频：' + JSON.stringify(V.of('zhongbiao2')))
check(V.of('duichen').src === '/v/aoshu/duichen-3.mp4' && V.of('duichen').dur === '4:35' &&
  V.of('duichen').poster === 'https://video.zhihebi.com/aoshu/duichen-3.jpg', '轴对称图形视频：' + JSON.stringify(V.of('duichen')))
check(V.of('jingzi').src === '/v/aoshu/jingzi-3.mp4' && V.of('jingzi').dur === '3:47' &&
  V.of('jingzi').poster === 'https://video.zhihebi.com/aoshu/jingzi-3.jpg', '镜子里的对称视频：' + JSON.stringify(V.of('jingzi')))
check(V.of('diefang').src === '/v/aoshu/diefang-3.mp4' && V.of('diefang').dur === '4:50' &&
  V.of('diefang').poster === 'https://video.zhihebi.com/aoshu/diefang-3.jpg', '叠加覆盖：叠放顺序视频：' + JSON.stringify(V.of('diefang')))
check(V.of('fanzhuan').src === '/v/aoshu/fanzhuan-3.mp4' && V.of('fanzhuan').dur === '3:39' &&
  V.of('fanzhuan').poster === 'https://video.zhihebi.com/aoshu/fanzhuan-3.jpg', '叠加覆盖：翻转问题视频：' + JSON.stringify(V.of('fanzhuan')))
check(V.of('woniu').src === '/v/aoshu/woniu-3.mp4' && V.of('woniu').dur === '3:57' &&
  V.of('woniu').poster === 'https://video.zhihebi.com/aoshu/woniu-3.jpg', '蜗牛爬井视频：' + JSON.stringify(V.of('woniu')))
check(V.of('jiangebc').src === '/v/aoshu/jiangebc-3.mp4' && V.of('jiangebc').dur === '3:31' &&
  V.of('jiangebc').poster === 'https://video.zhihebi.com/aoshu/jiangebc-3.jpg', '间隔问题（补充）视频：' + JSON.stringify(V.of('jiangebc')))
check(V.of('renxian').src === '/v/aoshu/renxian-3.mp4' && V.of('renxian').dur === '4:55' &&
  V.of('renxian').poster === 'https://video.zhihebi.com/aoshu/renxian-3.jpg', '线角初步：认识线视频：' + JSON.stringify(V.of('renxian')))
check(V.of('renjiao').src === '/v/aoshu/renjiao-3.mp4' && V.of('renjiao').dur === '4:27' &&
  V.of('renjiao').poster === 'https://video.zhihebi.com/aoshu/renjiao-3.jpg', '线角初步：认识角视频：' + JSON.stringify(V.of('renjiao')))
check(V.of('sanjiao').src === '/v/aoshu/sanjiao-3.mp4' && V.of('sanjiao').dur === '4:54' &&
  V.of('sanjiao').poster === 'https://video.zhihebi.com/aoshu/sanjiao-3.jpg', '平面图形：认识三角形视频：' + JSON.stringify(V.of('sanjiao')))
check(V.of('sibian').src === '/v/aoshu/sibian-3.mp4' && V.of('sibian').dur === '4:33' &&
  V.of('sibian').poster === 'https://video.zhihebi.com/aoshu/sibian-3.jpg', '平面图形：认识四边形视频：' + JSON.stringify(V.of('sibian')))
check(V.of('shudufa').src === '/v/aoshu/shudufa-2.mp4' && V.of('shudufa').dur === '4:49' &&
  V.of('shudufa').poster === 'https://video.zhihebi.com/aoshu/shudufa-2.jpg', '数独视频：' + JSON.stringify(V.of('shudufa')))
check(V.of('qiefang').src === '/v/aoshu/qiefang-2.mp4' && V.of('qiefang').dur === '4:01' &&
  V.of('qiefang').poster === 'https://video.zhihebi.com/aoshu/qiefang-2.jpg', '切方块视频：' + JSON.stringify(V.of('qiefang')))
check(V.of('zhengfang').src === '/v/aoshu/zhengfang-2.mp4' && V.of('zhengfang').dur === '4:10' &&
  V.of('zhengfang').poster === 'https://video.zhihebi.com/aoshu/zhengfang-2.jpg', '立体图形：正方体展开图视频：' + JSON.stringify(V.of('zhengfang')))
check(V.of('liti').src === '/v/aoshu/liti-2.mp4' && V.of('liti').dur === '4:43' &&
  V.of('liti').poster === 'https://video.zhihebi.com/aoshu/liti-2.jpg', '立体图形：柱体、锥体和球体视频：' + JSON.stringify(V.of('liti')))
check(V.of('shutu').src === '/v/aoshu/shutu-2.mp4' && V.of('shutu').dur === '4:13' &&
  V.of('shutu').poster === 'https://video.zhihebi.com/aoshu/shutu-2.jpg', '图形计数：线段、三角形和长方形视频：' + JSON.stringify(V.of('shutu')))
check(V.of('shutu2').src === '/v/aoshu/shutu2-2.mp4' && V.of('shutu2').dur === '3:35' &&
  V.of('shutu2').poster === 'https://video.zhihebi.com/aoshu/shutu2-2.jpg', '图形计数：按大小分类视频：' + JSON.stringify(V.of('shutu2')))
check(V.of('coushi').src === '/v/aoshu/coushi.mp4' && V.of('coushi').dur === '4:59' &&
  V.of('coushi').poster === 'https://video.zhihebi.com/aoshu/coushi.jpg', '凑十、平十和破十视频：' + JSON.stringify(V.of('coushi')))
check(V.of('daxiao').src === '/v/aoshu/daxiao.mp4' && V.of('daxiao').dur === '5:01' &&
  V.of('daxiao').poster === 'https://video.zhihebi.com/aoshu/daxiao.jpg', '数的大小比较视频：' + JSON.stringify(V.of('daxiao')))
check(V.of('dijige').src === '/v/aoshu/dijige.mp4' && V.of('dijige').dur === '4:31' &&
  V.of('dijige').poster === 'https://video.zhihebi.com/aoshu/dijige.jpg', '第几个和摆数视频：' + JSON.stringify(V.of('dijige')))
check(V.of('tianfu').src === '/v/aoshu/tianfu.mp4' && V.of('tianfu').dur === '3:44' &&
  V.of('tianfu').poster === 'https://video.zhihebi.com/aoshu/tianfu.jpg', '巧填算符视频：' + JSON.stringify(V.of('tianfu')))
check(V.of('jiajian').src === '/v/aoshu/jiajian.mp4' && V.of('jiajian').dur === '5:28' &&
  V.of('jiajian').poster === 'https://video.zhihebi.com/aoshu/jiajian.jpg', '加减法应用视频：' + JSON.stringify(V.of('jiajian')))
check(V.of('kongpingbc').src === '/v/aoshu/kongpingbc.mp4' && V.of('kongpingbc').dur === '4:22' &&
  V.of('kongpingbc').poster === 'https://video.zhihebi.com/aoshu/kongpingbc.jpg', '空瓶换水（补充）视频：' + JSON.stringify(V.of('kongpingbc')))
check(V.of('xianjingbc').src === '/v/aoshu/xianjingbc.mp4' && V.of('xianjingbc').dur === '4:48' &&
  V.of('xianjingbc').poster === 'https://video.zhihebi.com/aoshu/xianjingbc.jpg', '趣味陷阱题（补充）视频：' + JSON.stringify(V.of('xianjingbc')))
check(V.of('zhishao').src === '/v/aoshu/zhishao-3.mp4' && V.of('zhishao').dur === '5:23' &&
  V.of('zhishao').poster === 'https://video.zhihebi.com/aoshu/zhishao-3.jpg', '至少和至多视频：' + JSON.stringify(V.of('zhishao')))
check(V.of('hunhe').src === '/v/aoshu/hunhe.mp4' && V.of('hunhe').dur === '3:59' &&
  V.of('hunhe').poster === 'https://video.zhihebi.com/aoshu/hunhe.jpg', '加减混合运算视频：' + JSON.stringify(V.of('hunhe')))
check(V.of('qiaosuan').src === '/v/aoshu/qiaosuan.mp4' && V.of('qiaosuan').dur === '4:09' &&
  V.of('qiaosuan').poster === 'https://video.zhihebi.com/aoshu/qiaosuan.jpg', '巧算加减法视频：' + JSON.stringify(V.of('qiaosuan')))
check(V.of('xuliebc').src === '/v/aoshu/xuliebc.mp4' && V.of('xuliebc').dur === '4:09' &&
  V.of('xuliebc').poster === 'https://video.zhihebi.com/aoshu/xuliebc.jpg', '数列找规律（补充）视频：' + JSON.stringify(V.of('xuliebc')))
check(V.of('tuxingbc').src === '/v/aoshu/tuxingbc.mp4' && V.of('tuxingbc').dur === '3:38' &&
  V.of('tuxingbc').poster === 'https://video.zhihebi.com/aoshu/tuxingbc.jpg', '图形找规律（补充）视频：' + JSON.stringify(V.of('tuxingbc')))
check(V.of('dengliangbc').src === '/v/aoshu/dengliangbc.mp4' && V.of('dengliangbc').dur === '3:32' &&
  V.of('dengliangbc').poster === 'https://video.zhihebi.com/aoshu/dengliangbc.jpg', '等量代换（补充）视频：' + JSON.stringify(V.of('dengliangbc')))
check(V.of('paiduibc').src === '/v/aoshu/paiduibc.mp4' && V.of('paiduibc').dur === '4:37' &&
  V.of('paiduibc').poster === 'https://video.zhihebi.com/aoshu/paiduibc.jpg', '排队问题（补充）视频：' + JSON.stringify(V.of('paiduibc')))
check(V.of('tujian').src === '/v/aoshu/tujian.mp4' && V.of('tujian').dur === '3:12' &&
  V.of('tujian').poster === 'https://video.zhihebi.com/aoshu/tujian.jpg', '图形的加减视频：' + JSON.stringify(V.of('tujian')))
check(V.of('pinfen').src === '/v/aoshu/pinfen.mp4' && V.of('pinfen').dur === '3:35' &&
  V.of('pinfen').poster === 'https://video.zhihebi.com/aoshu/pinfen.jpg', '图形的拼和分视频：' + JSON.stringify(V.of('pinfen')))
check(V.of('qiaosuanjj').src === '/v/aoshu/qiaosuanjj.mp4' && V.of('qiaosuanjj').dur === '7:20' &&
  V.of('qiaosuanjj').poster === 'https://video.zhihebi.com/aoshu/qiaosuanjj.jpg', '巧算加减法（进阶）视频：' + JSON.stringify(V.of('qiaosuanjj')))
check(V.of('guilvjj').src === '/v/aoshu/guilvjj.mp4' && V.of('guilvjj').dur === '7:59' &&
  V.of('guilvjj').poster === 'https://video.zhihebi.com/aoshu/guilvjj.jpg', '找规律（进阶）视频：' + JSON.stringify(V.of('guilvjj')))
check(V.of('dengliangjj').src === '/v/aoshu/dengliangjj.mp4' && V.of('dengliangjj').dur === '7:43' &&
  V.of('dengliangjj').poster === 'https://video.zhihebi.com/aoshu/dengliangjj.jpg', '等量代换（进阶）视频：' + JSON.stringify(V.of('dengliangjj')))
check(V.of('huochaijj').src === '/v/aoshu/huochaijj.mp4' && V.of('huochaijj').dur === '7:52' &&
  V.of('huochaijj').poster === 'https://video.zhihebi.com/aoshu/huochaijj.jpg', '火柴棒游戏（进阶）视频：' + JSON.stringify(V.of('huochaijj')))
check(V.of('shutujj').src === '/v/aoshu/shutujj.mp4' && V.of('shutujj').dur === '6:20' &&
  V.of('shutujj').poster === 'https://video.zhihebi.com/aoshu/shutujj.jpg', '图形计数（进阶）视频：' + JSON.stringify(V.of('shutujj')))
check(V.of('zhengfangjj').src === '/v/aoshu/zhengfangjj.mp4' && V.of('zhengfangjj').dur === '6:30' &&
  V.of('zhengfangjj').poster === 'https://video.zhihebi.com/aoshu/zhengfangjj.jpg', '正方体展开图（进阶）视频：' + JSON.stringify(V.of('zhengfangjj')))
check(V.of('shudujj').src === '/v/aoshu/shudujj.mp4' && V.of('shudujj').dur === '6:33' &&
  V.of('shudujj').poster === 'https://video.zhihebi.com/aoshu/shudujj.jpg', '数独（进阶）视频：' + JSON.stringify(V.of('shudujj')))
check(V.of('pinfenjj').src === '/v/aoshu/pinfenjj.mp4' && V.of('pinfenjj').dur === '7:15' &&
  V.of('pinfenjj').poster === 'https://video.zhihebi.com/aoshu/pinfenjj.jpg', '图形的拼和分（进阶）视频：' + JSON.stringify(V.of('pinfenjj')))
check(V.of('meijujj').src === '/v/aoshu/meijujj.mp4' && V.of('meijujj').dur === '7:44' &&
  V.of('meijujj').poster === 'https://video.zhihebi.com/aoshu/meijujj.jpg', '枚举（进阶）视频：' + JSON.stringify(V.of('meijujj')))
check(V.of('shijian').src === '/v/aoshu/shijian.mp4' && V.of('shijian').dur === '4:25' &&
  V.of('shijian').poster === 'https://video.zhihebi.com/aoshu/shijian.jpg', '时间的计算：再过多久视频：' + JSON.stringify(V.of('shijian')))
check(V.of('jingguo').src === '/v/aoshu/jingguo.mp4' && V.of('jingguo').dur === '4:52' &&
  V.of('jingguo').poster === 'https://video.zhihebi.com/aoshu/jingguo.jpg', '时间的计算：经过多长时间视频：' + JSON.stringify(V.of('jingguo')))
check(V.of('shushi').src === '/v/aoshu/shushi.mp4' && V.of('shushi').dur === '6:28' &&
  V.of('shushi').poster === 'https://video.zhihebi.com/aoshu/shushi.jpg', '竖式加减和改错视频：' + JSON.stringify(V.of('shushi')))
check(V.of('tianshu').src === '/v/aoshu/tianshu.mp4' && V.of('tianshu').dur === '7:26' &&
  V.of('tianshu').poster === 'https://video.zhihebi.com/aoshu/tianshu.jpg', '括号里填几视频：' + JSON.stringify(V.of('tianshu')))
check(V.of('tianfudt').src === '/v/aoshu/tianfudt.mp4' && V.of('tianfudt').dur === '5:43' &&
  V.of('tianfudt').poster === 'https://video.zhihebi.com/aoshu/tianfudt.jpg', '巧填算符：倒推和抵消视频：' + JSON.stringify(V.of('tianfudt')))
check(V.of('qiaoyi').src === '/v/aoshu/qiaoyi.mp4' && V.of('qiaoyi').dur === '5:19' &&
  V.of('qiaoyi').poster === 'https://video.zhihebi.com/aoshu/qiaoyi.jpg', '巧移物体视频：' + JSON.stringify(V.of('qiaoyi')))
check(V.of('tuwen').src === '/v/aoshu/tuwen.mp4' && V.of('tuwen').dur === '5:28' &&
  V.of('tuwen').poster === 'https://video.zhihebi.com/aoshu/tuwen.jpg', '图文代换视频：' + JSON.stringify(V.of('tuwen')))
check(V.of('tuwenjj').src === '/v/aoshu/tuwenjj-3.mp4' && V.of('tuwenjj').dur === '7:48' &&
  V.of('tuwenjj').poster === 'https://video.zhihebi.com/aoshu/tuwenjj-3.jpg', '图文代换（进阶）视频：' + JSON.stringify(V.of('tuwenjj')))
check(V.of('daotui').src === '/v/aoshu/daotui.mp4' && V.of('daotui').dur === '6:09' &&
  V.of('daotui').poster === 'https://video.zhihebi.com/aoshu/daotui.jpg', '倒推法视频：' + JSON.stringify(V.of('daotui')))
check(V.of('bianhua').src === '/v/aoshu/bianhua.mp4' && V.of('bianhua').dur === '6:27' &&
  V.of('bianhua').poster === 'https://video.zhihebi.com/aoshu/bianhua.jpg', '比多少的变化视频：' + JSON.stringify(V.of('bianhua')))
check(V.of('jioushu').src === '/v/aoshu/jioushu.mp4' && V.of('jioushu').dur === '6:29' &&
  V.of('jioushu').poster === 'https://video.zhihebi.com/aoshu/jioushu.jpg', '奇数和偶数视频：' + JSON.stringify(V.of('jioushu')))
check(V.of('kaiguan').src === '/v/aoshu/kaiguan.mp4' && V.of('kaiguan').dur === '5:44' &&
  V.of('kaiguan').poster === 'https://video.zhihebi.com/aoshu/kaiguan.jpg', '奇偶应用：开关和往返视频：' + JSON.stringify(V.of('kaiguan')))
check(V.of('shushimi').src === '/v/aoshu/shushimi.mp4' && V.of('shushimi').dur === '6:16' &&
  V.of('shushimi').poster === 'https://video.zhihebi.com/aoshu/shushimi.jpg', '竖式数字谜视频：' + JSON.stringify(V.of('shushimi')))
check(V.of('hanzimi').src === '/v/aoshu/hanzimi.mp4' && V.of('hanzimi').dur === '6:45' &&
  V.of('hanzimi').poster === 'https://video.zhihebi.com/aoshu/hanzimi.jpg', '汉字数字谜视频：' + JSON.stringify(V.of('hanzimi')))
check(V.of('dianzhen').src === '/v/aoshu/dianzhen.mp4' && V.of('dianzhen').dur === '5:53' &&
  V.of('dianzhen').poster === 'https://video.zhihebi.com/aoshu/dianzhen.jpg', '巧数点阵视频：' + JSON.stringify(V.of('dianzhen')))
check(V.of('bijiao').src === '/v/aoshu/bijiao.mp4' && V.of('bijiao').dur === '6:17' &&
  V.of('bijiao').poster === 'https://video.zhihebi.com/aoshu/bijiao.jpg', '比较推理视频：' + JSON.stringify(V.of('bijiao')))
check(V.of('tiaojian').src === '/v/aoshu/tiaojian.mp4' && V.of('tiaojian').dur === '6:27' &&
  V.of('tiaojian').poster === 'https://video.zhihebi.com/aoshu/tiaojian.jpg', '条件推理视频：' + JSON.stringify(V.of('tiaojian')))
check(V.of('tuilijj').src === '/v/aoshu/tuilijj.mp4' && V.of('tuilijj').dur === '7:31' &&
  V.of('tuilijj').poster === 'https://video.zhihebi.com/aoshu/tuilijj.jpg', '逻辑推理（进阶）视频：' + JSON.stringify(V.of('tuilijj')))
check(V.of('jianpin').src === '/v/aoshu/jianpin.mp4' && V.of('jianpin').dur === '6:00' &&
  V.of('jianpin').poster === 'https://video.zhihebi.com/aoshu/jianpin.jpg', '剪拼和七巧板视频：' + JSON.stringify(V.of('jianpin')))
check(V.of('litishu').src === '/v/aoshu/litishu.mp4' && V.of('litishu').dur === '5:19' &&
  V.of('litishu').poster === 'https://video.zhihebi.com/aoshu/litishu.jpg', '立体图形计数视频：' + JSON.stringify(V.of('litishu')))
check(V.of('litishujj').src === '/v/aoshu/litishujj.mp4' && V.of('litishujj').dur === '5:18' &&
  V.of('litishujj').poster === 'https://video.zhihebi.com/aoshu/litishujj.jpg', '立体图形计数（进阶）视频：' + JSON.stringify(V.of('litishujj')))
check(V.of('shuzhenfs').src === '/v/aoshu/shuzhenfs.mp4' && V.of('shuzhenfs').dur === '6:08' &&
  V.of('shuzhenfs').poster === 'https://video.zhihebi.com/aoshu/shuzhenfs.jpg', '数阵图：辐射型视频：' + JSON.stringify(V.of('shuzhenfs')))
check(V.of('shuzhenfb').src === '/v/aoshu/shuzhenfb.mp4' && V.of('shuzhenfb').dur === '5:10' &&
  V.of('shuzhenfb').poster === 'https://video.zhihebi.com/aoshu/shuzhenfb.jpg', '数阵图：封闭型视频：' + JSON.stringify(V.of('shuzhenfb')))
check(V.of('chaifen').src === '/v/aoshu/chaifen.mp4' && V.of('chaifen').dur === '6:17' &&
  V.of('chaifen').poster === 'https://video.zhihebi.com/aoshu/chaifen.jpg', '数的拆分视频：' + JSON.stringify(V.of('chaifen')))
check(V.of('kenengxing').src === '/v/aoshu/kenengxing.mp4' && V.of('kenengxing').dur === '6:06' &&
  V.of('kenengxing').poster === 'https://video.zhihebi.com/aoshu/kenengxing.jpg', '可能性视频：' + JSON.stringify(V.of('kenengxing')))
check(V.of('fuqian').src === '/v/aoshu/fuqian.mp4' && V.of('fuqian').dur === '5:17' &&
  V.of('fuqian').poster === 'https://video.zhihebi.com/aoshu/fuqian.jpg', '付钱的方法：怎样最简便视频：' + JSON.stringify(V.of('fuqian')))
check(V.of('fuqian2').src === '/v/aoshu/fuqian2.mp4' && V.of('fuqian2').dur === '5:47' &&
  V.of('fuqian2').poster === 'https://video.zhihebi.com/aoshu/fuqian2.jpg', '付钱的方法：有几种付法视频：' + JSON.stringify(V.of('fuqian2')))
check(V.of('zhishu').src === '/v/aoshu/zhishu.mp4' && V.of('zhishu').dur === '5:49' &&
  V.of('zhishu').poster === 'https://video.zhihebi.com/aoshu/zhishu.jpg', '间隔问题：敲钟和植树视频：' + JSON.stringify(V.of('zhishu')))
check(V.of('shuzimi').src === '/v/aoshu/shuzimi-4.mp4' && V.of('shuzimi').dur === '5:25' &&
  V.of('shuzimi').poster === 'https://video.zhihebi.com/aoshu/shuzimi-4.jpg', '数字谜问题（基础篇）视频：' + JSON.stringify(V.of('shuzimi')))
check(V.of('chengfa').src === '/v/aoshu/chengfa.mp4' && V.of('chengfa').dur === '6:13' &&
  V.of('chengfa').poster === 'https://video.zhihebi.com/aoshu/chengfa.jpg', '乘法的意义视频：' + JSON.stringify(V.of('chengfa')))
check(V.of('chufa').src === '/v/aoshu/chufa.mp4' && V.of('chufa').dur === '6:20' &&
  V.of('chufa').poster === 'https://video.zhihebi.com/aoshu/chufa.jpg', '除法的意义视频：' + JSON.stringify(V.of('chufa')))
check(V.of('size').src === '/v/aoshu/size.mp4' && V.of('size').dur === '6:15' &&
  V.of('size').poster === 'https://video.zhihebi.com/aoshu/size.jpg', '四则混合运算视频：' + JSON.stringify(V.of('size')))
check(V.of('chengfajs').src === '/v/aoshu/chengfajs-2.mp4' && V.of('chengfajs').dur === '6:07' &&
  V.of('chengfajs').poster === 'https://video.zhihebi.com/aoshu/chengfajs-2.jpg', '乘法计数视频：' + JSON.stringify(V.of('chengfajs')))
check(V.of('huajia').src === '/v/aoshu/huajia-2.mp4' && V.of('huajia').dur === '5:41' &&
  V.of('huajia').poster === 'https://video.zhihebi.com/aoshu/huajia-2.jpg', '化加为乘：找基准数视频：' + JSON.stringify(V.of('huajia')))
check(V.of('kuohao').src === '/v/aoshu/kuohao.mp4' && V.of('kuohao').dur === '5:42' &&
  V.of('kuohao').poster === 'https://video.zhihebi.com/aoshu/kuohao.jpg', '添括号和去括号视频：' + JSON.stringify(V.of('kuohao')))
check(V.of('tianfucc').src === '/v/aoshu/tianfucc-2.mp4' && V.of('tianfucc').dur === '6:32' &&
  V.of('tianfucc').poster === 'https://video.zhihebi.com/aoshu/tianfucc-2.jpg', '巧填算符：加减乘除视频：' + JSON.stringify(V.of('tianfucc')))
check(V.of('tianfujj').src === '/v/aoshu/tianfujj.mp4' && V.of('tianfujj').dur === '7:28' &&
  V.of('tianfujj').poster === 'https://video.zhihebi.com/aoshu/tianfujj.jpg', '巧填算符（进阶）视频：' + JSON.stringify(V.of('tianfujj')))
check(V.of('chengchuyy').src === '/v/aoshu/chengchuyy.mp4' && V.of('chengchuyy').dur === '6:46' &&
  V.of('chengchuyy').poster === 'https://video.zhihebi.com/aoshu/chengchuyy.jpg', '乘除应用题视频：' + JSON.stringify(V.of('chengchuyy')))
check(V.of('huanyuan').src === '/v/aoshu/huanyuan.mp4' && V.of('huanyuan').dur === '5:54' &&
  V.of('huanyuan').poster === 'https://video.zhihebi.com/aoshu/huanyuan.jpg', '倒推法：乘除和一半少几视频：' + JSON.stringify(V.of('huanyuan')))
check(V.of('huanyuanjj').src === '/v/aoshu/huanyuanjj-2.mp4' && V.of('huanyuanjj').dur === '7:30' &&
  V.of('huanyuanjj').poster === 'https://video.zhihebi.com/aoshu/huanyuanjj-2.jpg', '倒推法（进阶）视频：' + JSON.stringify(V.of('huanyuanjj')))
check(V.of('cuozhong').src === '/v/aoshu/cuozhong.mp4' && V.of('cuozhong').dur === '6:30' &&
  V.of('cuozhong').poster === 'https://video.zhihebi.com/aoshu/cuozhong.jpg', '错中求解视频：' + JSON.stringify(V.of('cuozhong')))
check(V.of('jiyang').src === '/v/aoshu/jiyang.mp4' && V.of('jiyang').dur === '6:05' &&
  V.of('jiyang').poster === 'https://video.zhihebi.com/aoshu/jiyang.jpg', '图形找规律：几样一起变视频：' + JSON.stringify(V.of('jiyang')))
check(V.of('fanbei').src === '/v/aoshu/fanbei.mp4' && V.of('fanbei').dur === '6:50' &&
  V.of('fanbei').poster === 'https://video.zhihebi.com/aoshu/fanbei.jpg', '数列找规律：翻倍和兔子数列视频：' + JSON.stringify(V.of('fanbei')))
check(V.of('dengshi').src === '/v/aoshu/dengshi.mp4' && V.of('dengshi').dur === '6:42' &&
  V.of('dengshi').poster === 'https://video.zhihebi.com/aoshu/dengshi.jpg', '等式加减视频：' + JSON.stringify(V.of('dengshi')))
check(V.of('shutucf').src === '/v/aoshu/shutucf.mp4' && V.of('shutucf').dur === '6:37' &&
  V.of('shutucf').poster === 'https://video.zhihebi.com/aoshu/shutucf.jpg', '图形计数：用乘法数视频：' + JSON.stringify(V.of('shutucf')))
check(V.of('yibihua').src === '/v/aoshu/yibihua.mp4' && V.of('yibihua').dur === '4:53' &&
  V.of('yibihua').poster === 'https://video.zhihebi.com/aoshu/yibihua.jpg', '一笔画视频：' + JSON.stringify(V.of('yibihua')))
check(V.of('yibihua2').src === '/v/aoshu/yibihua2.mp4' && V.of('yibihua2').dur === '5:40' &&
  V.of('yibihua2').poster === 'https://video.zhihebi.com/aoshu/yibihua2.jpg', '一笔画：添线和过桥视频：' + JSON.stringify(V.of('yibihua2')))
check(V.of('yibihuajj').src === '/v/aoshu/yibihuajj-2.mp4' && V.of('yibihuajj').dur === '6:00' &&
  V.of('yibihuajj').poster === 'https://video.zhihebi.com/aoshu/yibihuajj-2.jpg', '一笔画（进阶）视频：' + JSON.stringify(V.of('yibihuajj')))
check(V.of('huochaigy').src === '/v/aoshu/huochaigy-2.mp4' && V.of('huochaigy').dur === '6:09' &&
  V.of('huochaigy').poster === 'https://video.zhihebi.com/aoshu/huochaigy-2.jpg', '火柴棒：共用一条边视频：' + JSON.stringify(V.of('huochaigy')))
check(V.of('jianpinzf').src === '/v/aoshu/jianpinzf.mp4' && V.of('jianpinzf').dur === '5:27' &&
  V.of('jianpinzf').poster === 'https://video.zhihebi.com/aoshu/jianpinzf.jpg', '剪拼成正方形视频：' + JSON.stringify(V.of('jianpinzf')))
check(V.of('zhezhijj').src === '/v/aoshu/zhezhijj.mp4' && V.of('zhezhijj').dur === '6:26' &&
  V.of('zhezhijj').poster === 'https://video.zhihebi.com/aoshu/zhezhijj.jpg', '折纸和剪纸（进阶）视频：' + JSON.stringify(V.of('zhezhijj')))
check(V.of('shuwei').src === '/v/aoshu/shuwei.mp4' && V.of('shuwei').dur === '6:27' &&
  V.of('shuwei').poster === 'https://video.zhihebi.com/aoshu/shuwei.jpg', '数位里的枚举视频：' + JSON.stringify(V.of('shuwei')))
check(V.of('zucheng').src === '/v/aoshu/zucheng-2.mp4' && V.of('zucheng').dur === '6:25' &&
  V.of('zucheng').poster === 'https://video.zhihebi.com/aoshu/zucheng-2.jpg', '能组成几种视频：' + JSON.stringify(V.of('zucheng')))
check(V.of('zoufa').src === '/v/aoshu/zoufa.mp4' && V.of('zoufa').dur === '6:30' &&
  V.of('zoufa').poster === 'https://video.zhihebi.com/aoshu/zoufa.jpg', '走法：上楼梯和走格子视频：' + JSON.stringify(V.of('zoufa')))
check(V.of('zhishu2').src === '/v/aoshu/zhishu2.mp4' && V.of('zhishu2').dur === '6:23' &&
  V.of('zhishu2').poster === 'https://video.zhihebi.com/aoshu/zhishu2.jpg', '植树问题：四种种法视频：' + JSON.stringify(V.of('zhishu2')))
check(V.of('zhishujj').src === '/v/aoshu/zhishujj.mp4' && V.of('zhishujj').dur === '7:33' &&
  V.of('zhishujj').poster === 'https://video.zhihebi.com/aoshu/zhishujj.jpg', '植树问题（进阶）视频：' + JSON.stringify(V.of('zhishujj')))
check(V.of('fangzhen').src === '/v/aoshu/fangzhen.mp4' && V.of('fangzhen').dur === '6:44' &&
  V.of('fangzhen').poster === 'https://video.zhihebi.com/aoshu/fangzhen.jpg', '方阵问题视频：' + JSON.stringify(V.of('fangzhen')))
check(V.of('tongchou').src === '/v/aoshu/tongchou.mp4' && V.of('tongchou').dur === '6:09' &&
  V.of('tongchou').poster === 'https://video.zhihebi.com/aoshu/tongchou.jpg', '合理安排：沏茶和烙饼视频：' + JSON.stringify(V.of('tongchou')))
check(V.of('tongchou2').src === '/v/aoshu/tongchou2.mp4' && V.of('tongchou2').dur === '6:50' &&
  V.of('tongchou2').poster === 'https://video.zhihebi.com/aoshu/tongchou2.jpg', '合理安排：排队和过河视频：' + JSON.stringify(V.of('tongchou2')))
check(V.of('yushu1').src === '/v/aoshu/yushu1-2.mp4' && V.of('yushu1').dur === '7:08' &&
  V.of('yushu1').poster === 'https://video.zhihebi.com/aoshu/yushu1-2.jpg', '有余数的除法视频：' + JSON.stringify(V.of('yushu1')))
check(V.of('yushu2').src === '/v/aoshu/yushu2.mp4' && V.of('yushu2').dur === '7:19' &&
  V.of('yushu2').poster === 'https://video.zhihebi.com/aoshu/yushu2.jpg', '余数的应用：进一和去尾视频：' + JSON.stringify(V.of('yushu2')))
check(V.of('chengchujj').src === '/v/aoshu/chengchujj.mp4' && V.of('chengchujj').dur === '7:19' &&
  V.of('chengchujj').poster === 'https://video.zhihebi.com/aoshu/chengchujj.jpg', '乘除巧算（进阶）视频：' + JSON.stringify(V.of('chengchujj')))
check(V.of('jioushujj').src === '/v/aoshu/jioushujj.mp4' && V.of('jioushujj').dur === '7:26' &&
  V.of('jioushujj').poster === 'https://video.zhihebi.com/aoshu/jioushujj.jpg', '奇数和偶数（进阶）视频：' + JSON.stringify(V.of('jioushujj')))
check(V.of('chabei').src === '/v/aoshu/chabei-2.mp4' && V.of('chabei').dur === '7:02' &&
  V.of('chabei').poster === 'https://video.zhihebi.com/aoshu/chabei-2.jpg', '差倍问题视频：' + JSON.stringify(V.of('chabei')))
check(V.of('nianling').src === '/v/aoshu/nianling.mp4' && V.of('nianling').dur === '7:08' &&
  V.of('nianling').poster === 'https://video.zhihebi.com/aoshu/nianling.jpg', '年龄问题视频：' + JSON.stringify(V.of('nianling')))
check(V.of('yingkui').src === '/v/aoshu/yingkui.mp4' && V.of('yingkui').dur === '6:59' &&
  V.of('yingkui').poster === 'https://video.zhihebi.com/aoshu/yingkui.jpg', '画线段图：盈亏和连筐重视频：' + JSON.stringify(V.of('yingkui')))
check(V.of('chengchujj2').src === '/v/aoshu/chengchujj2-2.mp4' && V.of('chengchujj2').dur === '8:25' &&
  V.of('chengchujj2').poster === 'https://video.zhihebi.com/aoshu/chengchujj2-2.jpg', '乘除巧算二（进阶）视频：' + JSON.stringify(V.of('chengchujj2')))
check(V.of('hecha').src === '/v/aoshu/hecha.mp4' && V.of('hecha').dur === '7:09' &&
  V.of('hecha').poster === 'https://video.zhihebi.com/aoshu/hecha.jpg', '和差问题视频：' + JSON.stringify(V.of('hecha')))
check(V.of('beishu').src === '/v/aoshu/beishu.mp4' && V.of('beishu').dur === '6:58' &&
  V.of('beishu').poster === 'https://video.zhihebi.com/aoshu/beishu.jpg', '认识倍：几倍多几视频：' + JSON.stringify(V.of('beishu')))
check(V.of('hebei').src === '/v/aoshu/hebei.mp4' && V.of('hebei').dur === '7:16' &&
  V.of('hebei').poster === 'https://video.zhihebi.com/aoshu/hebei.jpg', '和倍问题视频：' + JSON.stringify(V.of('hebei')))
check(V.of('jitu').src === '/v/aoshu/jitu.mp4' && V.of('jitu').dur === '6:02' &&
  V.of('jitu').poster === 'https://video.zhihebi.com/aoshu/jitu.jpg', '鸡兔同笼：列表和画图视频：' + JSON.stringify(V.of('jitu')))
check(V.of('jitu2').src === '/v/aoshu/jitu2.mp4' && V.of('jitu2').dur === '7:07' &&
  V.of('jitu2').poster === 'https://video.zhihebi.com/aoshu/jitu2.jpg', '鸡兔同笼：假设法视频：' + JSON.stringify(V.of('jitu2')))
check(V.of('zhouqi').src === '/v/aoshu/zhouqi.mp4' && V.of('zhouqi').dur === '6:57' &&
  V.of('zhouqi').poster === 'https://video.zhihebi.com/aoshu/zhouqi.jpg', '周期问题：第几个是什么视频：' + JSON.stringify(V.of('zhouqi')))
check(V.of('zhouqi2').src === '/v/aoshu/zhouqi2.mp4' && V.of('zhouqi2').dur === '7:26' &&
  V.of('zhouqi2').poster === 'https://video.zhihebi.com/aoshu/zhouqi2.jpg', '周期问题：求和与日历视频：' + JSON.stringify(V.of('zhouqi2')))
check(V.of('zhouqijj').src === '/v/aoshu/zhouqijj.mp4' && V.of('zhouqijj').dur === '7:58' &&
  V.of('zhouqijj').poster === 'https://video.zhihebi.com/aoshu/zhouqijj.jpg', '周期问题（进阶）视频：' + JSON.stringify(V.of('zhouqijj')))
check(V.of('shuchuan').src === '/v/aoshu/shuchuan.mp4' && V.of('shuchuan').dur === '7:26' &&
  V.of('shuchuan').poster === 'https://video.zhihebi.com/aoshu/shuchuan.jpg', '自然数串：有几个数、剩几号视频：' + JSON.stringify(V.of('shuchuan')))
check(V.of('zhenhua').src === '/v/aoshu/zhenhua.mp4' && V.of('zhenhua').dur === '7:15' &&
  V.of('zhenhua').poster === 'https://video.zhihebi.com/aoshu/zhenhua.jpg', '真话和假话：找相反的两句视频：' + JSON.stringify(V.of('zhenhua')))
check(V.of('cipin').src === '/v/aoshu/cipin.mp4' && V.of('cipin').dur === '6:39' &&
  V.of('cipin').poster === 'https://video.zhihebi.com/aoshu/cipin.jpg', '找次品视频：' + JSON.stringify(V.of('cipin')))
check(V.of('cipinjj').src === '/v/aoshu/cipinjj.mp4' && V.of('cipinjj').dur === '7:02' &&
  V.of('cipinjj').poster === 'https://video.zhihebi.com/aoshu/cipinjj.jpg', '找次品（进阶）视频：' + JSON.stringify(V.of('cipinjj')))
check(V.of('zhouchang').src === '/v/aoshu/zhouchang.mp4' && V.of('zhouchang').dur === '6:37' &&
  V.of('zhouchang').poster === 'https://video.zhihebi.com/aoshu/zhouchang.jpg', '周长：一圈有多长视频：' + JSON.stringify(V.of('zhouchang')))
check(V.of('zhouchang2').src === '/v/aoshu/zhouchang2.mp4' && V.of('zhouchang2').dur === '7:01' &&
  V.of('zhouchang2').poster === 'https://video.zhihebi.com/aoshu/zhouchang2.jpg', '巧求周长视频：' + JSON.stringify(V.of('zhouchang2')))
check(V.of('zhouchangjj').src === '/v/aoshu/zhouchangjj.mp4' && V.of('zhouchangjj').dur === '7:29' &&
  V.of('zhouchangjj').poster === 'https://video.zhihebi.com/aoshu/zhouchangjj.jpg', '巧求周长（进阶）视频：' + JSON.stringify(V.of('zhouchangjj')))
check(V.of('tuse').src === '/v/aoshu/tuse.mp4' && V.of('tuse').dur === '7:33' &&
  V.of('tuse').poster === 'https://video.zhihebi.com/aoshu/tuse.jpg', '涂色的正方体视频：' + JSON.stringify(V.of('tuse')))
check(V.of('shuzhenjj').src === '/v/aoshu/shuzhenjj.mp4' && V.of('shuzhenjj').dur === '7:53' &&
  V.of('shuzhenjj').poster === 'https://video.zhihebi.com/aoshu/shuzhenjj.jpg', '数阵图（进阶）视频：' + JSON.stringify(V.of('shuzhenjj')))
check(V.of('chongdie2').src === '/v/aoshu/chongdie2.mp4' && V.of('chongdie2').dur === '7:44' &&
  V.of('chongdie2').poster === 'https://video.zhihebi.com/aoshu/chongdie2.jpg', '重叠问题：都没有的和只有一样的视频：' + JSON.stringify(V.of('chongdie2')))
check(V.of('bisai').src === '/v/aoshu/bisai.mp4' && V.of('bisai').dur === '7:39' &&
  V.of('bisai').poster === 'https://video.zhihebi.com/aoshu/bisai.jpg', '比赛和握手视频：' + JSON.stringify(V.of('bisai')))
check(V.of('daoshui').src === '/v/aoshu/daoshui.mp4' && V.of('daoshui').dur === '7:12' &&
  V.of('daoshui').poster === 'https://video.zhihebi.com/aoshu/daoshui.jpg', '倒水问题视频：' + JSON.stringify(V.of('daoshui')))
check(V.of('bisheng').src === '/v/aoshu/bisheng.mp4' && V.of('bisheng').dur === '7:10' &&
  V.of('bisheng').poster === 'https://video.zhihebi.com/aoshu/bisheng.jpg', '必胜策略视频：' + JSON.stringify(V.of('bisheng')))
check(V.of('bishengjj').src === '/v/aoshu/bishengjj.mp4' && V.of('bishengjj').dur === '7:47' &&
  V.of('bishengjj').poster === 'https://video.zhihebi.com/aoshu/bishengjj.jpg', '必胜策略（进阶）视频：' + JSON.stringify(V.of('bishengjj')))
/* 重做过的视频换文件名（FILE）：只能登记有视频的课，新名字是 <id>-<数字>，地址和封面都跟着换 */
Object.keys(V.files).forEach(function (id) {
  var f = V.files[id]
  check(Object.prototype.hasOwnProperty.call(V.list, id) && new RegExp('^' + id + '-\\d+$').test(f), '重做视频文件名不对：' + id + ' → ' + f)
  check(V.of(id).src === '/v/aoshu/' + f + '.mp4' && (!V.of(id).poster || V.of(id).poster === 'https://video.zhihebi.com/aoshu/' + f + '.jpg'), '重做视频地址没跟着换：' + id)
})
/* 章节（CHAPTERS，键是文件名）：从 0 开始、往后递增、不超过时长；只能登记在用的文件名 */
Object.keys(V.chapters).forEach(function (f) {
  var id = Object.keys(V.list).filter(function (k) { return (V.files[k] || k) === f })[0]
  var ch = V.chapters[f]
  check(!!id, '章节登记在没在用的文件名上：' + f)
  if (!id) return
  var p = V.list[id].split(':'), total = p[0] * 60 + Number(p[1])
  check(ch.length >= 2 && ch[0][0] === 0 && ch.every(function (c, i) { return typeof c[1] === 'string' && c[1] && c[0] < total && (!i || c[0] > ch[i - 1][0]) }), '章节不对：' + f)
  check(V.of(id).chapters === ch, '章节没跟着文件名走：' + id)
})
check(V.of('wenzimi') === null, '没视频的课（L2 加减法文字谜）应返回 null')
check(V.of('__proto__') === null && V.of('toString') === null, '原型链上的名字不能当成有视频')
Object.keys(V.list).forEach(function (id) {
  var inOutline = globalThis.SumSum.aoshu.OUTLINE.some(function (o) { return o.id === id })
  check(inOutline, '视频登记了大纲里没有的知识点：' + id)
})

/* ---------- 三个游戏（2026-11 补卡片）：摘要来自上次的设置，关卡名与板块页下拉框一致 ---------- */
;(function () {
  var fs = require('fs')
  var g = empty.games
  check(g && g.length === 5 && g.map(function (x) { return x.key }).join() === 'huochai,migong,zuoyou,mima,zhizhi', '游戏卡顺序：' + JSON.stringify(g && g.map(function (x) { return x.key })))
  check(g[0].title === '入门 · 拿走一根' && g[0].meta === '5 题 · 10 以内 · 2 份' && g[0].printHref === 'huochai.html#print', '火柴默认：' + JSON.stringify(g[0]))
  check(g[3].title === '入门 · 单色点' && g[3].meta === '4 题 · 2 份' && g[3].printHref === 'mima.html#print', '密码默认：' + JSON.stringify(g[3]))
  check(g[1].title === '入门 · 小小迷宫' && g[1].meta === '4 张 · 8×8 · 2 份', '迷宫默认：' + JSON.stringify(g[1]))
  check(g[2].title === '入门 · 我的左右' && g[2].meta === '1 页 · 看背影 · 1 份' && g[2].printHref === 'zuoyou.html#print', '左右默认（按页、默认 1 份）：' + JSON.stringify(g[2]))
  var lr = T.build(fakeStorage({ 'sumsum:zuoyou:v1': JSON.stringify({ level: 'L4', count: 9, copies: 2 }) }), NOW).games[2]
  check(lr.title === '挑战 · 面对面' && lr.meta === '3 页 · 看正面 · 2 份' && lr.minutes === 15, '左右读设置并钳位：' + JSON.stringify(lr))
  var r = T.build(fakeStorage({
    'sumsum:huochai:v1': JSON.stringify({ level: 'L4', count: 99, copies: 1 }),
    'sumsum:mima:v1': JSON.stringify({ level: 'L3', count: 6, copies: 1 }),
    'sumsum:zhizhi:v1': '{坏了',
    'sumsum:migong:v1': JSON.stringify({ level: 'L9', count: 99, copies: 'x' })
  }), NOW).games
  var r5 = T.build(fakeStorage({ 'sumsum:huochai:v1': JSON.stringify({ level: 'L5' }) }), NOW).games[0]
  check(r5.title === '进阶 · 三个数' && /10 以内/.test(r5.meta), '火柴第五档「三个数」：' + JSON.stringify(r5))
  check(r[0].title === '挑战 · 两位数' && r[0].meta === '10 题 · 20 以内 · 1 份', '火柴读设置并钳位：' + JSON.stringify(r[0]))
  check(r[3].title === '中等 · 读题破译' && r[3].meta === '6 题 · 1 份', '密码读设置：' + JSON.stringify(r[3]))
  check(r[4].key === 'zhizhi' && r[4].title === '入门 · 迷你涂画', '数织设置坏了用默认（12-23 起清单里可选）：' + JSON.stringify(r[4]))
  check(r[1].title === '入门 · 小小迷宫' && /^8 张/.test(r[1].meta) && /2 份/.test(r[1].meta), '迷宫越界钳位：' + JSON.stringify(r[1]))
  /* 关卡名写死在 today-core 里，必须和板块页下拉框对得上 */
  ;['huochai', 'mima', 'zhizhi', 'migong', 'zuoyou'].forEach(function (m, i) {
    var html = fs.readFileSync(require('path').join(__dirname, '..', m + '.html'), 'utf8')
    T.GAME_LEVELS[m].forEach(function (lv, j) {
      var re = new RegExp('<option value="L' + (j + 1) + '"[^>]*>' + ['入门', '简单', '中等', '挑战', '进阶'][j] + ' · ' + lv.name)
      check(re.test(html), m + ' L' + (j + 1) + ' 关卡名与下拉框对不上：' + lv.name)
    })
  })
})()

// 预计用时（「一页纸，五分钟」）：默认设置每张都是 5 分钟；改了题量分钟数跟着变；按 5 取整、最少 5
;(function () {
  var d = T.build(fakeStorage({}), NOW)
  var all = [d.aoshu, d.shizi, d.kousuan, d.shudu, d.pinyin].concat(d.games)
  check(d.pinyin.minutes === 10 && all.filter(function (c) { return c !== d.pinyin }).every(function (c) { return c.minutes === 5 }), '默认设置每张纸约 5 分钟、拼音 10 分钟：' + all.map(function (c) { return c.minutes }).join(','))
  var big = T.build(fakeStorage({
    'sumsum:settings:v1': JSON.stringify({ count: 100 }),
    'sumsum:shudu:v1': JSON.stringify({ shape: 's9', count: 2 }),
    'sumsum:zhizhi:v1': JSON.stringify({ level: 'L4', count: 8 }),
    'sumsum:aoshu:v1': JSON.stringify({ count: 12 })
  }), NOW)
  check(big.kousuan.minutes === 25, '口算 100 题约 25 分钟：' + big.kousuan.minutes)
  check(big.shudu.minutes === 30, '九宫数独 2 盘约 30 分钟：' + big.shudu.minutes)
  check(T.build(fakeStorage({ 'sumsum:zuoyou:v1': JSON.stringify({ level: 'L4', count: 3 }) }), NOW).games[2].minutes === 15, '左右 3 页约 15 分钟')
  check(big.aoshu.minutes === 10, '奥数 12 题约 10 分钟：' + big.aoshu.minutes)
  check(T.minutes(0) === 5 && T.minutes(7.4) === 5 && T.minutes(7.6) === 10, '按 5 分钟取整、最少 5')
})()

/* ---------- 扫码登记带来的提示 ---------- */
;(function () {
  require('../js/sheets-core.js')
  var SC = globalThis.SumSum.sheetsCore
  function memStore() {
    var m = {}
    return {
      get: function (k) { return k in m ? JSON.parse(m[k]) : null },
      getString: function (k) { return k in m ? m[k] : null },
      set: function (k, v) { m[k] = JSON.stringify(v) },
      keys: function () { return Object.keys(m) }
    }
  }
  var T0 = Date.UTC(2026, 10, 23, 12)
  function put(st, id, module, date, at, extra) {
    var r = Object.assign(SC.newRecord({ id: id, module: module, title: id, date: date, units: [{ key: 'all', label: '整张' }], items: [] }, at), extra || {})
    st.set(SC.keyOf(id), r)
    return r
  }
  var empty = T.markNotes(memStore(), '2026-11-23')
  check(empty.pending === 0 && empty.pendingBy.length === 0 && !empty.kousuanUp && !empty.aoshuRetry && !('games' in empty), '没有纸记录时没有提示')
  check(T.markNotes(null, '2026-11-23').pending === 0, 'store 不可用不报错')

  var st = memStore()
  put(st, 'p00001', 'kousuan', '2026-11-23', T0)
  put(st, 'p00002', 'shizi', '2026-11-22', T0 - 86400000)
  put(st, 'p00003', 'kousuan', '2026-11-20', T0 - 3 * 86400000)
  put(st, 'p00004', 'huochai', '2026-11-23', T0)
  var n1 = T.markNotes(st, '2026-11-23')
  check(n1.pending === 2 && JSON.stringify(n1.pendingBy) === JSON.stringify([{ module: 'kousuan', label: '口算', n: 1 }, { module: 'shizi', label: '识字', n: 1 }]),
    '待打分按板块：只算 2 天内、游戏不算 ' + JSON.stringify(n1))

  /* 口算同一级连续两张会了 → 提示升到同一类的下一级；已经换过去就不提示；5 级不跳到别的类 */
  put(st, 'k00001', 'kousuan', '2026-11-22', T0 - 5000, { ref: { preset: 'as1' }, rating: { all: { level: 'good', at: T0 - 4000 } } })
  put(st, 'k00002', 'kousuan', '2026-11-23', T0 - 3000, { ref: { preset: 'as1' }, rating: { all: { level: 'good', at: T0 - 2000 } } })
  st.set('sumsum:kousuan:mode:v1', { kind: 'level', pick: 'as1' })
  var up = T.markNotes(st, '2026-11-23')
  check(up.kousuanUp === 'as2' && up.kousuanUpName === '加减 2 级 · 20 以内不进位不退位', '口算升级提示 ' + JSON.stringify([up.kousuanUp, up.kousuanUpName]))
  st.set('sumsum:kousuan:mode:v1', { kind: 'level', pick: 'as2' })
  check(T.markNotes(st, '2026-11-23').kousuanUp === null, '已经在下一级就不提示')
  put(st, 'k00001', 'kousuan', '2026-11-22', T0 - 5000, { ref: { preset: 'as5' }, rating: { all: { level: 'good', at: T0 - 4000 } } })
  put(st, 'k00002', 'kousuan', '2026-11-23', T0 - 3000, { ref: { preset: 'as5' }, rating: { all: { level: 'good', at: T0 - 2000 } } })
  check(T.markNotes(st, '2026-11-23').kousuanUp === null, '加减 5 级不提示升到乘法')

  /* 奥数：上次不会 → 再练；之后标了已学就不提 */
  put(st, 'a00001', 'aoshu', '2026-11-23', T0, { units: [{ key: 'coushi', label: '02 凑十' }], rating: { coushi: { level: 'bad', at: T0 } }, ref: { review: false } })
  var n2 = T.markNotes(st, '2026-11-23')
  check(n2.aoshuRetry && n2.aoshuRetry.id === 'coushi', '奥数不会 → 再练一张 ' + JSON.stringify(n2.aoshuRetry))
  st.set(SC.AOSHU_LEARNED, ['coushi'])
  check(T.markNotes(st, '2026-11-23').aoshuRetry === null, '之后学会了就不提')
  st.set(SC.AOSHU_DUE, ['coushi', 'daxiao', 3])
  check(T.markNotes(st, '2026-11-23').aoshuDue.join() === 'coushi,daxiao', '待复习列表（脏数据跳过）')

  /* 7 天体验提醒（2026-11-27） */
  var D1 = 86400000
  var TN = T.trialNote
  check('体验：会员账号、没登录不提', TN({ ok: true, base: 'full', full_until: 0 }, T0) === null && TN({ ok: false }, T0) === null && TN(null, T0) === null)
  check('体验：还剩 5 天不提', TN({ ok: true, base: 'free', full_until: T0 + 5 * D1 }, T0) === null)
  check('体验：还剩 2 天提醒', JSON.stringify(TN({ ok: true, base: 'free', full_until: T0 + 2 * D1 }, T0)) === '{"left":2}')
  check('体验：还剩半天算 1 天', TN({ ok: true, base: 'free', full_until: T0 + D1 / 2 }, T0).left === 1)
  check('体验：刚结束说已结束', TN({ ok: true, base: 'free', full_until: T0 - D1 }, T0).ended === true)
  check('一年会员快到期、到期：说会员，不说体验', TN({ ok: true, base: 'free', trial: false, full_until: T0 + D1 }, T0).member === true && TN({ ok: true, base: 'free', trial: false, full_until: T0 - D1 }, T0).member === true)
  check('体验：结束一周后不再提', TN({ ok: true, base: 'free', full_until: T0 - 8 * D1 }, T0) === null)
  check('体验：没有到期日（老免费账号迁移前）不提', TN({ ok: true, base: 'free', full_until: 0 }, T0) === null)

  /* 奥数换一批：保留 sig、换种子 */
  st.set('sumsum:aoshu:batches:v1', { coushi: { seed: 5, sig: 'x' } })
  check(T.rollAoshu(st, 'coushi') === true && st.get('sumsum:aoshu:batches:v1').coushi.sig === 'x' && st.get('sumsum:aoshu:batches:v1').coushi.seed !== 5, '奥数再练换种子')
  check(T.rollAoshu(st, 'nope') === false, '没出过的课不用换')
})()

/* 快考试提醒：期中前后、课本有卷、学期对得上；最近 14 天印过复习卷就不提 */
;(function () {
  require('../js/fuxi-core.js')
  var T = globalThis.SumSum.today
  var kid = { grade: 1, term: 'a', math: 'bsd' }
  check(T.examNote(kid, '2026-11-10', []) && T.examNote(kid, '2026-11-10', []).href === '/fuxi?kind=mid', '11 月提醒期中复习卷')
  check(T.examNote(kid, '2026-12-05', []) === null, '期中过了、期末还早，不提')
  check(T.examNote(kid, '2026-12-28', []).name === '期末' && T.examNote(kid, '2027-01-10', []).name === '期末', '期末跨年那几周提醒')
  check(T.examNote(kid, '2027-01-25', []) === null, '期末考完不提')
  check(T.examNote({ grade: 1, term: 'b', math: 'bsd' }, '2026-11-10', []) === null, '下册没有卷、季节也对不上')
  check(T.examNote(null, '2026-11-10', []) === null, '没档案不提')
  check(T.examNote(kid, '2026-11-20', [{ module: 'fuxi', date: '2026-11-12' }]) === null, '最近印过复习卷不提')
  check(!!T.examNote(kid, '2026-11-28', [{ module: 'fuxi', date: '2026-11-12' }]), '印过的超过 14 天又提')
})()

/* 2026-12-23 站长定：不再按星期轮，清单里有就天天有；奥数下一课每天都算得出来，给提醒条用 */
;(function () {
  var L = JSON.stringify(globalThis.SumSum.aoshu.OUTLINE.slice(0, 17).map(function (o) { return o.id }))
  var st = fakeStorage({ 'sumsum:aoshu:learned:v1': L })
  for (var n = 0; n < 7; n++) {
    var d = T.build(st, new Date(2026, 10, 30 + n, 8))
    check(d.math === undefined && T.mathPlan === undefined, '不该再有按星期轮的安排')
    check(!d.aoshu.review && d.aoshu.next && d.aoshu.href === 'aoshu.html?topic=' + d.aoshu.next.id + '&review=false', '星期几都给得出下一课：' + d.aoshu.href)
  }
})()

if (problems.length) {
  console.log('✗ ' + problems.length + ' 处问题：')
  problems.forEach(function (p) { console.log('  - ' + p) })
  process.exit(1)
}
console.log('✓ 今天首页：空浏览器 / 有进度 / 跳着学 / 全学完 / 数据损坏 / 存储不可用 / 视频登记表 全部通过')
