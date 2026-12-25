;(function (root) {
  'use strict'

  // Use spaces between syllables on early reading worksheets.
  // 2026-12-08 末尾补了 21 个只用前 7 课字母的词（爬坡…紫色）：拼音每日卷按课出词，前几课原来只有两三个词可用
  // 2026-12-25 拼音改版又补了 315 个（努力 起），按新的 7 课每课都够换题；前两课两字词少，用单字补。每个词的读音用 pypinyin 核过，轻声照《现代汉语词典》
  const text = `
小猫 xiǎo māo
大米 dà mǐ
白云 bái yún
开门 kāi mén
火车 huǒ chē
书包 shū bāo
爸爸 bà ba
妈妈 mā ma
哥哥 gē ge
姐姐 jiě jie
弟弟 dì di
妹妹 mèi mei
爷爷 yé ye
奶奶 nǎi nai
外公 wài gōng
外婆 wài pó
叔叔 shū shu
阿姨 ā yí
老师 lǎo shī
学生 xué sheng
同学 tóng xué
朋友 péng you
孩子 hái zi
男孩 nán hái
女孩 nǚ hái
小狗 xiǎo gǒu
小鸡 xiǎo jī
小鸭 xiǎo yā
小兔 xiǎo tù
小羊 xiǎo yáng
小鱼 xiǎo yú
小鸟 xiǎo niǎo
白鹅 bái é
黄牛 huáng niú
花猫 huā māo
公鸡 gōng jī
山羊 shān yáng
小马 xiǎo mǎ
白马 bái mǎ
老虎 lǎo hǔ
大象 dà xiàng
熊猫 xióng māo
猴子 hóu zi
兔子 tù zi
松鼠 sōng shǔ
青蛙 qīng wā
乌龟 wū guī
蝴蝶 hú dié
蜜蜂 mì fēng
蜻蜓 qīng tíng
蚂蚁 mǎ yǐ
燕子 yàn zi
小草 xiǎo cǎo
小花 xiǎo huā
红花 hóng huā
大树 dà shù
绿叶 lǜ yè
竹子 zhú zi
荷叶 hé yè
果树 guǒ shù
花朵 huā duǒ
树叶 shù yè
森林 sēn lín
高山 gāo shān
小河 xiǎo hé
海水 hǎi shuǐ
沙滩 shā tān
石头 shí tou
泥土 ní tǔ
草地 cǎo dì
天空 tiān kōng
蓝天 lán tiān
太阳 tài yáng
月亮 yuè liang
星星 xīng xing
彩虹 cǎi hóng
下雨 xià yǔ
下雪 xià xuě
刮风 guā fēng
闪电 shǎn diàn
天气 tiān qì
春天 chūn tiān
夏天 xià tiān
秋天 qiū tiān
冬天 dōng tiān
早上 zǎo shang
中午 zhōng wǔ
晚上 wǎn shang
今天 jīn tiān
明天 míng tiān
昨天 zuó tiān
现在 xiàn zài
上午 shàng wǔ
下午 xià wǔ
生日 shēng rì
新年 xīn nián
水果 shuǐ guǒ
苹果 píng guǒ
香蕉 xiāng jiāo
西瓜 xī guā
橘子 jú zi
葡萄 pú tao
桃子 táo zi
草莓 cǎo méi
青菜 qīng cài
豆腐 dòu fu
白菜 bái cài
黄瓜 huáng guā
南瓜 nán guā
玉米 yù mǐ
米饭 mǐ fàn
面条 miàn tiáo
包子 bāo zi
饺子 jiǎo zi
豆浆 dòu jiāng
牛奶 niú nǎi
鸡蛋 jī dàn
面包 miàn bāo
蛋糕 dàn gāo
白糖 bái táng
喝水 hē shuǐ
吃饭 chī fàn
早饭 zǎo fàn
午饭 wǔ fàn
晚饭 wǎn fàn
水杯 shuǐ bēi
筷子 kuài zi
勺子 sháo zi
盘子 pán zi
饭碗 fàn wǎn
桌子 zhuō zi
椅子 yǐ zi
窗户 chuāng hu
大门 dà mén
房子 fáng zi
屋子 wū zi
客厅 kè tīng
厨房 chú fáng
小床 xiǎo chuáng
枕头 zhěn tou
被子 bèi zi
衣服 yī fu
裤子 kù zi
裙子 qún zi
袜子 wà zi
帽子 mào zi
手套 shǒu tào
围巾 wéi jīn
雨衣 yǔ yī
雨伞 yǔ sǎn
眼睛 yǎn jing
耳朵 ěr duo
鼻子 bí zi
嘴巴 zuǐ ba
牙齿 yá chǐ
脸蛋 liǎn dàn
小手 xiǎo shǒu
小脚 xiǎo jiǎo
左手 zuǒ shǒu
右手 yòu shǒu
学校 xué xiào
教室 jiào shì
黑板 hēi bǎn
粉笔 fěn bǐ
铅笔 qiān bǐ
橡皮 xiàng pí
尺子 chǐ zi
本子 běn zi
纸张 zhǐ zhāng
课本 kè běn
语文 yǔ wén
数学 shù xué
写字 xiě zì
读书 dú shū
画画 huà huà
唱歌 chàng gē
跳舞 tiào wǔ
跑步 pǎo bù
跳绳 tiào shéng
拍球 pāi qiú
足球 zú qiú
篮球 lán qiú
游戏 yóu xì
玩具 wán jù
积木 jī mù
风筝 fēng zheng
皮球 pí qiú
木马 mù mǎ
故事 gù shi
笑话 xiào hua
汽车 qì chē
地铁 dì tiě
飞机 fēi jī
轮船 lún chuán
车站 chē zhàn
马路 mǎ lù
小路 xiǎo lù
路灯 lù dēng
公园 gōng yuán
花园 huā yuán
医院 yī yuàn
商店 shāng diàn
超市 chāo shì
回家 huí jiā
起床 qǐ chuáng
睡觉 shuì jiào
刷牙 shuā yá
洗脸 xǐ liǎn
洗手 xǐ shǒu
关门 guān mén
上学 shàng xué
放学 fàng xué
谢谢 xiè xie
再见 zài jiàn
你好 nǐ hǎo
爬坡 pá pō
父母 fù mǔ
瀑布 pù bù
魔法 mó fǎ
婆婆 pó po
土地 tǔ dì
地图 dì tú
大路 dà lù
那里 nà lǐ
喇叭 lǎ ba
河马 hé mǎ
葫芦 hú lu
姑姑 gū gu
可乐 kě lè
骑马 qí mǎ
菊花 jú huā
大虾 dà xiā
大家 dà jiā
自己 zì jǐ
丝瓜 sī guā
紫色 zǐ sè
努力 nǔ lì
皮肤 pí fū
肚皮 dù pí
迷路 mí lù
铺路 pū lù
秘密 mì mì
大地 dà dì
徒弟 tú dì
绿地 lǜ dì
母鹿 mǔ lù
体力 tǐ lì
笔墨 bǐ mò
笔 bǐ
他 tā
八 bā
爬 pá
怕 pà
木 mù
拿 ná
你 nǐ
女 nǚ
梨 lí
鹿 lù
鹅 é
打 dǎ
大鼓 dà gǔ
打鼓 dǎ gǔ
苦瓜 kǔ guā
国旗 guó qí
火把 huǒ bǎ
大火 dà huǒ
客气 kè qi
下棋 xià qí
玻璃 bō li
菠萝 bō luó
萝卜 luó bo
骆驼 luò tuo
糯米 nuò mǐ
拖把 tuō bǎ
机器 jī qì
打气 dǎ qì
歌曲 gē qǔ
顾客 gù kè
刻苦 kè kǔ
复习 fù xí
过河 guò hé
过去 guò qù
国画 guó huà
画笔 huà bǐ
许多 xǔ duō
下课 xià kè
加法 jiā fǎ
母鸡 mǔ jī
花布 huā bù
糊涂 hú tu
可以 kě yǐ
河 hé
鸡 jī
七 qī
去 qù
花 huā
火 huǒ
家 jiā
果 guǒ
哭 kū
喝 hē
洗 xǐ
课 kè
骑 qí
蜘蛛 zhī zhū
狮子 shī zi
柿子 shì zi
梳子 shū zi
沙子 shā zi
鸭子 yā zi
茶壶 chá hú
喝茶 hē chá
宿舍 sù shè
做题 zuò tí
出去 chū qù
骑车 qí chē
知识 zhī shi
数字 shù zì
识字 shí zì
日子 rì zi
沙发 shā fā
果汁 guǒ zhī
瓜子 guā zǐ
除法 chú fǎ
武术 wǔ shù
五十 wǔ shí
四十 sì shí
大雨 dà yǔ
鲤鱼 lǐ yú
鳄鱼 è yú
乌鸦 wū yā
娃娃 wá wa
书桌 shū zhuō
礼物 lǐ wù
植物 zhí wù
食物 shí wù
字 zì
四 sì
十 shí
吃 chī
书 shū
日 rì
雨 yǔ
鱼 yú
我 wǒ
车 chē
树 shù
海鸥 hǎi ōu
蝌蚪 kē dǒu
喜鹊 xǐ què
麻雀 má què
海豹 hǎi bào
蜗牛 wō niú
水牛 shuǐ niú
黑猫 hēi māo
雪花 xuě huā
雪球 xuě qiú
月牙 yuè yá
火苗 huǒ miáo
麦苗 mài miáo
辣椒 là jiāo
土豆 tǔ dòu
豆角 dòu jiǎo
石榴 shí liu
海带 hǎi dài
毛衣 máo yī
皮鞋 pí xié
口袋 kǒu dai
手表 shǒu biǎo
牙刷 yá shuā
钥匙 yào shi
报纸 bào zhǐ
贝壳 bèi ké
宝贝 bǎo bèi
小孩 xiǎo hái
大海 dà hǎi
跳高 tiào gāo
赛跑 sài pǎo
排队 pái duì
比赛 bǐ sài
学习 xué xí
作业 zuò yè
开学 kāi xué
校车 xiào chē
打扫 dǎ sǎo
洗澡 xǐ zǎo
回来 huí lái
快乐 kuài lè
奇怪 qí guài
淘气 táo qì
节日 jié rì
小桥 xiǎo qiáo
楼梯 lóu tī
高楼 gāo lóu
街道 jiē dào
礼貌 lǐ mào
邮票 yóu piào
咳嗽 ké sou
发烧 fā shāo
吃药 chī yào
飞快 fēi kuài
雪白 xuě bái
月 yuè
水 shuǐ
牛 niú
鸟 niǎo
狗 gǒu
耳 ěr
手 shǒu
人民 rén mín
云朵 yún duǒ
圆圈 yuán quān
团圆 tuán yuán
大山 dà shān
火山 huǒ shān
山坡 shān pō
田野 tián yě
竹笋 zhú sǔn
树根 shù gēn
树林 shù lín
花瓣 huā bàn
白天 bái tiān
夜晚 yè wǎn
今年 jīn nián
去年 qù nián
每天 měi tiān
早晨 zǎo chén
音乐 yīn yuè
电脑 diàn nǎo
电视 diàn shì
电话 diàn huà
饭店 fàn diàn
面粉 miàn fěn
酸奶 suān nǎi
大蒜 dà suàn
客人 kè rén
大人 dà rén
老人 lǎo rén
军人 jūn rén
亲人 qīn rén
父亲 fù qīn
母亲 mǔ qīn
开心 kāi xīn
小心 xiǎo xīn
认真 rèn zhēn
简单 jiǎn dān
温暖 wēn nuǎn
安全 ān quán
危险 wēi xiǎn
飞船 fēi chuán
帆船 fān chuán
轮子 lún zi
看见 kàn jiàn
认识 rèn shi
问题 wèn tí
书本 shū běn
图案 tú àn
剪刀 jiǎn dāo
门口 mén kǒu
身体 shēn tǐ
嘴唇 zuǐ chún
毛巾 máo jīn
海边 hǎi biān
河边 hé biān
鲜花 xiān huā
海豚 hǎi tún
大雁 dà yàn
山 shān
门 mén
云 yún
人 rén
船 chuán
三 sān
天 tiān
东方 dōng fāng
阳光 yáng guāng
春风 chūn fēng
大风 dà fēng
江河 jiāng hé
海洋 hǎi yáng
冰雪 bīng xuě
池塘 chí táng
山洞 shān dòng
草丛 cǎo cóng
松树 sōng shù
梧桐 wú tóng
杨树 yáng shù
种子 zhǒng zi
洋葱 yáng cōng
生姜 shēng jiāng
红枣 hóng zǎo
柠檬 níng méng
糖果 táng guǒ
蜂蜜 fēng mì
鸡汤 jī tāng
螃蟹 páng xiè
毛毛虫 máo mao chóng
萤火虫 yíng huǒ chóng
老鹰 lǎo yīng
恐龙 kǒng lóng
灰狼 huī láng
长颈鹿 cháng jǐng lù
绵羊 mián yáng
动物 dòng wù
虫子 chóng zi
孔雀 kǒng què
英雄 yīng xióng
警察 jǐng chá
医生 yī shēng
农民 nóng mín
工人 gōng rén
校长 xiào zhǎng
同桌 tóng zhuō
操场 cāo chǎng
广场 guǎng chǎng
城市 chéng shì
电影 diàn yǐng
电灯 diàn dēng
台灯 tái dēng
红灯 hóng dēng
绿灯 lǜ dēng
灯笼 dēng long
风车 fēng chē
闹钟 nào zhōng
镜子 jìng zi
瓶子 píng zi
箱子 xiāng zi
书房 shū fáng
窗台 chuāng tái
肩膀 jiān bǎng
眼镜 yǎn jìng
运动 yùn dòng
游泳 yóu yǒng
帮忙 bāng máng
聪明 cōng ming
高兴 gāo xìng
勇敢 yǒng gǎn
安静 ān jìng
干净 gān jìng
明亮 míng liàng
空气 kōng qì
生气 shēng qì
中间 zhōng jiān
风 fēng
红 hóng
灯 dēng
虫 chóng
羊 yáng
龙 lóng
冷 lěng
`
  root.SumSum = root.SumSum || {}
  root.SumSum.pinyinWords = text.trim().split('\n').map(line => {
    const [hanzi, ...pinyin] = line.split(' ')
    return { hanzi, pinyin: pinyin.join(' ') }
  })
})(typeof window !== 'undefined' ? window : globalThis)
