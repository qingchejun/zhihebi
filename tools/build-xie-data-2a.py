"""把统编版二年级上册「写字表」250 字追加进 js/shizi-xie-data.js（一上、一下的原样保留）。

输入（重新生成时按下面重新准备）：
  - 课本：国家中小学智慧教育平台《义务教育教科书 语文 二年级 上册》（根据 2022 年版课标修订，平台 2026-08 更新），
    每页图片公开：.../assets/2ce8f153-7bff-4c97-b6db-9aac414fea19.t/zh-CN/<时间戳>/transcode/image/<页>.jpg
    书后第 113–115 页（图 118–120）「写字表」→ 下面 XIE 和 PY（看图逐字录入，字数对上「共 250 个字」）。
    果、年在一上写字表里已有（课本二上又列了一次），数据里已有的字不重复加。
  - 笔画图形与笔顺：npm hanzi-writer-data@2.0.1 → /tmp/xie-in/node_modules/hanzi-writer-data/<字>.json
  - 笔画名称：npm cnchar@3.2.6 + cnchar-order@3.2.6（/tmp/xie-in/names.js → /tmp/xie-in/names-2a.json，
    点2→点、横斜钩→横折弯钩）。cnchar 给两个候选的笔画（91 字）按课本叫法逐字定在 NAME_FIX：
    宀、冖、皮的第一笔、饣是横钩；又、夂、子、夕、ク是横撇；心字底是卧钩、戈和氏是斜钩；阝是横撇弯钩、乃是横折折折钩；
    cnchar 写「竖弯」的这册全是竖折（山、亡、母、区）。横撇 / 横钩又按笔画形状核过一遍（转折后那段的长短），只有饣两字形状像横撇，
    照一下「饱」的定法用横钩。
两个来源的笔画数逐字核对一致。
"""
import json, re

XIE = [('课文 1','两条哪宽那短孩成'),
 ('课文 2','升连起海洋许作法'),
 ('课文 3','如果已经别轻发胆肚识'),
 ('语文园地一','转夹'),
 ('识字 1','处块座园群队领'),
 ('识字 2','树之杨松柏化金桂'),
 ('识字 3','拍世界彩丛休朋友保护'),
 ('识字 4','季肥农事谷体辛苦初年'),
 ('语文园地二','丑诚'),
 ('课文 4','丽提吗圆哥秋挂啊'),
 ('课文 5','宝玩活些总给诉曲名香'),
 ('课文 6','数晚奶您爷很变勺张汉'),
 ('语文园地三','图泥铁环'),
 ('课文 7','依尽穷层照炉烟川直银'),
 ('课文 8','仙顶巨位闪狗形状'),
 ('课文 9','湖区胜岛弯现就外'),
 ('课文 10','份枝客城市孔钉味'),
 ('语文园地四','号丰'),
 ('课文 11','观呀答话抬能信'),
 ('课文 12','阵做冻第像冷冰亮'),
 ('课文 13','种棵以次想邻居吧奇怪'),
 ('语文园地五','货科'),
 ('课文 14','楼代穿视利路'),
 ('课文 15','同志军敌常非每战士戴'),
 ('课文 16','难忘民因理串裤令'),
 ('课文 17','反村由于员被声岁消息'),
 ('语文园地六','抄炒'),
 ('课文 18','绝灭舟独阴似野低'),
 ('课文 19','论船猫切该散步失'),
 ('课文 20','要伙伴歌得闭忙谁汽'),
 ('语文园地七','饥饿宁库'),
 ('课文 21','拿仔极送椅怎拉收接'),
 ('课文 22','纸抓线吵但受句哭'),
 ('课文 23','游戏爱呢跳咱'),
 ('语文园地八','狼蛇')]

PY = dict(zip(list(''.join(c for _, c in XIE)), '''liǎng tiáo nǎ kuān nà duǎn hái chéng shēng lián qǐ hǎi yáng xǔ zuò fǎ rú guǒ yǐ jīng bié qīng fā dǎn dù shí
zhuǎn jiā chù kuài zuò yuán qún duì lǐng shù zhī yáng sōng bǎi huà jīn guì pāi shì jiè cǎi cóng xiū péng yǒu
bǎo hù jì féi nóng shì gǔ tǐ xīn kǔ chū nián chǒu chéng lì tí ma yuán gē qiū guà a bǎo wán huó xiē zǒng gěi sù
qǔ míng xiāng shǔ wǎn nǎi nín yé hěn biàn sháo zhāng hàn tú ní tiě huán yī jìn qióng céng zhào lú yān chuān
zhí yín xiān dǐng jù wèi shǎn gǒu xíng zhuàng hú qū shèng dǎo wān xiàn jiù wài fèn zhī kè chéng shì kǒng dìng
wèi hào fēng guān ya dá huà tái néng xìn zhèn zuò dòng dì xiàng lěng bīng liàng zhòng kē yǐ cì xiǎng lín jū ba
qí guài huò kē lóu dài chuān shì lì lù tóng zhì jūn dí cháng fēi měi zhàn shì dài nán wàng mín yīn lǐ chuàn kù
lìng fǎn cūn yóu yú yuán bèi shēng suì xiāo xī chāo chǎo jué miè zhōu dú yīn sì yě dī lùn chuán māo qiè gāi
sàn bù shī yào huǒ bàn gē de bì máng shuí qì jī è níng kù ná zǐ jí sòng yǐ zěn lā shōu jiē zhǐ zhuā xiàn chǎo
dàn shòu jù kū yóu xì ài ne tiào zán láng shé'''.split()))

HG, HP, XG, WG = '横钩', '横撇', '斜钩', '卧钩'
ZZ, HPW, HZZZG = '竖折', '横撇弯钩', '横折折折钩'
NAME_FIX = {
 '条': {2: HP}, '哪': {8: HPW}, '宽': {3: HG}, '那': {5: HPW}, '孩': {1: HP}, '成': {4: XG}, '海': {6: ZZ},
 '经': {4: HP}, '轻': {5: HP}, '发': {3: HP}, '转': {7: '竖折撇'}, '处': {2: HP}, '队': {1: HPW}, '领': {4: HP},
 '树': {5: HP}, '之': {2: HP}, '杨': {5: HZZZG}, '世': {5: ZZ}, '友': {3: HP}, '季': {6: HP}, '农': {2: HG},
 '初': {2: HP}, '诚': {6: XG}, '啊': {4: HPW}, '宝': {3: HG}, '总': {7: WG}, '名': {2: HP}, '晚': {6: HP},
 '奶': {4: HZZZG}, '您': {4: HG, 9: WG}, '变': {7: HP}, '汉': {4: HP}, '图': {4: HP}, '穷': {3: HG},
 '仙': {4: ZZ}, '巨': {4: ZZ}, '区': {4: ZZ}, '岛': {6: ZZ}, '外': {2: HP}, '枝': {7: HP}, '客': {3: HG, 5: HP},
 '城': {7: XG}, '孔': {1: HP}, '观': {1: HP}, '阵': {1: HPW}, '像': {4: HP}, '冷': {6: HP}, '冰': {4: HP},
 '亮': {7: HG}, '次': {4: HP}, '想': {11: WG}, '邻': {4: HP, 6: HPW}, '怪': {4: HP}, '代': {4: XG}, '穿': {3: HG},
 '视': {2: HP}, '路': {9: HP}, '志': {5: WG}, '军': {2: HG}, '常': {5: HG}, '每': {3: ZZ}, '战': {7: XG},
 '戴': {15: XG}, '难': {1: HP}, '忘': {3: ZZ, 5: WG}, '民': {5: XG}, '裤': {2: HP}, '令': {4: HP}, '反': {3: HP},
 '被': {2: HP, 6: HG, 9: HP}, '岁': {2: ZZ, 5: HP}, '息': {8: WG}, '绝': {5: HP}, '阴': {1: HPW},
 '野': {8: HP, 10: HG}, '低': {6: XG}, '船': {8: '横折弯'}, '歌': {12: HP}, '忙': {6: ZZ}, '饥': {2: HG},
 '饿': {2: HG, 8: XG}, '宁': {3: HG}, '仔': {3: HP}, '怎': {7: WG}, '纸': {7: XG}, '线': {6: XG},
 '受': {6: HG, 7: HP}, '游': {10: HP}, '戏': {1: HP, 4: XG}, '爱': {6: HG, 9: HP}, '蛇': {9: HG},
}

assert len(PY) == 250, len(PY)
names = json.load(open('/tmp/xie-in/names-2a.json'))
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
    bad = [s for s in n if '|' in s or s == '竖弯' or not s]
    if bad:
        raise SystemExit('没定名：%s %s' % (ch, n))
    d = json.load(open('/tmp/xie-in/node_modules/hanzi-writer-data/%s.json' % ch))
    assert len(d['strokes']) == len(n) == len(d['medians']), ch
    chars[ch] = {'py': py, 'n': n, 's': d['strokes'], 'm': [[[round(x), round(y)] for x, y in mm] for mm in d['medians']]}
    added += 1
src = src[:m.start(1)] + json.dumps(chars, ensure_ascii=False, separators=(',', ':')) + src[m.end(1):]
src = src.replace('写字表（统编版语文一年级上册 100 字 + 下册 200 字）', '写字表（统编版语文一年级上册 100 字 + 下册 200 字 + 二年级上册 250 字）')
src = src.replace('和 tools/build-xie-data-1b.py（一下）生成', '、tools/build-xie-data-1b.py（一下）和 tools/build-xie-data-2a.py（二上）生成')
open(path, 'w', encoding='utf-8').write(src)
print('ok', added, 'added,', len(chars), 'chars')
