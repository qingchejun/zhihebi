"""把统编版二年级下册「写字表」250 字追加进 js/shizi-xie-data.js（前几册的原样保留）。

输入（重新生成时按下面重新准备）：
  - 课本：国家中小学智慧教育平台《义务教育教科书 语文 二年级 下册》（根据 2022 年版课标修订，平台 2026-03 更新），
    每页图片公开：.../assets/0f93b83e-b3c2-4a5d-8acd-ea460ab962d4.t/zh-CN/<时间戳>/transcode/image/<页>.jpg
    书后第 117–119 页（图 122–124）「写字表」→ 下面 XIE（看图逐字录入，字数对上「共 250 个字」，没有一个和前几册写字表重复）。
  - 这册写字表不印拼音：读音取 cnchar.spell，多音字（56 个）按该课里的用法逐个定在 PY——背着 bēi、结一个苹果 jiē、
    打打滚倒挺舒服 dào、扇 shān、教拼音 jiāo、舍不得 shě 等。
  - 笔画图形与笔顺：npm hanzi-writer-data@2.0.1；笔画名称：npm cnchar@3.2.6 + cnchar-order@3.2.6（/tmp/xie-in/names-2b.json）。
    两个候选的笔画（87 字）照二上的规则定（见 tools/build-xie-data-2a.py），这册另有：西里的是真竖弯（洒）、⻗是横钩（雷、需）、
    几（铅、搬）是横折弯；敢的第一笔、蛋的第一笔规则说不准，按笔画形状定（敢横撇、蛋横钩）。
两个来源的笔画数逐字核对一致。
"""
import json, re

XIE = [('课文 1','诗碧妆绿丝剪童归'),
 ('课文 2','冲寻眉吐闻柳荡桃'),
 ('课文 3','鲜原叔通巧惊礼'),
 ('课文 4','邓植格引注满'),
 ('语文园地一','剧场'),
 ('课文 5','雷锋昨背洒汗温暖'),
 ('课文 6','桌尝买具甘汁甜菜劳应'),
 ('课文 7','弱周末母吸芬芳递勇敢'),
 ('语文园地二','程术服务'),
 ('识字 1','神州华各族情谊齐'),
 ('识字 2','传统贴街扫龙艾全团真'),
 ('识字 3','甲骨觉品钱币与财'),
 ('识字 4','食茄烤鸭煮鸡蛋饭'),
 ('语文园地三','辣乎'),
 ('课文 8','梦硬铅盒森结苹精灵流'),
 ('课文 9','匹妹波纹恋舍求奔'),
 ('课文 10','旁阿姨弟便教拼音'),
 ('语文园地四','坦克'),
 ('课文 11','亡补牢劝丢助坏死'),
 ('课文 12','室排而实候班哈举'),
 ('课文 13','愿意麦伯刻突然掉'),
 ('语文园地五','商厦洞穴'),
 ('课文 14','窗含岭泊吴净莲映'),
 ('课文 15','乌黑沉压响新迎扑'),
 ('课文 16','指南针帮忠导永夜特积'),
 ('课文 17','航宇宙或浴桶'),
 ('语文园地六','馆所'),
 ('课文 18','扇慢遇定病睡根痛'),
 ('课文 19','店决需付夫终期'),
 ('课文 20','蛙卖搬倒泉砍破泳'),
 ('课文 21','仿佛并任何纺织迟'),
 ('语文园地七','校内'),
 ('课文 22','射最始换值弓炎此'),
 ('课文 23','忽件启召众完却供'),
 ('课文 24','治洪姓带必须仍继续业'),
 ('语文园地八','灿烂')]

PY = dict(zip(list(''.join(c for _, c in XIE)), '''shī bì zhuāng lǜ sī jiǎn tóng guī chōng xún méi tǔ wén liǔ dàng táo xiān yuán shū tōng qiǎo jīng lǐ dèng zhí
gé yǐn zhù mǎn jù chǎng léi fēng zuó bēi sǎ hàn wēn nuǎn zhuō cháng mǎi jù gān zhī tián cài láo yīng ruò zhōu
mò mǔ xī fēn fāng dì yǒng gǎn chéng shù fú wù shén zhōu huá gè zú qíng yì qí chuán tǒng tiē jiē sǎo lóng ài
quán tuán zhēn jiǎ gǔ jué pǐn qián bì yǔ cái shí qié kǎo yā zhǔ jī dàn fàn là hū mèng yìng qiān hé sēn jiē
píng jīng líng liú pǐ mèi bō wén liàn shě qiú bēn páng ā yí dì biàn jiāo pīn yīn tǎn kè wáng bǔ láo quàn diū
zhù huài sǐ shì pái ér shí hòu bān hā jǔ yuàn yì mài bó kè tū rán diào shāng shà dòng xué chuāng hán lǐng bó
wú jìng lián yìng wū hēi chén yā xiǎng xīn yíng pū zhǐ nán zhēn bāng zhōng dǎo yǒng yè tè jī háng yǔ zhòu huò
yù tǒng guǎn suǒ shān màn yù dìng bìng shuì gēn tòng diàn jué xū fù fū zhōng qī wā mài bān dào quán kǎn pò
yǒng fǎng fú bìng rèn hé fǎng zhī chí xiào nèi shè zuì shǐ huàn zhí gōng yán cǐ hū jiàn qǐ zhào zhòng wán què
gōng zhì hóng xìng dài bì xū réng jì xù yè càn làn'''.split()))

HG, HP, XG, WG = '横钩', '横撇', '斜钩', '卧钩'
ZZ, HPW, HZZZG, HZW = '竖折', '横撇弯钩', '横折折折钩', '横折弯'
NAME_FIX = {
 '荡': {7: HZZZG}, '鲜': {2: HP}, '叔': {7: HP}, '通': {1: HP}, '礼': {2: HP}, '邓': {1: HP, 3: HPW}, '格': {6: HP},
 '场': {4: HZZZG}, '雷': {3: HG}, '锋': {7: HP}, '洒': {8: '竖弯'}, '暖': {12: HP}, '尝': {5: HG}, '买': {1: HG},
 '劳': {5: HG}, '母': {1: ZZ}, '勇': {1: HP}, '敢': {1: HP}, '服': {7: HP}, '务': {2: HP}, '神': {2: HP}, '各': {2: HP},
 '谊': {5: HG}, '传': {5: '竖折撇'}, '骨': {5: HG}, '觉': {5: HG}, '钱': {8: XG}, '鸡': {1: HP}, '蛋': {1: HG},
 '饭': {2: HG, 6: HP}, '梦': {10: HP}, '铅': {7: HZW}, '匹': {4: ZZ}, '波': {4: HG, 7: HP}, '恋': {8: WG}, '旁': {6: HG},
 '阿': {1: HPW}, '教': {5: HP}, '亡': {3: ZZ}, '补': {2: HP}, '牢': {3: HG}, '劝': {1: HP}, '死': {3: HP}, '室': {3: HG},
 '实': {3: HG}, '愿': {12: WG}, '意': {11: WG}, '麦': {6: HP}, '突': {3: HG}, '然': {2: HP}, '厦': {11: HP}, '穴': {3: HG},
 '窗': {3: HG, 10: HP}, '含': {4: HP}, '岭': {2: ZZ, 7: HP}, '净': {4: HP}, '沉': {5: HG}, '帮': {5: HPW}, '忠': {6: WG},
 '永': {3: HP}, '夜': {6: HP}, '宇': {3: HG}, '宙': {3: HG}, '或': {6: XG}, '桶': {5: HP}, '馆': {2: HG, 6: HG},
 '慢': {13: HP}, '定': {3: HG}, '痛': {6: HP}, '需': {3: HG}, '终': {5: HP}, '卖': {3: HG}, '搬': {11: HZW, 12: HP},
 '泉': {7: HP}, '砍': {7: HP}, '破': {6: HG, 9: HP}, '泳': {6: HP}, '最': {11: HP}, '换': {5: HP}, '忽': {6: WG},
 '完': {3: HG}, '带': {6: HG}, '必': {2: WG}, '仍': {3: HZZZG}, '继': {10: ZZ}, '续': {6: HG}, '灿': {6: ZZ},
}

assert len(PY) == 250, len(PY)
names = json.load(open('/tmp/xie-in/names-2b.json'))
path = 'js/shizi-xie-data.js'
src = open(path, encoding='utf-8').read()
m = re.search(r'var CHARS = (\{.*\})\n', src)
chars = json.loads(m.group(1))
added = 0
for ch, py in PY.items():
    if ch in chars:
        continue
    n = list(names[ch])
    for k, v in NAME_FIX.get(ch, {}).items():
        n[k - 1] = v
    fixed = NAME_FIX.get(ch, {})
    bad = [s for i, s in enumerate(n) if '|' in s or not s or (s == '竖弯' and (i + 1) not in fixed)]
    if bad:
        raise SystemExit('没定名：%s %s' % (ch, n))
    d = json.load(open('/tmp/xie-in/node_modules/hanzi-writer-data/%s.json' % ch))
    assert len(d['strokes']) == len(n) == len(d['medians']), ch
    chars[ch] = {'py': py, 'n': n, 's': d['strokes'], 'm': [[[round(x), round(y)] for x, y in mm] for mm in d['medians']]}
    added += 1
src = src[:m.start(1)] + json.dumps(chars, ensure_ascii=False, separators=(',', ':')) + src[m.end(1):]
src = src.replace('+ 二年级上册 250 字）', '+ 二年级上册 250 字 + 下册 250 字）')
src = src.replace('和 tools/build-xie-data-2a.py（二上）生成', '、tools/build-xie-data-2a.py（二上）和 tools/build-xie-data-2b.py（二下）生成')
open(path, 'w', encoding='utf-8').write(src)
print('ok', added, 'added,', len(chars), 'chars')
