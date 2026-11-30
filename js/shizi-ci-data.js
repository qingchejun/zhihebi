/**
 * 统编版课本「词语表」（看拼音写词语用），2026-11-30 照国家中小学智慧教育平台的课本逐页看图录入。
 *
 *   二上（rj2a）：书末词语表 116～118 页，共 236 个词（书上印的数）；课文 7、18 是古诗，没有词。
 *   二下（rj2b）：书末词语表 120～122 页，共 240 个词；课文 1、14 是古诗，没有词。
 *   tools/check-shizi.js 核对总数和每个词的音节数。
 *
 * 一课一行：[课号, '词=拼音|词=拼音…']。课号和 js/shizi-rj-data.js 的课号写法一样（课文 N、识字 N）。
 * 拼音：书上词语表没印，按课文里的读法定。一、不按变调标（课本注音的标法）；轻声只标《现代汉语词典》
 * 里必读轻声的词（孩子、星星、告诉、先生、窗户……），可轻可不轻的照原调；儿化写成 diǎnr。
 */
;(function (root) {
  'use strict'
  var BOOKS = {
    rj2a: [
      ['课文 1', '妈妈=mā ma|他们=tā men|看见=kàn jiàn|我们=wǒ men|哪里=nǎ li|那边=nà biān|雪白=xuě bái|过去=guò qù|孩子=hái zi|什么=shén me'],
      ['课文 2', '太阳=tài yáng|天空=tiān kōng|一起=yì qǐ|冬天=dōng tiān|花朵=huā duǒ|池子=chí zi|江河=jiāng hé|海洋=hǎi yáng|许多=xǔ duō|田地=tián dì|工作=gōng zuò|办法=bàn fǎ|你们=nǐ men'],
      ['课文 3', '如果=rú guǒ|已经=yǐ jīng|告别=gào bié|四海为家=sì hǎi wéi jiā|自己=zì jǐ|出发=chū fā|动物=dòng wù|胆子=dǎn zi|肚子=dù zi|那里=nà li|知识=zhī shi'],
      ['识字 1', '花园=huā yuán|飞鸟=fēi niǎo|红领巾=hóng lǐng jīn|欢笑=huān xiào'],
      ['识字 2', '杨树=yáng shù|树叶=shù yè|松柏=sōng bǎi|化石=huà shí|开花=kāi huā'],
      ['识字 3', '拍手=pāi shǒu|世界=shì jiè|云彩=yún cai|丛林=cóng lín|竹林=zhú lín|朋友=péng you|保护=bǎo hù'],
      ['识字 4', '四季=sì jì|春风=chūn fēng|农事=nóng shì|月光=yuè guāng|身体=shēn tǐ|辛苦=xīn kǔ|心里=xīn li|大家=dà jiā'],
      ['课文 4', '天上=tiān shàng|美丽=měi lì|爸爸=bà ba|下来=xià lái|不用=bú yòng|高兴=gāo xìng|哥哥=gē ge|秋千=qiū qiān|彩云=cǎi yún'],
      ['课文 5', '宝贝=bǎo bèi|干活=gàn huó|回来=huí lái|一些=yì xiē|天气=tiān qì|欢快=huān kuài|它们=tā men|告诉=gào su|名字=míng zi|出门=chū mén'],
      ['课文 6', '星星=xīng xing|晚上=wǎn shang|无数=wú shù|奶奶=nǎi nai|中间=zhōng jiān|总是=zǒng shì|爷爷=yé ye|北边=běi biān|勺子=sháo zi|转动=zhuàn dòng|这个=zhè ge|后来=hòu lái'],
      ['课文 8', '那些=nà xiē|山顶=shān dǐng|山头=shān tóu|云海=yún hǎi|仙人=xiān rén|前方=qián fāng|仙女=xiān nǚ'],
      ['课文 9', '山区=shān qū|群山=qún shān|树木=shù mù|灯光=dēng guāng|中午=zhōng wǔ|眼前=yǎn qián|细雨=xì yǔ|风光=fēng guāng|中外=zhōng wài'],
      ['课文 10', '地方=dì fang|水果=shuǐ guǒ|月份=yuè fèn|枝叶=zhī yè|五光十色=wǔ guāng shí sè|好客=hào kè|老乡=lǎo xiāng|有的=yǒu de|城市=chéng shì|空气=kōng qì|水分=shuǐ fèn|这里=zhè li|味道=wèi dào|有名=yǒu míng'],
      ['课文 11', '坐井观天=zuò jǐng guān tiān|哪儿=nǎr|回答=huí dá|大话=dà huà|不过=bú guò|那么=nà me|抬头=tái tóu'],
      ['课文 12', '当作=dàng zuò|前面=qián miàn|面对面=miàn duì miàn|出去=chū qù|过冬=guò dōng|知道=zhī dào|赶快=gǎn kuài|正好=zhèng hǎo|明天=míng tiān|清早=qīng zǎo|好像=hǎo xiàng|一样=yí yàng|天亮=tiān liàng|出来=chū lái'],
      ['课文 13', '从前=cóng qián|以后=yǐ hòu|多么=duō me|那个=nà ge|叶子=yè zi|虫子=chóng zi|自言自语=zì yán zì yǔ|邻居=lín jū|奇怪=qí guài'],
      ['课文 14', '年代=nián dài|明亮=míng liàng|星星之火=xīng xīng zhī huǒ|中国=zhōng guó|胜利=shèng lì|道路=dào lù'],
      ['课文 15', '同志=tóng zhì|红军=hóng jūn|敌人=dí rén|生产=shēng chǎn|常常=cháng cháng|来回=lái huí|非常=fēi cháng|战士=zhàn shì|一块儿=yí kuàir|白天=bái tiān'],
      ['课文 16', '难忘=nán wàng|火红=huǒ hóng|人民=rén mín|因为=yīn wèi|总理=zǒng lǐ|人们=rén men|四面八方=sì miàn bā fāng|为了=wèi le|人群=rén qún|欢乐=huān lè|开心=kāi xīn'],
      ['课文 17', '由于=yóu yú|年轻=nián qīng|共产党员=gòng chǎn dǎng yuán|共产党=gòng chǎn dǎng|现在=xiàn zài|一点儿=yì diǎnr|消息=xiāo xi'],
      ['课文 19', '于是=yú shì|无论=wú lùn|船只=chuán zhī|同时=tóng shí|行人=xíng rén|一切=yí qiè|上空=shàng kōng|看来=kàn lái|不久=bù jiǔ|路上=lù shang|出现=chū xiàn|散步=sàn bù|消失=xiāo shī'],
      ['课文 20', '空地=kòng dì|伙伴=huǒ bàn|唱歌=chàng gē|回家=huí jiā|一会儿=yí huìr|着火=zháo huǒ|火星=huǒ xīng|一边=yì biān|连忙=lián máng|树林=shù lín|水汽=shuǐ qì|白云=bái yún'],
      ['课文 21', '果子=guǒ zi|木工=mù gōng|身边=shēn biān|仔细=zǐ xì|能干=néng gàn|椅子=yǐ zi|怎么=zěn me|自信=zì xìn|从来=cóng lái|这么=zhè me'],
      ['课文 22', '上面=shàng miàn|快乐=kuài lè|可是=kě shì|难过=nán guò|但是=dàn shì|和好=hé hǎo'],
      ['课文 23', '眼泪=yǎn lèi|水花=shuǐ huā|青草=qīng cǎo|游戏=yóu xì|只有=zhǐ yǒu|可爱=kě ài|可以=kě yǐ|多少=duō shǎo|咱们=zán men|田野=tián yě|大地=dà dì|远方=yuǎn fāng']
    ],
    rj2b: [
      ['课文 2', '春天=chūn tiān|寻找=xún zhǎo|眉毛=méi mao|野花=yě huā|柳枝=liǔ zhī|桃花=táo huā'],
      ['课文 3', '鲜花=xiān huā|先生=xiān sheng|原来=yuán lái|大叔=dà shū|太太=tài tai|做客=zuò kè|正巧=zhèng qiǎo|惊奇=jīng qí|快活=kuài huo|美好=měi hǎo|礼物=lǐ wù'],
      ['课文 4', '植树=zhí shù|碧空如洗=bì kōng rú xǐ|万里无云=wàn lǐ wú yún|格外=gé wài|引人注目=yǐn rén zhù mù|休息=xiū xi|小心=xiǎo xīn|笔直=bǐ zhí'],
      ['课文 5', '雷锋=léi fēng|叔叔=shū shu|昨天=zuó tiān|温暖=wēn nuǎn|爱心=ài xīn'],
      ['课文 6', '好奇=hào qí|也许=yě xǔ|桌子=zhuō zi|平时=píng shí|难道=nán dào|平常=píng cháng|农民=nóng mín|加工=jiā gōng|农具=nóng jù|甜菜=tián cài|工具=gōng jù|劳动=láo dòng|经过=jīng guò|应该=yīng gāi'],
      ['课文 7', '弱小=ruò xiǎo|周末=zhōu mò|父母=fù mǔ|吸引=xī yǐn|芬芳=fēn fāng|背包=bēi bāo|雨衣=yǔ yī|为什么=wèi shén me|勇敢=yǒng gǎn'],
      ['识字 1', '神州=shén zhōu|中华=zhōng huá|山川=shān chuān|长江=cháng jiāng|长城=cháng chéng|民族=mín zú|情谊=qíng yì'],
      ['识字 2', '传统=chuán tǒng|节日=jié rì|春节=chūn jié|花灯=huā dēng|清明节=qīng míng jié|先人=xiān rén|龙舟=lóng zhōu|中秋=zhōng qiū|转眼=zhuǎn yǎn|团圆=tuán yuán'],
      ['识字 3', '故事=gù shi|生活=shēng huó|甲骨文=jiǎ gǔ wén|样子=yàng zi|钱币=qián bì|钱财=qián cái|有关=yǒu guān'],
      ['识字 4', '美食=měi shí|茄子=qié zi|烤鸭=kǎo yā|水煮鱼=shuǐ zhǔ yú|羊肉=yáng ròu|蛋炒饭=dàn chǎo fàn'],
      ['课文 8', '彩色=cǎi sè|铅笔盒=qiān bǐ hé|森林=sēn lín|雪松=xuě sōng|歌声=gē shēng|苹果=píng guǒ|精灵=jīng líng|季节=jì jié|流动=liú dòng'],
      ['课文 9', '出色=chū sè|妹妹=mèi mei|碧绿=bì lǜ|波纹=bō wén|恋恋不舍=liàn liàn bù shě|柳树=liǔ shù|枝条=zhī tiáo|不时=bù shí'],
      ['课文 10', '绿色=lǜ sè|一直=yì zhí|说话=shuō huà|童话=tóng huà|阿姨=ā yí|发现=fā xiàn|弟弟=dì di|发明=fā míng|拼音=pīn yīn|字母=zì mǔ|上升=shàng shēng'],
      ['课文 11', '亡羊补牢=wáng yáng bǔ láo|劝告=quàn gào|禾苗=hé miáo|力气=lì qi|明白=míng bai'],
      ['课文 12', '杨桃=yáng táo|图画=tú huà|讲桌=jiǎng zhuō|座位=zuò wèi|教室=jiào shì|老老实实=lǎo lao shí shí|时候=shí hou|哈哈大笑=hā hā dà xiào|五角星=wǔ jiǎo xīng|画纸=huà zhǐ|神情=shén qíng'],
      ['课文 13', '愿意=yuàn yì|飞快=fēi kuài|为难=wéi nán|伯伯=bó bo|立刻=lì kè|突然=tū rán|吃惊=chī jīng|认真=rèn zhēn|难为情=nán wéi qíng'],
      ['课文 15', '雷雨=léi yǔ|乌云=wū yún|黑沉沉=hēi chén chén|闪电=shǎn diàn|雷声=léi shēng|窗户=chuāng hu|清新=qīng xīn|迎面=yíng miàn'],
      ['课文 16', '野外=yě wài|天然=tiān rán|指南针=zhǐ nán zhēn|帮助=bāng zhù|方向=fāng xiàng|忠实=zhōng shí|向导=xiàng dǎo|指点=zhǐ diǎn|北极星=běi jí xīng|永远=yǒng yuǎn|黑夜=hēi yè|帮忙=bāng máng|特别=tè bié|积雪=jī xuě'],
      ['课文 17', '航天员=háng tiān yuán|宇宙飞船=yǔ zhòu fēi chuán|空间站=kōng jiān zhàn|活动=huó dòng|主要=zhǔ yào|方便=fāng biàn|直接=zhí jiē|浴桶=yù tǒng|清理=qīng lǐ|实在=shí zài|通常=tōng cháng'],
      ['课文 18', '大象=dà xiàng|耳朵=ěr duo|扇子=shàn zi|似的=shì de|慢慢=màn màn|遇到=yù dào|一定=yí dìng|每天=měi tiān|睡觉=shuì jiào|经常=jīng cháng|人家=rén jia'],
      ['课文 19', '决定=jué dìng|商店=shāng diàn|河马=hé mǎ|工夫=gōng fu|终于=zhōng yú|星期=xīng qī'],
      ['课文 20', '青蛙=qīng wā|野鸭=yě yā|泉水=quán shuǐ|花丛=huā cóng|尽情=jìn qíng|游泳=yóu yǒng'],
      ['课文 21', '新奇=xīn qí|目光=mù guāng|到处=dào chù|仿佛=fǎng fú|周游=zhōu yóu|任何=rèn hé|事情=shì qing|纺织=fǎng zhī|怎样=zěn yàng|以前=yǐ qián|灵巧=líng qiǎo|色彩=sè cǎi|花纹=huā wén'],
      ['课文 22', '开始=kāi shǐ|光明=guāng míng|值日=zhí rì|决心=jué xīn|最后=zuì hòu|从此=cóng cǐ|欢唱=huān chàng|生机=shēng jī'],
      ['课文 23', '传说=chuán shuō|首领=shǒu lǐng|步行=bù xíng|忽然=hū rán|启发=qǐ fā|搬运=bān yùn|号召=hào zhào|民众=mín zhòng|自由=zì yóu|道理=dào lǐ|根本=gēn běn|果然=guǒ rán|提供=tí gōng|便利=biàn lì'],
      ['课文 24', '洪水=hóng shuǐ|痛苦=tòng kǔ|百姓=bǎi xìng|必须=bì xū|反而=fǎn ér|仍然=réng rán|治服=zhì fú|继续=jì xù|采用=cǎi yòng|奔波=bēn bō|带领=dài lǐng|农业=nóng yè|安居乐业=ān jū lè yè']
    ]
  }
  var api = { BOOKS: BOOKS }
  root.SumSum = root.SumSum || {}
  root.SumSum.shiziCiData = api
  if (typeof module === 'object' && module.exports) module.exports = api
})(typeof window !== 'undefined' ? window : globalThis)
