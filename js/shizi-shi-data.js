/**
 * 统编版课本里要背的古诗（写字页「古诗」页签用），2026-11-30 照国家中小学智慧教育平台的课本逐页看图录入。
 *
 *   二上（rj2a）：课文 7 登鹳雀楼、望庐山瀑布（39～40 页）；课文 18 江雪、敕勒歌（81～82 页）；
 *                 日积月累 梅花（园地一，12 页）、小儿垂钓（园地三，37 页）、夜宿山寺（园地七，93 页）。
 *   二下（rj2b）：课文 1 咏柳、村居（1～2 页）；课文 14 绝句、晓出净慈寺送林子方（69～70 页）；
 *                 日积月累 赋得古原草送别（节选）（园地一，12 页）、悯农（其一）（园地七，98 页）。
 *   数九歌、二十四节气歌是歌谣，名言警句不是诗，都不收。
 *
 * 一首诗：{ at: 课号（同 js/shizi-rj-data.js）, t: 题目, sub: 节选 / 其一, dyn: 朝代, by: 作者, lines: […], py: […] }
 * py 和 lines 一行对一行，每个汉字一个音节、空格分开（标点不算）；课本没注音的字写「-」——
 * 二上全文注音，二下只给生字注音，照书印。
 */
;(function (root) {
  'use strict'
  var BOOKS = {
    rj2a: [
      { at: '语文园地一', t: '梅花', dyn: '宋', by: '王安石',
        lines: ['墙角数枝梅，', '凌寒独自开。', '遥知不是雪，', '为有暗香来。'],
        py: ['qiáng jiǎo shù zhī méi', 'líng hán dú zì kāi', 'yáo zhī bú shì xuě', 'wèi yǒu àn xiāng lái'] },
      { at: '语文园地三', t: '小儿垂钓', dyn: '唐', by: '胡令能',
        lines: ['蓬头稚子学垂纶，', '侧坐莓苔草映身。', '路人借问遥招手，', '怕得鱼惊不应人。'],
        py: ['péng tóu zhì zǐ xué chuí lún', 'cè zuò méi tái cǎo yìng shēn', 'lù rén jiè wèn yáo zhāo shǒu', 'pà dé yú jīng bú yìng rén'] },
      { at: '课文 7', t: '登鹳雀楼', dyn: '唐', by: '王之涣',
        lines: ['白日依山尽，', '黄河入海流。', '欲穷千里目，', '更上一层楼。'],
        py: ['bái rì yī shān jìn', 'huáng hé rù hǎi liú', 'yù qióng qiān lǐ mù', 'gèng shàng yì céng lóu'] },
      { at: '课文 7', t: '望庐山瀑布', dyn: '唐', by: '李白',
        lines: ['日照香炉生紫烟，', '遥看瀑布挂前川。', '飞流直下三千尺，', '疑是银河落九天。'],
        py: ['rì zhào xiāng lú shēng zǐ yān', 'yáo kàn pù bù guà qián chuān', 'fēi liú zhí xià sān qiān chǐ', 'yí shì yín hé luò jiǔ tiān'] },
      { at: '课文 18', t: '江雪', dyn: '唐', by: '柳宗元',
        lines: ['千山鸟飞绝，', '万径人踪灭。', '孤舟蓑笠翁，', '独钓寒江雪。'],
        py: ['qiān shān niǎo fēi jué', 'wàn jìng rén zōng miè', 'gū zhōu suō lì wēng', 'dú diào hán jiāng xuě'] },
      { at: '课文 18', t: '敕勒歌', dyn: '北朝', by: '民歌',
        lines: ['敕勒川，阴山下，', '天似穹庐，笼盖四野。', '天苍苍，野茫茫，', '风吹草低见牛羊。'],
        py: ['chì lè chuān yīn shān xià', 'tiān sì qióng lú lǒng gài sì yě', 'tiān cāng cāng yě máng máng', 'fēng chuī cǎo dī xiàn niú yáng'] },
      { at: '语文园地七', t: '夜宿山寺', dyn: '唐', by: '李白',
        lines: ['危楼高百尺，', '手可摘星辰。', '不敢高声语，', '恐惊天上人。'],
        py: ['wēi lóu gāo bǎi chǐ', 'shǒu kě zhāi xīng chén', 'bù gǎn gāo shēng yǔ', 'kǒng jīng tiān shàng rén'] }
    ],
    rj2b: [
      { at: '课文 1', t: '咏柳', dyn: '唐', by: '贺知章',
        lines: ['碧玉妆成一树高，', '万条垂下绿丝绦。', '不知细叶谁裁出，', '二月春风似剪刀。'],
        py: ['- - zhuāng - - - -', '- - - - - sī tāo', '- - - - - cái -', '- - - - - jiǎn -'] },
      { at: '课文 1', t: '村居', dyn: '清', by: '高鼎',
        lines: ['草长莺飞二月天，', '拂堤杨柳醉春烟。', '儿童散学归来早，', '忙趁东风放纸鸢。'],
        py: ['- - yīng - - - -', 'fú dī - - zuì - -', '- - - - - - -', '- chèn - - - - yuān'] },
      { at: '语文园地一', t: '赋得古原草送别', sub: '节选', dyn: '唐', by: '白居易',
        lines: ['离离原上草，', '一岁一枯荣。', '野火烧不尽，', '春风吹又生。'],
        py: ['- - - - -', '- - - - -', '- - - - -', '- - - - -'] },
      { at: '课文 14', t: '绝句', dyn: '唐', by: '杜甫',
        lines: ['两个黄鹂鸣翠柳，', '一行白鹭上青天。', '窗含西岭千秋雪，', '门泊东吴万里船。'],
        py: ['- - - lí míng - -', '- - - lù - - -', '- hán - lǐng - - -', '- bó - - - - -'] },
      { at: '课文 14', t: '晓出净慈寺送林子方', dyn: '宋', by: '杨万里',
        lines: ['毕竟西湖六月中，', '风光不与四时同。', '接天莲叶无穷碧，', '映日荷花别样红。'],
        py: ['bì jìng - - - - -', '- - - - - - -', '- - - - - - -', '- - - - - - -'] },
      { at: '语文园地七', t: '悯农', sub: '其一', dyn: '唐', by: '李绅',
        lines: ['春种一粒粟，', '秋收万颗子。', '四海无闲田，', '农夫犹饿死。'],
        py: ['- - - - sù', '- - - - -', '- - - - -', '- - yóu - -'] }
    ]
  }
  var api = { BOOKS: BOOKS }
  root.SumSum = root.SumSum || {}
  root.SumSum.shiziShiData = api
  if (typeof module === 'object' && module.exports) module.exports = api
})(typeof window !== 'undefined' ? window : globalThis)
