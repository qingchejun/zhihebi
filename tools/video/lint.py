# 分镜自查（2026-12-24，原来每个对话都现写一遍的几个小脚本收进来）。在工作文件夹里跑：
#   python3 lint.py            关键词锚点对错位置 + 换过字的配音和原句并排（make.py check 会自动跑）
#   python3 lint.py duyin [场景号…]   多音字清单：每句送去配音的文本里，读音多于一个的字连同前后各一个字（要 pip install pypinyin）
#
# 关键词锚点：引擎找位置时会去掉标点、只认第一次出现，check.py 和句末静帧都看不出错。
#   ✗ 一定错：写了带标点的关键词（如 '一，'），去掉标点后先对上了前面别的字（「排成一排：一，二」的「一」）→ 写成 '一，#2'
#   · 出现两次以上：取的是第一次，扫一眼是不是要的那一次
import ast, json, os, re, subprocess, sys

os.chdir(os.path.dirname(os.path.abspath(__file__)))
JS = r'''
const S = require('./scenes.js'), out = []
S.forEach((s, i) => { JSON.stringify(s.els, (k, v) => {
  if (Array.isArray(v) && typeof v[0] === 'number' && typeof v[1] === 'string' && s.beats[v[0]]) out.push([i, v[0], v[1]])
  return v
}) })
console.log(JSON.stringify(out))'''
PUNCT = re.compile(r'[\s，。！？、：；,.!?:;“”"\'（）()「」—…·]')


def poly():
    src = open('tts.py', encoding='utf-8').read()
    return ast.literal_eval(src[src.index('POLY = [') + 7:src.index('\ndef fix')].strip())


def spoken(b, P):
    if b.get('tts'):
        return b['tts']
    t = b['say']
    for a, r in P:
        t = t.replace(a, r)
    return t


def starts(hay, needle):
    out, p = [], hay.find(needle)
    while p >= 0 and needle:
        out.append(p)
        p = hay.find(needle, p + 1)
    return out


def anchors(B):
    seen, wrong, twice = set(), [], []
    for si, bi, kw in json.loads(subprocess.check_output(['node', '-e', JS])):
        m = re.search(r'#(\d+)$', kw)
        nth, k = (int(m.group(1)), kw[:m.start()]) if m else (1, kw)
        if (si, bi, kw) in seen:
            continue
        seen.add((si, bi, kw))
        say = B[si][bi]['say']
        at = starts(PUNCT.sub('', say), PUNCT.sub('', k))
        if len(at) < 2:
            continue
        raw = starts(say, k)
        if k != PUNCT.sub('', k) and raw and nth <= len(at):
            want = [len(PUNCT.sub('', say[:p])) for p in raw]
            if at[nth - 1] not in want:
                wrong.append((si, bi, kw, say, at.index(want[0]) + 1 if want[0] in at else '?'))
                continue
        if not m:
            twice.append(f'{si}-{bi}「{kw}」×{len(at)}')
    for si, bi, kw, say, n in wrong:
        print(f"✗ 场景{si} 第{bi}句：'{kw}' 对到前面的字了，改成 '{re.sub(r'#[0-9]+$', '', kw)}#{n}'（{say}）")
    if twice:
        print('· 同一句里出现两次以上、取第一次的关键词：' + ' '.join(twice))
    return len(wrong)


def duyin(B, only):
    from pypinyin import pinyin
    P = poly()
    for si, sc in enumerate(B):
        if only and si not in only:
            continue
        for bi, b in enumerate(sc):
            t = spoken(b, P)
            hit = [t[max(0, k - 1):k + 2] for k, c in enumerate(t) if c not in '一不的了个' and len(pinyin(c, heteronym=True)[0]) > 1]
            print(f'{si}-{bi} {t}｜{" ".join(hit)}')


def swapped(B):
    P = poly()
    rows = [(si, bi, b['say'], spoken(b, P)) for si, sc in enumerate(B) for bi, b in enumerate(sc)]
    rows = [r for r in rows if r[2] != r[3]]
    if rows:
        print(f'换过字的 {len(rows)} 句（逐句看有没有误伤）：')
        for si, bi, a, t in rows:
            print(f'  {si}-{bi} {a} → {t}')


def left(B):
    """换过字的句子 polylint 整句不查，这里补一道：送去配音的文本里还留着「数 长 量 差 当 重 倒」的列出来"""
    from polylint import SAFE
    P, out = poly(), []
    for si, sc in enumerate(B):
        for bi, b in enumerate(sc):
            t = spoken(b, P)
            for w in SAFE + ['重新', '重复']:
                t = t.replace(w, '〇' * len(w))
            out += [f'{si}-{bi}「{t[max(0, m.start() - 3):m.end() + 3]}」' for m in re.finditer('[数长量差当重倒]', t) if not b.get('polyOk')]
    if out:
        print('⚠ 还没定读音（差：还差、差几写 差^，差不变、差是几写 差~；重：多重写 重^，重叠写 重~；倒水写 倒^）：' + ' '.join(out))


def jiang():
    """题库的变式逐个写了讲没讲（themes.json 由 new.sh 生成；老分镜没有 S.jiang 只提醒）"""
    if not os.path.exists('themes.json'):
        return 0
    want = json.load(open('themes.json', encoding='utf-8'))
    got = json.loads(subprocess.check_output(['node', '-e', "console.log(JSON.stringify(require('./scenes.js').jiang||null))"]))
    if got is None:
        print(f'⚠ 分镜没写 S.jiang：这一课有 {len(want)} 个变式，跑 node tools/video/themes.js <id> 看清单、贴模板')
        return 0
    miss = [k for k in want if not (got.get(k) or '').strip()]
    for k in miss:
        print(f'✗ 变式 {k} 没写讲没讲：{want[k][:60]}')
    skip = [f'{k}（{v}）' for k, v in got.items() if v.startswith('不讲')]
    print(f'变式 {len(want)} 个，讲了 {len(want) - len(miss) - len(skip)} 个' + ('；不讲的：' + '，'.join(skip) if skip else ''))
    return len(miss)


if __name__ == '__main__':
    beats = json.load(open('beats.json', encoding='utf-8'))
    if sys.argv[1:2] == ['duyin']:
        duyin(beats, [int(x) for x in sys.argv[2:]])
    else:
        swapped(beats)
        left(beats)
        if anchors(beats) + jiang():
            sys.exit(1)
        print('关键词锚点、变式清单检查通过')
