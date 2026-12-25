#!/usr/bin/env python3
"""第 14～25 课的句子、短文、词 → js/pinyin-du-data.js（汉字配上拼音）。改了 tools/pinyin-src/*.txt 再跑一次。
拼音用 pypinyin，按课本的标法改：轻声不标调；「一、不」标变了以后的调；三声连着照写原调。
python3 tools/build-pinyin-du.py（跑完把 --show 列出来的拼音通读一遍）"""
import json, os, re, sys
from pypinyin import pinyin, Style, load_phrases_dict
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'tools/pinyin-src')
def P(s): return [[x] for x in s.split()]
FIX = {k: P(v) for k, v in {
    '睡着': 'shuì zháo', '睡不着': 'shuì bù zháo', '够不着': 'gòu bù zháo', '长出': 'zhǎng chū', '长大': 'zhǎng dà', '小孩': 'xiǎo hái', '朋友': 'péng you', '喜欢': 'xǐ huan',
    '还给': 'huán gěi', '没有还': 'méi yǒu huán', '捡到': 'jiǎn dào', '晚上': 'wǎn shang', '早上': 'zǎo shang', '天上': 'tiān shang', '山上': 'shān shang', '树上': 'shù shang', '墙上': 'qiáng shang',
    '岸上': 'àn shang', '路上': 'lù shang', '地上': 'dì shang', '桌上': 'zhuō shang', '背上': 'bèi shang', '背着': 'bēi zhe', '车上': 'chē shang', '手上': 'shǒu shang', '床上': 'chuáng shang', '操场上': 'cāo chǎng shang', '窗台上': 'chuāng tái shang', '沙子上': 'shā zi shang',
    '河里': 'hé li', '水里': 'shuǐ li', '土里': 'tǔ li', '嘴里': 'zuǐ li', '盆里': 'pén li', '院子里': 'yuàn zi li', '海里': 'hǎi li', '盘子里': 'pán zi li', '盒子里': 'hé zi li', '门里': 'mén li', '洞里': 'dòng li', '肚子里': 'dù zi li', '书包里': 'shū bāo li', '馆里': 'guǎn li', '壳里': 'ké li', '木屋里': 'mù wū li', '家里': 'jiā li', '草里': 'cǎo li', '田里': 'tián li',
    '哪里': 'nǎ lǐ', '里面': 'lǐ miàn', '外面': 'wài miàn', '眼睛': 'yǎn jing', '耳朵': 'ěr duo', '鼻子': 'bí zi', '尾巴': 'wěi ba', '嘴巴': 'zuǐ ba', '萝卜': 'luó bo', '胡萝卜': 'hú luó bo', '月亮': 'yuè liang', '石头': 'shí tou', '木头': 'mù tou', '故事': 'gù shi',
    '衣服': 'yī fu', '谢谢': 'xiè xie', '星星': 'xīng xing', '头发': 'tóu fa', '什么': 'shén me', '怎么': 'zěn me', '为什么': 'wèi shén me', '高兴': 'gāo xìng', '狐狸': 'hú li', '刺猬': 'cì wei', '葡萄': 'pú tao', '时候': 'shí hou', '跟头': 'gēn tou', '一声': 'yì shēng', '几下': 'jǐ xià', '七下': 'qī xià',
    '摇摇头': 'yáo yao tóu', '看了看': 'kàn le kàn', '照照': 'zhào zhao', '看看': 'kàn kan', '走一走': 'zǒu yi zǒu', '亲一亲': 'qīn yi qīn', '一闪一闪': 'yì shǎn yì shǎn', '数着': 'shǔ zhe', '数了': 'shǔ le', '第一': 'dì yī', '星期一': 'xīng qī yī', '中国': 'zhōng guó', '只有': 'zhǐ yǒu', '两只': 'liǎng zhī', '一只': 'yì zhī', '背着小房子': 'bēi zhe xiǎo fáng zi', '背着房子': 'bēi zhe fáng zi',
    '分给': 'fēn gěi', '谁': 'shuí', '种了': 'zhòng le', '种在': 'zhòng zài', '种豆子': 'zhòng dòu zi', '什么时候': 'shén me shí hou', '穿衣服': 'chuān yī fu', '长鼻子': 'cháng bí zi', '长针': 'cháng zhēn', '长': 'cháng', '落下来': 'luò xià lái', '大海里': 'dà hǎi li', '贝壳里': 'bèi ké li', '夹了': 'jiā le', '难': 'nán', '划水': 'huá shuǐ', '大家': 'dà jiā', '教': 'jiāo', '好孩子': 'hǎo hái zi', '孩子': 'hái zi', '橘子': 'jú zi', '自行车': 'zì xíng chē', '一样': 'yí yàng', '大声': 'dà shēng', '妈妈': 'mā ma', '爸爸': 'bà ba', '哥哥': 'gē ge', '姐姐': 'jiě jie', '弟弟': 'dì di', '妹妹': 'mèi mei', '爷爷': 'yé ye', '奶奶': 'nǎi nai', '叔叔': 'shū shu', '明明': 'míng míng',
    '我们': 'wǒ men', '你们': 'nǐ men', '他们': 'tā men', '它们': 'tā men', '同学们': 'tóng xué men', '同学': 'tóng xué', '一点': 'yì diǎn', '有点': 'yǒu diǎn', '好吗': 'hǎo ma', '蚂蚁': 'mǎ yǐ', '白云': 'bái yún', '长江': 'cháng jiāng', '新叶子': 'xīn yè zi', '圆圆的': 'yuán yuán de', '长长的': 'cháng cháng de', '画了': 'huà le', '画画': 'huà huà', '硬硬的': 'yìng yìng de', '还是': 'hái shi', '钥匙': 'yào shi',
}.items()}
load_phrases_dict(FIX)
HAN = re.compile('[\u4e00-\u9fff]')
LIGHT = {'的': 'de', '了': 'le', '着': 'zhe', '吗': 'ma', '吧': 'ba', '呢': 'ne', '地': None, '得': None, '们': 'men', '子': None}
T = {c: i % 4 + 1 for i, c in enumerate('āáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜ')}
def tone(s): return next((T[c] for c in s if c in T), 0)
def py(text, keep=()):
    """返回每个汉字的拼音"""
    han = HAN.findall(text)
    out = []
    for run in re.findall('[\u4e00-\u9fff]+', text): out += [x[0] for x in pinyin(run, style=Style.TONE, strict=False)]
    assert len(han) == len(out), text
    i = 0; pos = [m.start() for m in HAN.finditer(text)]
    for i, h in enumerate(han):
        nxt = han[i + 1] if i + 1 < len(han) and pos[i + 1] == pos[i] + 1 else ''
        prev = han[i - 1] if i and pos[i - 1] == pos[i] - 1 else ''
        if h in '的了吗吧呢们' and (h != '的' or True): out[i] = LIGHT[h]
        if h == '着' and out[i] != 'zháo': out[i] = 'zhe'
        if h == '子' and prev: out[i] = 'zi'
        if h == '地' and nxt in '叫看唱' and prev in '兴静轻': out[i] = 'de'
        if h == '得' : out[i] = 'de'
        if h == '谁': out[i] = 'shuí'
        if h == '长' and prev in '朵又就': out[i] = 'cháng'
        if h == '啊': out[i] = 'a'
        if nxt and h == '不' and out[i] in ('bù', 'bú'):
            out[i] = 'bú' if tone(out[i + 1]) == 4 else 'bù'
        if nxt and h == '一' and prev not in ('第', '期') and out[i] in ('yī', 'yí', 'yì') and nxt not in '二三四五六七八九十':
            out[i] = 'yí' if tone(out[i + 1]) == 4 or nxt == '个' else 'yì'
        if nxt and h == '不' and nxt == '着': out[i] = 'bù'
    return out
END = {'。': '.', '，': ',', '？': '?', '！': '!', '：': ':', '“': '“', '”': '”', '、': ','}
def line(text):
    """整句拼音：一个音一个空格，标点跟在后面"""
    p = iter(py(text)); s = ''
    for c in text:
        if HAN.match(c): s += ('' if not s or s[-1] in ' “' else ' ') + next(p)
        elif c == '“': s += ' “'
        else: s += END[c]
    return s.strip()
def ruby(text):
    p = iter(py(text)); return [[c, next(p)] if HAN.match(c) else [c, ''] for c in text]
def blocks(name):
    out = {}; k = None
    for l in open(os.path.join(SRC, name), encoding='utf8'):
        l = l.rstrip('\n')
        if not l or l.startswith('#'): continue
        if re.match(r'\[.*\]$', l): k = l[1:-1]; out[k] = []
        else: out[k].append(l)
    return out
D = {}
S = blocks('sentences.txt')
D['SENT'] = [{'han': a, 'py': line(a), 'q': line(q), 'qh': q, 'a': z, 'lv': 'ABCD'.index(k)} for k in 'ABCD' for a, q, z in (l.split('|') for l in S[k])]
D['RIDDLE'] = [{'han': a, 'py': line(a), 'a': z} for a, _, z in (l.split('|') for l in S['R'])]
D['STORY'] = {'P': [], 'H': []}; cur = None
for l in open(os.path.join(SRC, 'stories.txt'), encoding='utf8'):
    l = l.strip()
    if not l or l[0] == '#': continue
    m = re.match('([PH]) (.+)$', l)
    if m: cur = {'name': m[2], 'title': line(m[2]), 'han': '', 'q': []}; D['STORY'][m[1]].append(cur); kind = m[1]
    elif not cur['han']:
        cur['han'] = l; cur['n'] = len(HAN.findall(l))
        if kind == 'P': cur['py'] = line(l)
        else: cur['ruby'] = ruby(l); cur['titleRuby'] = ruby(cur['name'])
    elif l.startswith('J '):
        t, a = l[2:].split('|'); cur['q'].append({'t': 'judge', 'han': t, 'py': line(t), 'ruby': ruby(t), 'ans': a})
    else:
        q, a, b = l.split('|'); cur['q'].append({'t': 'choose', 'han': q, 'py': line(q), 'ruby': ruby(q), 'opts': [[x, line(x), ruby(x)] for x in (a, b)]})
W = blocks('words.txt')
w = lambda x: {'han': x, 'py': ' '.join(py(x))}
D['THREE'] = [w(x) for l in W['三字词'] for x in l.split()]
D['KINDS'] = [{'name': l.split()[0], 'list': [w(x) for x in l.split()[1:]]} for l in W['分类']]
D['SOFT'] = [w(x) for l in W['轻声'] for x in l.split()]
D['ER'] = [dict(zip(('han', 'py'), x.split('='))) for x in W['儿化'][0].split('|')]
D['THIRD'] = [w(x) for l in W['三声连读'] for x in l.split()]
D['PLAIN3'] = [w(x) for l in W['三声不变'] for x in l.split()]
D['YIBU'] = [w(x) for l in W['一不'] for x in l.split()]
for k, n in (('听写句', 'DICT'), ('注音句', 'NOTE'), ('打字句', 'TYPE'), ('大写 句子', 'CAPS')): D[n] = [{'han': l, 'py': line(l)} for l in W[k]]
D['START'] = [dict(zip(('han', 'py'), l.split('|'))) for l in W['开头']]
D['SEP'] = [w(x) for l in W['隔开'] for x in l.split() if '=' not in x]
D['TWO1'] = [x.split('=') for x in W['一个还是两个'][0].split('|') if not x.endswith('=no')]
def glue(a):
    """几个音连着写：a o e 开头的前面加隔音符号"""
    return ''.join(('’' if i and re.match('[aoeāáǎàōóǒòēéěè]', x) else '') + x for i, x in enumerate(a))
def up(x): return x[0].upper() + x[1:]
D['PLACE'] = [{'han': x, 'py': glue(py(x)), 'ans': up(glue(py(x)))} for l in W['大写 地方'] for x in l.split()]
D['PERSON'] = []
for x in (x for l in W['大写 人'] for x in l.split()):
    a = py(x); D['PERSON'].append({'han': x, 'py': a[0] + ' ' + glue(a[1:]), 'ans': up(a[0]) + ' ' + up(glue(a[1:]))})
for x in D['CAPS']:
    for n in ('中国', '北京', '小明', '四川', '上海'): x['py'] = x['py'].replace(' '.join(py(n)), glue(py(n)))
    a = up(x['py'])
    for n in ('中国', '北京', '小明', '四川', '上海', '王'): a = re.sub(r'(?<![a-zà-ǜ])' + glue(py(n)) + r'(?![a-zà-ǜ])', up(glue(py(n))), a)
    x['ans'] = a
D['CAND'] = [{'ans': a, 'han': h, 'opts': [a] + o.split(), 'py': py(h.replace('＿', a))[len(HAN.findall(h.split('＿')[0]))]} for a, h, o in (l.split('|') for l in W['挑字'])]
import subprocess
han = subprocess.run(['node', '-e', "require('./js/shizi-rj-data.js');const h=new Set();SumSum.shiziRjData.BOOKS.rj1a.units.forEach(u=>u.lessons.forEach(l=>[...l[2]].forEach(c=>h.add(c))));console.log([...h].join(''))"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
D['HAN'] = han  # 一年级上册识字表：题里印出来的汉字只用这些
D['SOLO'] = ''.join(c for c in han if len({x for x in pinyin(c, style=Style.TONE, heteronym=True)[0]}) == 1)  # 只有一个读音的，写拼音、查字典才不会有两个答案
for k, f in (('NOTE', 'han'), ('TYPE', 'han'), ('CAND', 'han')):
    for x in D[k]:
        bad = [c for c in x[f] + ''.join(x.get('opts', [])) if HAN.match(c) and c not in han]
        if bad: print('要换：', k, x['han'], bad)
js = '/* 生成的，别手改：tools/build-pinyin-du.py（内容在 tools/pinyin-src/）。第 14～25 课的句子、短文、词，都是自己写的 */\n;(function (root) {\n  root.SumSum = root.SumSum || {}\n  root.SumSum.pinyinDuData = ' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + '\n})(typeof window !== \'undefined\' ? window : globalThis)\n'
open(os.path.join(ROOT, 'js/pinyin-du-data.js'), 'w', encoding='utf8').write(js)
if '--show' in sys.argv:
    for x in D['SENT']: print(x['han'], x['py'], '|', x['q'])
    for x in D['RIDDLE']: print(x['han'], x['py'])
    for k in 'PH':
        for s in D['STORY'][k]:
            print('##', s['name'], s['title'], s['n']); print(s.get('py') or ''.join(a + '(' + b + ')' if b else a for a, b in s['ruby']))
            for q in s['q']: print('  ', q['py'], [o[1] for o in q.get('opts', [])] or q['ans'])
    for k in ('THREE', 'SOFT', 'THIRD', 'PLAIN3', 'YIBU', 'DICT', 'NOTE', 'TYPE', 'CAPS', 'SEP'): print(k, '｜'.join(x['han'] + ' ' + x['py'] for x in D[k]))
    for k in ('PLACE', 'PERSON', 'CAPS'): print(k, '｜'.join(x['han'] + ' ' + x['py'] + ' → ' + x['ans'] for x in D[k]))
    for k in D['KINDS']: print(k['name'], '｜'.join(x['py'] for x in k['list']))
    for c in D['CAND']: print(c['han'], c['py'])
