/**
 * 二年级应用题专项（2026-12-26）：复习卷页的第三种纸，一页 5 道，按课本单元出。
 *
 * 题型和所在单元照课本逐页核过（北师大、人教二上二下，智慧教育平台课本页面 + 文字识别），情境自己写，不搬原题。
 * 每个题型一个 id（yy-…），打分后按题型进错题本；错过的题型下一张先出（js/fuxi-main.js 传 must）。
 *
 * build 返回和 js/fuxi-core.js、js/fuxi-g2.js 一样形状的卷子，多两个标记：
 *   plain: true   不分大题、不写分数（js/fuxi-main.js 换一种排法）
 *   item.unit     题型 id；item.answer 算式；item.say 答句；item.tip 给家长的一句提示（只印在答案页）
 *
 * 数的范围跟口诀进度走：北师大第四单元只学到 5 的口诀（另一个乘数到 9），人教第二单元只学到 6（两个数都不超过 6）。
 * 无 DOM 依赖，node 下由 tools/check-yingyong.js 校验。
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

  var NAMES = ['淘气', '笑笑', '乐乐', '小明', '小雨', '小林', '朵朵', '安安']
  function two() { return shuffle(NAMES).slice(0, 2) }
  function q(stem, eq, say, tip) { return { kind: 'word', stem: stem, answer: eq, say: say, tip: tip || '' } }

  /* 一句学过的口诀里的两个乘数 */
  function pair(sc) {
    var a = ri(2, sc.mul)
    var b = ri(2, sc.other)
    return rnd() < 0.5 ? [a, b] : [b, a]
  }
  /* 有余数：总数 n = d × k + r */
  function rem() {
    var d = ri(3, 9)
    var k = ri(3, 8)
    var r = ri(1, d - 1)
    return { d: d, k: k, r: r, n: d * k + r, eq: (d * k + r) + ' ÷ ' + d + ' = ' + k }
  }

  /* ---------- 题型 ---------- */

  var TYPES = {
    'yy-sum': {
      label: '求一共、求还剩',
      base: [
        function () {
          var a = ri(26, 58), b = ri(17, 39)
          return q('图书角有 ' + a + ' 本故事书，又买来 ' + b + ' 本。现在一共有多少本故事书？', a + ' + ' + b + ' = ' + (a + b) + '（本）', '现在一共有 ' + (a + b) + ' 本故事书。')
        },
        function () {
          var a = ri(52, 94), b = ri(15, 47)
          return q('果园里有 ' + a + ' 筐苹果，运走了 ' + b + ' 筐。还剩多少筐？', a + ' − ' + b + ' = ' + (a - b) + '（筐）', '还剩 ' + (a - b) + ' 筐。')
        },
        function () {
          var a = ri(24, 46), b = ri(25, 48)
          return q('二（1）班有 ' + a + ' 人参加合唱，二（2）班有 ' + b + ' 人参加合唱。两个班一共有多少人参加合唱？', a + ' + ' + b + ' = ' + (a + b) + '（人）', '两个班一共有 ' + (a + b) + ' 人参加合唱。')
        }
      ],
      up: [
        function () {
          var b = ri(16, 38), c = ri(25, 56)
          return q('停车场开走 ' + b + ' 辆车后，还剩 ' + c + ' 辆。停车场原来有多少辆车？', b + ' + ' + c + ' = ' + (b + c) + '（辆）', '原来有 ' + (b + c) + ' 辆车。', '倒着想：开走的和剩下的合起来，就是原来的。')
        },
        function () {
          var a = ri(23, 45), b = ri(16, 38)
          return q('盒子里原来有 ' + a + ' 颗珠子，又放进去一些，现在有 ' + (a + b) + ' 颗。放进去多少颗？', (a + b) + ' − ' + a + ' = ' + b + '（颗）', '放进去 ' + b + ' 颗。', '题里有「又放进去」，但求的是放进去的那一部分，要用减法。')
        }
      ]
    },
    'yy-cmp': {
      label: '比多比少',
      base: [
        function () {
          var a = ri(46, 88), b = ri(13, 38), n = two()
          return q(n[0] + '跳绳跳了 ' + a + ' 下，' + n[1] + '比' + n[0] + '少跳 ' + b + ' 下。' + n[1] + '跳了多少下？', a + ' − ' + b + ' = ' + (a - b) + '（下）', n[1] + '跳了 ' + (a - b) + ' 下。')
        },
        function () {
          var a = ri(28, 57), b = ri(14, 36), n = two()
          return q(n[0] + '收集了 ' + a + ' 张邮票，' + n[1] + '比' + n[0] + '多收集 ' + b + ' 张。' + n[1] + '收集了多少张？', a + ' + ' + b + ' = ' + (a + b) + '（张）', n[1] + '收集了 ' + (a + b) + ' 张。')
        },
        function () {
          var a = ri(52, 91), b = ri(24, 47)
          return q('一件上衣 ' + a + ' 元，一条裤子 ' + b + ' 元。上衣比裤子贵多少元？', a + ' − ' + b + ' = ' + (a - b) + '（元）', '上衣比裤子贵 ' + (a - b) + ' 元。')
        }
      ],
      up: [
        function () {
          var a = ri(32, 58), b = ri(13, 29), n = two()
          return q(n[0] + '折了 ' + a + ' 只纸鹤，比' + n[1] + '少折 ' + b + ' 只。' + n[1] + '折了多少只？', a + ' + ' + b + ' = ' + (a + b) + '（只）', n[1] + '折了 ' + (a + b) + ' 只。', '看清谁比谁少：' + n[0] + '少，就是' + n[1] + '多，用加法。')
        },
        function () {
          var a = ri(24, 42), b = ri(12, 16)
          return q('白兔有 ' + a + ' 只，灰兔比白兔多 ' + b + ' 只。白兔和灰兔一共有多少只？', a + ' + ' + b + ' = ' + (a + b) + '（只），' + a + ' + ' + (a + b) + ' = ' + (2 * a + b) + '（只）', '一共有 ' + (2 * a + b) + ' 只。', '两步：先求灰兔，再求一共。')
        }
      ]
    },
    'yy-two': {
      label: '两步加减',
      base: [
        function () {
          var a = ri(42, 62), b = ri(15, 28), c = ri(16, 34)
          return q('公共汽车上有 ' + a + ' 人，到站后下去 ' + b + ' 人，又上来 ' + c + ' 人。现在车上有多少人？', a + ' − ' + b + ' + ' + c + ' = ' + (a - b + c) + '（人）', '现在车上有 ' + (a - b + c) + ' 人。', '下去用减，上来用加，按先后一步一步算。')
        },
        function () {
          var a = ri(78, 96), b = ri(23, 38), c = ri(15, 29)
          return q('二年级有 ' + a + ' 人去参观，第一辆车坐了 ' + b + ' 人，第二辆车坐了 ' + c + ' 人。还有多少人没上车？', a + ' − ' + b + ' − ' + c + ' = ' + (a - b - c) + '（人）', '还有 ' + (a - b - c) + ' 人没上车。')
        },
        function () {
          var a = ri(22, 34), b = ri(18, 31), c = ri(15, 30), n = pick(NAMES)
          return q(n + '投沙包，第一轮得 ' + a + ' 分，第二轮得 ' + b + ' 分，第三轮得 ' + c + ' 分。三轮一共得了多少分？', a + ' + ' + b + ' + ' + c + ' = ' + (a + b + c) + '（分）', '三轮一共得了 ' + (a + b + c) + ' 分。')
        }
      ],
      up: [
        function () {
          var a = ri(24, 33), b = ri(18, 31), c = ri(15, 30), n = pick(NAMES), t = a + b + c
          return q(n + '投沙包，三轮一共得了 ' + t + ' 分。第一轮得 ' + a + ' 分，第三轮得 ' + c + ' 分。第二轮得了多少分？', t + ' − ' + a + ' − ' + c + ' = ' + b + '（分）', '第二轮得了 ' + b + ' 分。', '从总分里去掉知道的两轮。')
        },
        function () {
          var b = ri(16, 28), c = ri(12, 25), e = ri(26, 44), a = e + b - c
          return q('车上原来有一些人，到站后下去 ' + b + ' 人，又上来 ' + c + ' 人，现在有 ' + e + ' 人。车上原来有多少人？', e + ' − ' + c + ' + ' + b + ' = ' + a + '（人）', '车上原来有 ' + a + ' 人。', '倒着想：上来的减掉，下去的加回来。')
        }
      ]
    },
    'yy-buy': {
      label: '购物找钱',
      base: [
        function () {
          var a = ri(23, 39), b = ri(12, 28), pay = 100
          return q('一个书包 ' + a + ' 元，一个文具盒 ' + b + ' 元。两样各买一个，付 ' + pay + ' 元，应找回多少元？', a + ' + ' + b + ' = ' + (a + b) + '（元），' + pay + ' − ' + (a + b) + ' = ' + (pay - a - b) + '（元）', '应找回 ' + (pay - a - b) + ' 元。', '也可以用 ' + pay + ' 连着减去两样东西的钱。')
        },
        function () {
          var a = ri(36, 58), b = ri(12, 29)
          return q('一个足球 ' + (a + b) + ' 元，乐乐已经攒了 ' + a + ' 元。乐乐还差多少元才能买这个足球？', (a + b) + ' − ' + a + ' = ' + b + '（元）', '还差 ' + b + ' 元。')
        }
      ],
      up: [
        function () {
          var a = ri(28, 44), b = ri(19, 35), have = a + b + pick([-4, -2, 3, 6])
          var okk = have >= a + b
          return q('一本童话书 ' + a + ' 元，一本科学书 ' + b + ' 元。妈妈带了 ' + have + ' 元，两本都买，钱够吗？',
            a + ' + ' + b + ' = ' + (a + b) + '（元），' + (a + b) + (okk ? ' < ' : ' > ') + have, okk ? '钱够。' : '钱不够。', '先算一共要多少钱，再和带的钱比。')
        },
        function () {
          var a = ri(16, 34), back = ri(12, 29), pay = pick([50, 100])
          if (pay === 50) { a = ri(16, 26); back = ri(6, 12) }
          var b = pay - back - a
          return q('妈妈付了 ' + pay + ' 元，买了一条 ' + a + ' 元的围巾和一顶帽子，找回 ' + back + ' 元。帽子多少元？', pay + ' − ' + back + ' − ' + a + ' = ' + b + '（元）', '帽子 ' + b + ' 元。', '先去掉找回的钱，就是一共花的钱。')
        }
      ]
    },
    'yy-len': {
      label: '米和厘米',
      base: [
        function () {
          var c = ri(12, 78)
          return q('一根绳子长 1 米，剪去 ' + c + ' 厘米，还剩多少厘米？', '1 米 = 100 厘米，100 − ' + c + ' = ' + (100 - c) + '（厘米）', '还剩 ' + (100 - c) + ' 厘米。', '单位不一样，先把 1 米换成 100 厘米。')
        },
        function () {
          var a = ri(25, 48), b = ri(16, 39)
          return q('红丝带长 ' + a + ' 厘米，蓝丝带比红丝带长 ' + b + ' 厘米。蓝丝带长多少厘米？', a + ' + ' + b + ' = ' + (a + b) + '（厘米）', '蓝丝带长 ' + (a + b) + ' 厘米。')
        }
      ],
      up: [
        function () {
          var a = ri(18, 36), b = ri(15, 34)
          return q('一根彩带长 1 米，第一次用去 ' + a + ' 厘米，第二次用去 ' + b + ' 厘米。还剩多少厘米？', '1 米 = 100 厘米，100 − ' + a + ' − ' + b + ' = ' + (100 - a - b) + '（厘米）', '还剩 ' + (100 - a - b) + ' 厘米。', '先把 1 米换成 100 厘米，再减两次。')
        },
        function () {
          var a = ri(56, 78), b = 100 - a
          return q('一张桌子高 ' + a + ' 厘米。小猫站在桌上，头顶离地面正好 1 米。小猫站着高多少厘米？', '1 米 = 100 厘米，100 − ' + a + ' = ' + b + '（厘米）', '小猫站着高 ' + b + ' 厘米。', '桌子的高和小猫的高合起来是 1 米。')
        }
      ]
    },
    'yy-mul': {
      label: '求几个几',
      base: [
        function (sc) {
          var p = pair(sc)
          var th = pick([['盒', '个', '鸡蛋'], ['袋', '个', '面包'], ['盘', '个', '苹果'], ['排', '把', '椅子'], ['束', '枝', '花']])
          return q('每' + th[0] + '有 ' + p[0] + ' ' + th[1] + th[2] + '，' + p[1] + ' ' + th[0] + '一共有多少' + th[1] + th[2] + '？', p[0] + ' × ' + p[1] + ' = ' + p[0] * p[1] + '（' + th[1] + '）', '一共有 ' + p[0] * p[1] + ' ' + th[1] + th[2] + '。', p[1] + ' 个 ' + p[0] + ' 相加，用乘法。')
        },
        function (sc) {
          var p = pair(sc)
          var th = pick([['一支钢笔', '支'], ['一个皮球', '个'], ['一本练习册', '本']])
          return q(th[0] + ' ' + p[0] + ' 元，买 ' + p[1] + ' ' + th[1] + '要多少元？', p[0] + ' × ' + p[1] + ' = ' + p[0] * p[1] + '（元）', '要 ' + p[0] * p[1] + ' 元。', p[1] + ' 个 ' + p[0] + ' 元。')
        }
      ],
      up: [
        function (sc) {
          var p = pair(sc), have = p[0] * p[1] + pick([-2, -1, 1, 3])
          var okk = p[0] * p[1] >= have
          return q('每张桌子坐 ' + p[0] + ' 人，' + p[1] + ' 张桌子能坐下 ' + have + ' 人吗？', p[0] + ' × ' + p[1] + ' = ' + p[0] * p[1] + '（人），' + p[0] * p[1] + (okk ? ' > ' : ' < ') + have, okk ? '能坐下。' : '坐不下。', '先算一共能坐多少人，再比。')
        },
        function (sc) {
          var p = pair(sc), x = ri(11, 19)
          return q('小林买了 ' + p[1] + ' 盒彩笔，每盒 ' + p[0] + ' 支，每盒 ' + x + ' 元。一共买了多少支彩笔？', p[0] + ' × ' + p[1] + ' = ' + p[0] * p[1] + '（支）', '一共买了 ' + p[0] * p[1] + ' 支彩笔。', '「每盒 ' + x + ' 元」是用不上的条件，求支数不看价钱。')
        }
      ]
    },
    'yy-div': {
      label: '平均分',
      base: [
        function (sc) {
          var p = pair(sc), n = p[0] * p[1]
          var th = pick([['个', '桃', '只小猴', '每只小猴'], ['块', '饼干', '个小朋友', '每个小朋友'], ['本', '练习本', '个小组', '每个小组']])
          return q('把 ' + n + ' ' + th[0] + th[1] + '平均分给 ' + p[0] + ' ' + th[2] + '，' + th[3] + '分到多少' + th[0] + '？', n + ' ÷ ' + p[0] + ' = ' + p[1] + '（' + th[0] + '）', th[3] + '分到 ' + p[1] + ' ' + th[0] + '。', '平均分成几份，求一份是多少。')
        },
        function (sc) {
          var p = pair(sc), n = p[0] * p[1]
          var th = pick([['名同学去划船，每条船坐', '人', '要几条船', '条', '要 # 条船。', '正好坐满'], ['枝花，每个花瓶插', '枝', '要几个花瓶', '个', '要 # 个花瓶。', '正好插完'], ['个鸡蛋，每盒装', '个', '可以装几盒', '盒', '可以装 # 盒。', '正好装完']])
          return q('有 ' + n + ' ' + th[0] + ' ' + p[0] + ' ' + th[1] + '，' + th[5] + '，' + th[2] + '？', n + ' ÷ ' + p[0] + ' = ' + p[1] + '（' + th[3] + '）', th[4].replace('#', p[1]), '求 ' + n + ' 里面有几个 ' + p[0] + '。')
        }
      ],
      up: [
        function (sc) {
          var p = pair(sc), n = p[0] * p[1], used = ri(1, p[1] - 1)
          return q('有 ' + n + ' 只小鸟，每间房子住 ' + p[0] + ' 只，已经住满了 ' + used + ' 间。还要几间房子？', n + ' ÷ ' + p[0] + ' = ' + p[1] + '（间），' + p[1] + ' − ' + used + ' = ' + (p[1] - used) + '（间）', '还要 ' + (p[1] - used) + ' 间房子。', '两步：先算一共要几间，再去掉住满的。')
        },
        function (sc) {
          var p = pair(sc), n = p[0] * p[1], eat = ri(2, 9)
          return q('妈妈买来 ' + (n + eat) + ' 个橘子，吃了 ' + eat + ' 个，剩下的平均装在 ' + p[0] + ' 个盘子里。每盘装多少个？', (n + eat) + ' − ' + eat + ' = ' + n + '（个），' + n + ' ÷ ' + p[0] + ' = ' + p[1] + '（个）', '每盘装 ' + p[1] + ' 个。', '分的是剩下的，先减再除。')
        }
      ]
    },
    'yy-bei': {
      label: '几倍',
      base: [
        function (sc) {
          var p = pair(sc)
          return q('小兔采了 ' + p[0] + ' 个蘑菇，小熊采的个数是小兔的 ' + p[1] + ' 倍。小熊采了多少个蘑菇？', p[0] + ' × ' + p[1] + ' = ' + p[0] * p[1] + '（个）', '小熊采了 ' + p[0] * p[1] + ' 个蘑菇。', '求 ' + p[0] + ' 的 ' + p[1] + ' 倍，就是 ' + p[1] + ' 个 ' + p[0] + '。')
        },
        function (sc) {
          if (!sc.div) return null
          var p = pair(sc)
          return q('花园里有 ' + p[0] * p[1] + ' 朵红花，' + p[0] + ' 朵黄花。红花的朵数是黄花的几倍？', p[0] * p[1] + ' ÷ ' + p[0] + ' = ' + p[1], '红花的朵数是黄花的 ' + p[1] + ' 倍。', '「倍」不是单位名称，得数后面不写单位。')
        }
      ],
      up: [
        function (sc) {
          if (!sc.div) return null
          var p = pair(sc), n = two()
          return q(n[0] + '做了 ' + p[0] * p[1] + ' 面小旗，是' + n[1] + '做的 ' + p[1] + ' 倍。' + n[1] + '做了多少面？', p[0] * p[1] + ' ÷ ' + p[1] + ' = ' + p[0] + '（面）', n[1] + '做了 ' + p[0] + ' 面。', n[1] + '做的是 1 份，' + n[0] + '有这样的 ' + p[1] + ' 份，求 1 份用除法。')
        },
        function (sc) {
          var p = pair(sc)
          return q('超市上午卖出 ' + p[0] + ' 袋面粉，卖出大米的袋数是面粉的 ' + p[1] + ' 倍。卖出的大米比面粉多多少袋？', p[0] + ' × ' + p[1] + ' = ' + p[0] * p[1] + '（袋），' + p[0] * p[1] + ' − ' + p[0] + ' = ' + (p[0] * p[1] - p[0]) + '（袋）', '大米比面粉多 ' + (p[0] * p[1] - p[0]) + ' 袋。', '两步：先求大米，再求相差多少。')
        },
        function (sc) {
          var p = pair(sc)
          return q('鸭有 ' + p[0] + ' 只，鸡的只数是鸭的 ' + p[1] + ' 倍。鸡和鸭一共有多少只？', p[0] + ' × ' + p[1] + ' = ' + p[0] * p[1] + '（只），' + p[0] * p[1] + ' + ' + p[0] + ' = ' + (p[0] * p[1] + p[0]) + '（只）', '鸡和鸭一共有 ' + (p[0] * p[1] + p[0]) + ' 只。', '两步：先求鸡，再求一共。')
        }
      ]
    },
    'yy-muladd': {
      label: '先乘再加减',
      base: [
        function (sc) {
          var p = pair(sc), c = ri(2, 9), n = pick(NAMES)
          return q(n + '买了 ' + p[1] + ' 盒彩笔，每盒 ' + p[0] + ' 支，原来还有 ' + c + ' 支。现在一共有多少支彩笔？', p[0] + ' × ' + p[1] + ' + ' + c + ' = ' + (p[0] * p[1] + c) + '（支）', '现在一共有 ' + (p[0] * p[1] + c) + ' 支彩笔。', '先算买来的，再加上原来的。')
        },
        function (sc) {
          var p = pair(sc), c = ri(1, Math.min(9, p[0] * p[1] - 1))
          return q('教室里有 ' + p[1] + ' 排椅子，每排 ' + p[0] + ' 把，搬走了 ' + c + ' 把。还剩多少把椅子？', p[0] + ' × ' + p[1] + ' − ' + c + ' = ' + (p[0] * p[1] - c) + '（把）', '还剩 ' + (p[0] * p[1] - c) + ' 把椅子。', '先算原来一共有多少，再去掉搬走的。')
        }
      ],
      up: [
        function (sc) {
          var p = pair(sc), pay = Math.ceil((p[0] * p[1] + 1) / 10) * 10
          var left = pay - p[0] * p[1]
          return q('一本笔记本 ' + p[0] + ' 元，买 ' + p[1] + ' 本，付了 ' + pay + ' 元。应找回多少元？', p[0] + ' × ' + p[1] + ' = ' + p[0] * p[1] + '（元），' + pay + ' − ' + p[0] * p[1] + ' = ' + left + '（元）', '应找回 ' + left + ' 元。', '先算一共花了多少，再从付的钱里减。')
        },
        function (sc) {
          var p = pair(sc), c = ri(2, 9)
          return q('同学们排队做操，站了 ' + p[1] + ' 排，每排 ' + p[0] + ' 人，还多出 ' + c + ' 人站在旁边。一共有多少人？', p[0] + ' × ' + p[1] + ' + ' + c + ' = ' + (p[0] * p[1] + c) + '（人）', '一共有 ' + (p[0] * p[1] + c) + ' 人。', '站成排的先用乘法，再加上旁边的。')
        }
      ]
    },
    'yy-muldiv': {
      label: '乘除两步',
      base: [
        function () {
          var t = pick([[4, 3, 2], [4, 6, 3], [6, 4, 8], [3, 8, 4], [6, 6, 4], [9, 4, 6], [8, 3, 4], [6, 3, 9], [4, 9, 6], [4, 4, 8]])
          var n = t[0] * t[1]
          return q('同学们去划船。坐红船，每条坐 ' + t[0] + ' 人，正好坐满 ' + t[1] + ' 条。如果改坐蓝船，每条坐 ' + t[2] + ' 人，要几条蓝船？', t[0] + ' × ' + t[1] + ' = ' + n + '（人），' + n + ' ÷ ' + t[2] + ' = ' + n / t[2] + '（条）', '要 ' + n / t[2] + ' 条蓝船。', '人数没变：先求一共多少人，再分。')
        },
        function (sc) {
          var a = ri(2, 9), n = ri(3, 8), m = ri(2, 9)
          if (m === n) return null
          return q(n + ' 支同样的铅笔一共 ' + a * n + ' 元。买 ' + m + ' 支这样的铅笔要多少元？', a * n + ' ÷ ' + n + ' = ' + a + '（元），' + a + ' × ' + m + ' = ' + a * m + '（元）', '要 ' + a * m + ' 元。', '先求 1 支多少元，再求 ' + m + ' 支。')
        }
      ],
      up: [
        function (sc) {
          var a = ri(3, 8), n = ri(3, 9), c = ri(2, 6)
          return q(a * n + ' 元可以买 ' + n + ' 支同样的铅笔。一支中性笔比一支铅笔贵 ' + c + ' 元，一支中性笔多少元？', a * n + ' ÷ ' + n + ' = ' + a + '（元），' + a + ' + ' + c + ' = ' + (a + c) + '（元）', '一支中性笔 ' + (a + c) + ' 元。', '先求一支铅笔多少元。')
        },
        function (sc) {
          var a = ri(3, 9), n = ri(2, 6), more = ri(1, 9 - n)
          return q('树上有 ' + a * (n + more) + ' 个柿子，摘下的装满了 ' + n + ' 盒，每盒 ' + a + ' 个。剩下的还能装满几盒？', a + ' × ' + n + ' = ' + a * n + '（个），' + a * (n + more) + ' − ' + a * n + ' = ' + a * more + '（个），' + a * more + ' ÷ ' + a + ' = ' + more + '（盒）', '还能装满 ' + more + ' 盒。', '也可以先算一共能装 ' + (n + more) + ' 盒，再减去装好的 ' + n + ' 盒。')
        }
      ]
    },
    'yy-rem': {
      label: '有余数的除法',
      base: [
        function () {
          var x = rem()
          var th = pick([['个松果', '盘', '放', '个', '放满'], ['枝玫瑰', '束', '扎', '枝', '扎成'], ['块蛋糕', '盒', '装', '块', '装满'], ['个乒乓球', '袋', '装', '个', '装满']])
          return q('有 ' + x.n + ' ' + th[0] + '，每' + th[1] + th[2] + ' ' + x.d + ' ' + th[3] + '，可以' + th[4] + '几' + th[1] + '？还剩几' + th[3] + '？', x.eq + '（' + th[1] + '）……' + x.r + '（' + th[3] + '）', '可以' + th[4] + ' ' + x.k + ' ' + th[1] + '，还剩 ' + x.r + ' ' + th[3] + '。', '余数 ' + x.r + ' 要比除数 ' + x.d + ' 小。')
        },
        function () {
          var x = rem()
          return q('把 ' + x.n + ' 支铅笔平均分给 ' + x.d + ' 个同学，每人分到几支？还剩几支？', x.eq + '（支）……' + x.r + '（支）', '每人分到 ' + x.k + ' 支，还剩 ' + x.r + ' 支。', '两个单位都是「支」：分到的和剩下的都是铅笔。')
        }
      ],
      up: [
        function () {
          var x = rem()
          return q('有 ' + x.n + ' 名同学分组活动，每 ' + x.d + ' 人一组。至少再来几人，就能正好多分一组？', x.eq + '（组）……' + x.r + '（人），' + x.d + ' − ' + x.r + ' = ' + (x.d - x.r) + '（人）', '至少再来 ' + (x.d - x.r) + ' 人。', '剩下的 ' + x.r + ' 人要凑够 ' + x.d + ' 人。')
        },
        function () {
          var x = rem()
          return q('一些糖平均分给 ' + x.d + ' 个小朋友，每人分到 ' + x.k + ' 颗，还剩 ' + x.r + ' 颗。这些糖一共有多少颗？', x.d + ' × ' + x.k + ' + ' + x.r + ' = ' + x.n + '（颗）', '一共有 ' + x.n + ' 颗。', '分掉的加上剩下的，就是全部。')
        }
      ]
    },
    'yy-round': {
      label: '至少要几条船、最多买几本',
      base: [
        function () {
          var x = rem()
          var th = pick([['人去划船，每条船最多坐', '人', '条', '租', '条船'], ['人去机场，每辆车最多坐', '人', '辆', '坐', '辆车'], ['箱货要运走，每次最多运', '箱', '次', '运', '次']])
          return q('有 ' + x.n + ' ' + th[0] + ' ' + x.d + ' ' + th[1] + '，至少要' + th[3] + '几' + th[4] + '？', x.eq + '（' + th[2] + '）……' + x.r + '（' + th[1] + '），' + x.k + ' + 1 = ' + (x.k + 1) + '（' + th[2] + '）', '至少要' + th[3] + ' ' + (x.k + 1) + ' ' + th[4] + '。', '剩下的 ' + x.r + ' ' + th[1] + '也要算上，所以多加 1。')
        },
        function () {
          var x = rem()
          var th = pick([['笔记本', '本'], ['酸奶', '瓶'], ['面包', '个']])
          return q('一' + th[1] + th[0] + ' ' + x.d + ' 元，' + x.n + ' 元最多可以买几' + th[1] + '？', x.eq + '（' + th[1] + '）……' + x.r + '（元）', '最多可以买 ' + x.k + ' ' + th[1] + '。', '剩下的 ' + x.r + ' 元不够再买一' + th[1] + '，不能加 1。')
        }
      ],
      up: [
        function () {
          var x = rem()
          return q('做一朵花要 ' + x.d + ' 厘米彩带，' + x.n + ' 厘米彩带最多能做几朵？想再多做一朵，至少还差多少厘米？', x.eq + '（朵）……' + x.r + '（厘米），' + x.d + ' − ' + x.r + ' = ' + (x.d - x.r) + '（厘米）', '最多能做 ' + x.k + ' 朵，还差 ' + (x.d - x.r) + ' 厘米。', '剩下的不够做一朵，差多少用减法。')
        },
        function () {
          var d = ri(4, 8), k = ri(3, 6), r = ri(1, d - 1), kids = d * k + r - 2
          return q(kids + ' 名同学和 2 位老师去坐缆车，每个缆车最多坐 ' + d + ' 人。至少要坐几个缆车？', kids + ' + 2 = ' + (kids + 2) + '（人），' + (kids + 2) + ' ÷ ' + d + ' = ' + k + '（个）……' + r + '（人），' + k + ' + 1 = ' + (k + 1) + '（个）', '至少要坐 ' + (k + 1) + ' 个缆车。', '别忘了老师也要坐；剩下的 ' + r + ' 人也要一个缆车。')
        }
      ]
    },
    'yy-cycle': {
      label: '按规律排，第几个是什么',
      base: [
        function () {
          var cs = shuffle(['红', '黄', '蓝', '绿']), k = ri(4, 8), r = ri(1, 2), n = 3 * k + r
          return q('一串彩灯按「' + cs[0] + '、' + cs[1] + '、' + cs[2] + '」的顺序一直重复。第 ' + n + ' 个彩灯是什么颜色？', n + ' ÷ 3 = ' + k + '（组）……' + r + '（个）', '第 ' + n + ' 个彩灯是' + cs[r - 1] + '色。', '3 个一组，余数是 ' + r + '，就看一组里的第 ' + r + ' 个。')
        },
        function () {
          var cs = shuffle(['红', '黄', '蓝', '白', '绿']).slice(0, 4), k = ri(4, 8), r = ri(1, 3), n = 4 * k + r
          return q('小雨按「' + cs.join('、') + '」的顺序一直重复穿珠子。第 ' + n + ' 颗珠子是什么颜色？', n + ' ÷ 4 = ' + k + '（组）……' + r + '（颗）', '第 ' + n + ' 颗珠子是' + cs[r - 1] + '色。', '4 颗一组，余数是 ' + r + '，就看一组里的第 ' + r + ' 颗。')
        },
        function () {
          var w = shuffle(['苹果', '香蕉', '梨', '桃子', '橘子']).slice(0, 5), k = ri(3, 7), r = ri(1, 4), n = 5 * k + r
          return q('墙上的水果贴纸按「' + w.join('、') + '」的顺序一直重复贴。第 ' + n + ' 张贴的是什么？', n + ' ÷ 5 = ' + k + '（组）……' + r + '（张）', '第 ' + n + ' 张贴的是' + w[r - 1] + '。', '5 张一组，余数是 ' + r + '，就看一组里的第 ' + r + ' 张。')
        }
      ],
      up: [
        function () {
          var cs = shuffle(['红', '黄', '紫', '白']), k = ri(4, 8), r = ri(0, 3), n = 4 * k + r
          var seq = [cs[0], cs[0], cs[1], cs[2]]
          return q('花坛边的花盆按「' + seq.join('、') + '」的顺序一直重复摆。第 ' + n + ' 盆是什么颜色？', n + ' ÷ 4 = ' + k + '（组）' + (r ? '……' + r + '（盆）' : ''), '第 ' + n + ' 盆是' + (r ? seq[r - 1] : seq[3]) + '色。', r ? '4 盆一组，余数是 ' + r + '，就看一组里的第 ' + r + ' 盆。' : '4 盆一组，没有余数，就是一组里的最后一盆。')
        },
        function () {
          var W = ['一', '二', '三', '四', '五', '六', '日'], a = ri(0, 4), k = ri(3, 6), r = ri(1, 6), n = 7 * k + r
          return q('今天是星期' + W[a] + '，再过 ' + n + ' 天是星期几？', n + ' ÷ 7 = ' + k + '（个）……' + r + '（天）', '再过 ' + n + ' 天是星期' + W[(a + r) % 7] + '。', '7 天一个星期，过几个整星期还是星期' + W[a] + '，只要从今天往后再数 ' + r + ' 天。')
        }
      ]
    },
    'yy-big': {
      label: '三位数加减',
      base: [
        function (sc) {
          var a = ri(215, 478), b = ri(136, 389)
          if (a + b > sc.big) return null
          return q('果园去年种了 ' + a + ' 棵树，今年又种了 ' + b + ' 棵。两年一共种了多少棵？', a + ' + ' + b + ' = ' + (a + b) + '（棵）', '两年一共种了 ' + (a + b) + ' 棵。', '数位对齐，从个位加起，满十进一。')
        },
        function () {
          var a = ri(412, 875), b = ri(136, 389)
          return q('一本书有 ' + a + ' 页，小雨已经看了 ' + b + ' 页。还剩多少页没看？', a + ' − ' + b + ' = ' + (a - b) + '（页）', '还剩 ' + (a - b) + ' 页没看。', '哪一位不够减，就从前一位退 1。')
        },
        function () {
          var a = ri(425, 868), b = ri(137, 288)
          return q('一台洗衣机 ' + a + ' 元，一台电风扇 ' + b + ' 元。洗衣机比电风扇贵多少元？', a + ' − ' + b + ' = ' + (a - b) + '（元）', '洗衣机比电风扇贵 ' + (a - b) + ' 元。')
        }
      ],
      up: [
        function () {
          var a = ri(215, 368), b = ri(56, 148)
          return q('养殖场有白鹅 ' + a + ' 只，鸭比白鹅多 ' + b + ' 只。鸭和白鹅一共有多少只？', a + ' + ' + b + ' = ' + (a + b) + '（只），' + a + ' + ' + (a + b) + ' = ' + (2 * a + b) + '（只）', '一共有 ' + (2 * a + b) + ' 只。', '两步：先求鸭，再求一共。')
        },
        function () {
          var a = ri(186, 274), b = ri(152, 236), all = a + b + ri(126, 268)
          return q('修一条 ' + all + ' 米的路，上午修了 ' + a + ' 米，下午修了 ' + b + ' 米。还剩多少米没修？', a + ' + ' + b + ' = ' + (a + b) + '（米），' + all + ' − ' + (a + b) + ' = ' + (all - a - b) + '（米）', '还剩 ' + (all - a - b) + ' 米没修。', '先算两次一共修了多少，也可以连着减两次。')
        }
      ]
    }
  }

  /* ---------- 课本：每个题型从第几单元起能出 ----------
     units 和 js/kousuan-tags.js 同一份名字，下标从 1 起。at：题型 → 单元；0 = 上一册学过，一直可以当复习出。
     mul5 / mul6 / mul9：口诀学到几；div：学了除法 */
  var SCOPES = {
    bsd2a: {
      name: '北师大版二年级上册', title: '二年级数学上册',
      units: ['', '第一单元 100 以内数加与减（二）', '数学好玩 猜数游戏', '第二单元 测量（一）', '第三单元 数一数与乘法',
        '第四单元 乘法口诀（一）', '综合实践 画校园路线图', '第五单元 分一分与除法', '第六单元 图形的运动（一）',
        '第七单元 乘法口诀（二）', '第八单元 乘除法的应用（一）', '综合实践 参加欢乐购物活动', '总复习'],
      at: { 'yy-sum': 1, 'yy-cmp': 1, 'yy-len': 3, 'yy-mul': 4, 'yy-bei': 4, 'yy-div': 7, 'yy-muladd': 10, 'yy-muldiv': 10, 'yy-buy': 11 },
      small: 4, mulT: 5, other: 9, mul9: 9, div: 7
    },
    bsd2b: {
      name: '北师大版二年级下册', title: '二年级数学下册',
      units: ['', '第一单元 100 以内数加与减（三）', '第二单元 图形大变身（二）', '第三单元 除法的应用', '综合实践 参加趣味运动会',
        '第四单元 生活中的大数', '第五单元 有趣的平面图形（二）', '数学好玩 有趣的推理', '第六单元 大数加与减（一）',
        '第七单元 分类', '综合实践 发现身体上的尺子', '总复习'],
      at: { 'yy-two': 1, 'yy-rem': 3, 'yy-round': 3, 'yy-big': 8, 'yy-buy': 0, 'yy-bei': 0, 'yy-muladd': 0, 'yy-muldiv': 0, 'yy-div': 0 },
      mulT: 9, other: 9, mul9: 1, div: 1, big: 999
    },
    rj2a: {
      name: '人教版二年级上册', title: '二年级数学上册',
      units: ['', '第一单元 分类与整理', '第二单元 1～6 的表内乘法', '第三单元 1～6 的表内除法', '校园小导游',
        '第四单元 厘米和米', '身体上的尺子', '第五单元 7～9 的表内乘、除法', '第六单元 复习与关联'],
      at: { 'yy-sum': 0, 'yy-cmp': 0, 'yy-two': 0, 'yy-buy': 0, 'yy-mul': 2, 'yy-muladd': 2, 'yy-div': 3, 'yy-len': 5, 'yy-muldiv': 7 },
      mulT: 6, other: 6, mul9: 7, div: 3
    },
    rj2b: {
      name: '人教版二年级下册', title: '二年级数学下册',
      units: ['', '时间在哪里', '第一单元 有余数的除法', '第二单元 数量间的乘除关系', '第三单元 万以内数的认识',
        '第四单元 万以内的加法和减法', '数学连环画', '第五单元 复习与关联'],
      at: { 'yy-rem': 2, 'yy-round': 2, 'yy-cycle': 2, 'yy-bei': 3, 'yy-big': 5, 'yy-mul': 0, 'yy-div': 0, 'yy-muladd': 0, 'yy-muldiv': 0, 'yy-two': 0 },
      mulT: 9, other: 9, mul9: 1, div: 1, big: 1500
    }
  }

  var TAGS = {}
  Object.keys(TYPES).forEach(function (k) { TAGS[k] = '应用题：' + TYPES[k].label })

  function scopeOf(book, upTo) {
    var s = SCOPES[book]
    if (!s) return null
    var u = Math.max(1, Math.min(s.units.length - 1, upTo || s.units.length - 1))
    var nine = s.mul9 <= u
    /* 北师大第三单元只讲乘法的意思，口诀还没背：两个数都不超过 5 */
    return {
      book: book, upTo: u, name: s.name, title: s.title, unitName: s.units[u],
      mul: nine ? 9 : s.mulT, other: nine ? 9 : s.small === u ? 5 : s.other, div: s.div <= u, big: s.big || 0,
      types: Object.keys(TYPES).filter(function (k) { return s.at[k] != null && s.at[k] <= u }),
      /* 正在学的：这个单元新教的题型；这个单元没有新题型就往前找最近的一个单元 */
      fresh: freshOf(s, u)
    }
  }
  function freshOf(s, u) {
    if (u === s.units.length - 1) return []
    for (var i = u; i >= 1; i--) {
      var hit = Object.keys(s.at).filter(function (k) { return s.at[k] === i })
      if (hit.length) return hit
    }
    return []
  }

  /* 按孩子档案和月份猜学到第几单元（只在这页还没选过时用） */
  function guessUnit(book, date) {
    var m = (date || new Date()).getMonth() + 1
    var last = SCOPES[book].units.length - 1
    var T = {
      bsd2a: { 9: 1, 10: 4, 11: 7 }, rj2a: { 9: 2, 10: 2, 11: 3 },
      bsd2b: { 2: 1, 3: 3, 4: 5, 5: 8 }, rj2b: { 2: 2, 3: 2, 4: 3, 5: 5 }
    }[book]
    return T[m] || last
  }

  function make(type, sc, up) {
    var list = shuffle(TYPES[type][up ? 'up' : 'base'])
    for (var t = 0; t < 40; t++) {
      var it = list[t % list.length](sc)
      if (it) { it.unit = type; it.tag = type; it.label = TYPES[type].label; return it }
    }
    return null
  }

  var COUNT = 5
  /**
   * opts: { book, upTo, level: 'base' | 'up', seed, type: 只练一种, only: 错题练习卷的题型, must: 错题本里还没过关的题型 }
   * 混着练：错过的最多 2 道 → 正在学的题型凑到 3 道 → 前面学过的补满，顺序打乱。
   */
  function build(opts) {
    opts = opts || {}
    var sc = scopeOf(SCOPES[opts.book] ? opts.book : 'bsd2a', opts.upTo)
    var up = opts.level === 'up'
    rnd = opts.seed ? makeRandom(opts.seed) : Math.random
    var only = (opts.only || []).filter(function (t) { return TYPES[t] })
    var plan = []
    if (only.length) {
      while (plan.length < Math.max(COUNT, only.length)) plan = plan.concat(only)
      plan = plan.slice(0, Math.max(COUNT, only.length))
    } else if (opts.type && sc.types.indexOf(opts.type) >= 0) {
      while (plan.length < COUNT) plan.push(opts.type)
    } else {
      plan = (opts.must || []).filter(function (t) { return sc.types.indexOf(t) >= 0 }).slice(0, 2)
      var fresh = shuffle(sc.fresh)
      for (var i = 0; fresh.length && plan.length < 3; i++) plan.push(fresh[i % fresh.length])
      var rest = shuffle(sc.types.filter(function (t) { return plan.indexOf(t) < 0 }))
      if (!rest.length) rest = shuffle(sc.types)
      for (var j = 0; plan.length < COUNT; j++) plan.push(rest[j % rest.length])
      plan = shuffle(plan)
    }
    var seen = {}
    /* 两道同题型尽量换一种情境：先按情境（去掉数字）去重，换不出来再只按整道题去重 */
    var items = plan.map(function (t) {
      var it = null
      for (var k = 0; k < 60; k++) {
        var c = make(t, sc, up)
        if (!c) break
        it = c
        var shape = c.stem.replace(/\d+/g, '#')
        if (!seen[c.stem] && (k > 30 || !seen[shape])) break
      }
      if (it) { seen[it.stem] = 1; seen[it.stem.replace(/\d+/g, '#')] = 1 }
      return it
    }).filter(Boolean)
    return {
      plain: true, scope: sc, kind: 'word', level: up ? 'up' : 'base', total: 0, bonus: null,
      title: sc.title + ' · 应用题' + (only.length ? '错题练习' : up ? '（提高）' : ''),
      sub: only.length ? '' : sc.name + '　学到' + sc.unitName,
      sections: [{ id: 'word', no: '', title: '应用题', items: items, score: 0, note: '' }]
    }
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.yingyong = { SCOPES: SCOPES, TYPES: TYPES, TAGS: TAGS, COUNT: COUNT, scopeOf: scopeOf, guessUnit: guessUnit, build: build }
  if (typeof module === 'object' && module.exports) module.exports = root.SumSum.yingyong
})(typeof window !== 'undefined' ? window : globalThis)
