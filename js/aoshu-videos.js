/**
 * 奥数讲解视频登记表：哪一课有视频、多长。
 *
 * 视频不进仓库，放在 Cloudflare R2 的 lianxizhi-video 桶里。视频经本站 /v/aoshu/<id>.mp4 播放（只给会员），
 * 封面图放 lianxizhi-poster 桶、经 video.zhihebi.com 公开访问，
 * 路径固定是 aoshu/<知识点 id>.mp4。加一个视频 = 传文件 + 在 LIST 里加一行：
 *   npx wrangler r2 object put lianxizhi-video/aoshu/<id>.mp4 --file=… --content-type=video/mp4 --remote
 * 传之前确认 moov 在 mdat 前面（边下边播），否则要先 ffmpeg -movflags +faststart。
 *
 * 时长手写而不是读视频元数据：首页卡片和目录要在视频加载之前就显示「有讲解视频 3:13」。
 * 封面（可选）：传到 lianxizhi-poster 桶的 aoshu/<id>.jpg 后在 POSTER 里登记，播放前显示封面而不是黑屏/第一帧。
 *
 * 重做已上线的视频（2026-11-24 起）：不要用原文件名覆盖——/v/ 在 Cloudflare 节点按路径缓存 30 天、封面也公开缓存
 * 30 天，覆盖后很多人还会看到旧版。新版换个文件名（<id>-2、<id>-3…，封面同名一起传），在 FILE 里登记即可。
 */
;(function (root) {
  'use strict'

  var BASE = 'https://video.zhihebi.com/aoshu/' /* 封面图：公开（首页也用） */
  var MP4 = '/v/aoshu/' /* 视频本体：只给会员，见 functions/v（2026-11-24） */

  /* 知识点 id → 时长 */
  var LIST = Object.freeze({
    yiduobushao: '4:13', // 03 移多补少（基础篇）
    yiduobushao2: '4:06', // 04 移多补少（提高篇）
    shuzimi: '3:09', // 06 数字谜问题（基础篇）
    shuzimi2: '4:49', // 07 数字谜问题（提高篇）
    xulie: '3:13', // 08 数列找规律
    tuxing: '3:56', // 09 图形找规律
    dengliang: '3:18', // 10 等量代换
    chongdie: '4:01', // 11 重叠问题
    meiju: '3:29', // 12 枚举法初步
    fendui: '3:29', // 13 分堆与枚举
    kongping: '3:29', // 14 空瓶换水
    huochai: '3:01', // 15 火柴棒游戏
    jiange: '2:47', // 16 间隔问题
    paidui: '3:02', // 17 排队问题
    xianjing: '3:02', // 18 趣味陷阱题
    fenzu: '2:53', // 19 合理分组问题
    hebubian: '3:00', // 20 和不变与差不变
    bichang: '4:41', // B01 推理比较：比长短（L1 补充）
    bizhong: '4:54', // B02 推理比较：比轻重（L1 补充）
    zhongbiao: '4:48', // B03 认识钟表：整时和半时（L1 补充）
    zhongbiao2: '4:53', // B04 认识钟表：几时几分（L1 补充）
    duichen: '4:35', // B05 轴对称图形（L1 补充）
    jingzi: '3:47', // B06 镜子里的对称（L1 补充）
    diefang: '4:50', // B07 叠加覆盖：叠放顺序（L1 补充）
    fanzhuan: '3:39', // B08 叠加覆盖：翻转问题（L1 补充）
    woniu: '3:57', // B09 蜗牛爬井（L1 补充）
    jiangebc: '3:31', // B10 间隔问题（补充）（L1 补充）
    renxian: '4:55', // B11 线角初步：认识线（L1 补充）
    renjiao: '4:27', // B12 线角初步：认识角（L1 补充）
    sanjiao: '4:54', // B13 平面图形：认识三角形（L1 补充）
    sibian: '4:33', // B14 平面图形：认识四边形（L1 补充）
    shudufa: '4:49', // B15 数独（L1 补充）
    qiefang: '4:01', // B16 切方块（L1 补充）
    liti: '4:43', // B17 立体图形：柱体、锥体和球体（L1 补充）
    zhengfang: '4:10', // B18 立体图形：正方体展开图（L1 补充）
    shutu: '4:13', // B19 图形计数：线段、三角形和长方形（L1 补充）
    shutu2: '3:35', // B20 图形计数：按大小分类（L1 补充）
  })

  /* 重做过的视频：知识点 id → 文件名（2026-12-04 全部视频补了水印，都换成了新文件名）（不带 .mp4 / .jpg），没登记的就是 id 本身 */
  var FILE = Object.freeze({
    yiduobushao: 'yiduobushao-3',
    yiduobushao2: 'yiduobushao2-2',
    shuzimi: 'shuzimi-2',
    shuzimi2: 'shuzimi2-2',
    xulie: 'xulie-2',
    tuxing: 'tuxing-2',
    dengliang: 'dengliang-2',
    chongdie: 'chongdie-2',
    meiju: 'meiju-2',
    fendui: 'fendui-2',
    kongping: 'kongping-2',
    huochai: 'huochai-2',
    jiange: 'jiange-2',
    paidui: 'paidui-2',
    xianjing: 'xianjing-2',
    fenzu: 'fenzu-2',
    hebubian: 'hebubian-2',
    bichang: 'bichang-2',
    bizhong: 'bizhong-2',
    zhongbiao: 'zhongbiao-2',
    zhongbiao2: 'zhongbiao2-2',
    duichen: 'duichen-2',
    jingzi: 'jingzi-2',
    diefang: 'diefang-2',
    fanzhuan: 'fanzhuan-2',
    woniu: 'woniu-2',
    jiangebc: 'jiangebc-2',
    renxian: 'renxian-2',
    renjiao: 'renjiao-2',
    sanjiao: 'sanjiao-2',
    sibian: 'sibian-2',
  })

  /* 章节（2026-12-04）：文件名 → [[第几秒, 标题], …]，播放器下面一排按钮跳过去。
     由 tools/video/register.js 从这一版视频的 timing.json + 场景标题生成；视频重做换了文件名，章节跟着新文件名登记 */
  var CHAPTERS = Object.freeze({
    'sibian-2': [[0, '开场'], [6, '先想一想'], [20.5, '认识四边形'], [29.4, '第一招 · 和圆比一比'], [86.1, '第二招 · 找对边平行'], [161.7, '第三招 · 平移比方向'], [216.5, '挑战'], [239.3, '记住口诀'], [262, '今天学会了']],
    'sanjiao-2': [[0, '开场'], [6, '先想一想'], [20.9, '认识三角形'], [29.6, '第一招 · 数一样长的边'], [101.5, '第二招 · 看角'], [179.2, '第三招 · 边和角一起看'], [238.4, '挑战'], [259.5, '记住口诀'], [282.1, '今天学会了']],
    'yiduobushao-3': [[0, '开场'], [7.3, '先想一想'], [26, '移多补少'], [34.4, '方法'], [113.7, '陷阱一'], [158.3, '陷阱二'], [202.5, '挑战'], [228.3, '记住口诀'], [237.3, '今天学会了']],
    shudufa: [[0, '开场'], [7.3, '先认识'], [36.5, '今天学什么'], [52.3, '第一招 · 缺几填几'], [106.9, '第二招 · 宫排除'], [160.5, '第三招 · 唯一余数'], [222, '挑战'], [250.1, '记住口诀'], [268.3, '今天学会了']],
    qiefang: [[0, '开场'], [7.8, '规则'], [23.3, '今天学什么'], [36.3, '方法'], [95.7, '陷阱一'], [137.2, '陷阱二'], [188.6, '挑战'], [214.8, '记住口诀'], [225.4, '今天学会了']],
    zhengfang: [[0, '开场'], [6.8, '先想一想'], [28.9, '今天学什么'], [42.9, '第一招 · 隔一个是对面'], [103.3, '第二招 · 剩下两个是对面'], [148.1, '第三招 · 找齐三对才能折'], [198.5, '挑战'], [221, '记住口诀'], [236.9, '今天学会了']],
    liti: [[0, '开场'], [6.2, '先想一想'], [23, '今天学什么'], [33.6, '分一分'], [106.4, '数一数'], [168, '展开看'], [228, '挑战'], [250.8, '记住口诀'], [269.9, '今天学会了']],
    shutu: [[0, '开场'], [5.7, '先想一想'], [20, '今天学什么'], [34.2, '第一招 · 做标记、按顺序'], [80.5, '第二招 · 打枪法'], [125.2, '第三招 · 编号、按块数分类'], [199.4, '挑战'], [225.2, '记住口诀'], [240.4, '今天学会了']],
    shutu2: [[0, '开场'], [7.1, '先想一想'], [22.4, '今天学什么'], [35.3, '方法'], [77.3, '陷阱一'], [119.7, '陷阱二'], [163.2, '挑战'], [187.5, '记住口诀'], [201.4, '今天学会了']],
  })

  /* 有封面图的课（aoshu/<文件名>.jpg） */
  var POSTER = Object.freeze({
    dengliang: true,
    chongdie: true,
    meiju: true,
    fendui: true,
    kongping: true,
    huochai: true,
    jiange: true,
    paidui: true,
    xianjing: true,
    fenzu: true,
    hebubian: true,
    bichang: true,
    bizhong: true,
    zhongbiao: true,
    zhongbiao2: true,
    duichen: true,
    jingzi: true,
    diefang: true,
    fanzhuan: true,
    woniu: true,
    jiangebc: true,
    renxian: true,
    renjiao: true,
    sanjiao: true,
    sibian: true,
    yiduobushao: true,
    shudufa: true,
    qiefang: true,
    zhengfang: true,
    liti: true,
    shutu: true,
    shutu2: true,
  })

  function has(obj, id) {
    return Object.prototype.hasOwnProperty.call(obj, id)
  }

  /* 有视频返回 { src, dur, poster, chapters }（没封面时 poster 为空串、没章节时 chapters 为空数组），没有返回 null。
     hasOwnProperty：别让 'toString' 这类名字查到原型链上 */
  function of(id) {
    if (!has(LIST, id)) return null
    var f = has(FILE, id) ? FILE[id] : id
    return { src: MP4 + f + '.mp4', dur: LIST[id], poster: has(POSTER, id) ? BASE + f + '.jpg' : '', chapters: has(CHAPTERS, f) ? CHAPTERS[f] : [] }
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.aoshuVideos = { list: LIST, posters: POSTER, files: FILE, chapters: CHAPTERS, of: of }
})(typeof window !== 'undefined' ? window : globalThis)
