# 讲错、讲漏的自查（2026-12-26，复盘二年级 60 课后收的）。make.py check 会自动跑，也可以单独跑：python3 guard.py
#   ✗ 等式：字幕、配音画面上的等式逐条算一遍，算不对就停。故意写错的（句子里有「吗、小心、有人、没分完」）不报；
#     画面上拆开写的（「10 ÷ 3 = 3」后面另放余数）写进 S.okEq = ['10 ÷ 3 = 3']
#   ⚠ 限制词：题库题干里有「一边、一样多、各用一次、最多」这类词，整片都没说 → 漏了条件，答案可能就不唯一
#   ⚠ 新词：words.json 里的数学名词，前面的课没讲过、这一课用了又没有一句「叫……」→ 先解释再用
# 倒计时那几秒画面上缺没缺条件、几个选项画得一不一样、开头空屏，要真的画出来才知道，在 check.py 里。
import json, os, re, subprocess, sys
from fractions import Fraction

LIMIT = ['一边', '一样多', '一样长', '各用一次', '只用一次', '最多', '最少', '最大', '最小', '至少', '多余', '同一条', '相邻', '不重复', '不添括号', '不能重复']
DUMP = r'''
const S = require('./scenes.js'), out = []
S.forEach((s, i) => { const o = []; JSON.stringify(s.els, (k, v) => { if ((k === 's' || k === 'val' || k === 'label') && typeof v === 'string') o.push(v.replace(/<[^>]+>/g, '')); return v }); out.push(o) })
console.log(JSON.stringify({ text: out, okEq: S.okEq || [] }))'''


def value(e):
    e = e.replace('×', '*').replace('÷', '/').replace('−', '-').replace(' ', '')
    return eval(re.sub(r'(\d+)', r'Fraction(\1)', e))


def equations(B, D):
    bad, n = [], 0
    rows = [(f'{i}-{j}', b['sub'].replace('**', '')) for i, s in enumerate(B) for j, b in enumerate(s)]
    rows += [(f'{i} 画面', t) for i, o in enumerate(D['text']) for t in o]
    for k, s in rows:
        if re.search('吗|小心|有人|没分完', s):
            continue
        for m in re.finditer(r'[\d(][\d\s+−×÷()]*=\s*[\d(][\d\s+−×÷()=]*(……\s*\d+)?', s):
            e = m.group(0).strip()
            before, after = s[:m.start()].rstrip(), s[m.end():].lstrip()
            if re.search(r'[+−×÷○□?？）)…_]$', before) or re.match(r'[个○□?？(（_…]', after) or '　' in e or re.search(r'=\s*0\d', e) or e in D['okEq']:
                continue  # 前后还连着框、圆圈、省略号，不是一条完整的等式
            try:
                if '……' in e:
                    a, b = e.split('='); q, r = b.split('……'); x, y = a.split('÷')
                    ok = int(x) == int(y) * int(q) + int(r) and int(r) < int(y)
                else:
                    ok = len({value(p) for p in e.split('=')}) == 1
            except Exception:
                continue
            n += 1
            if not ok:
                bad.append(f'✗ 场景{k}：{e} 算不对（{s}）')
    for b in bad:
        print(b)
    print(f'等式 {n} 条' + ('，都对' if not bad else ''))
    return len(bad)


def limits(B, D):
    if not os.path.exists('themes.json'):
        return
    said = ''.join(b['sub'] + b['say'] for s in B for b in s[:]) + ''.join(t for o in D['text'] for t in o)
    # 片尾「想一想」说过不算：题目要当场说清
    body = ''.join(b['sub'] + b['say'] for s in B[:-1] for b in s) + ''.join(t for o in D['text'][:-1] for t in o)
    for k, stem in json.load(open('themes.json', encoding='utf-8')).items():
        for w in LIMIT:
            if w in stem and w not in body:
                print(f'⚠ 题库「{k}」的题干有「{w}」，视频里' + ('只在片尾说过' if w in said else '没说过') + f'：{stem[:60]}')


def words(B):
    if not (os.path.exists('lesson.json') and os.path.exists('words.json')):
        return
    L, W = json.load(open('lesson.json')), json.load(open('words.json', encoding='utf-8'))
    for w, first in W.items():
        if w.startswith('_') or (first in L['before'] and first != L['id']):
            continue
        use = [f'{i}-{j}' for i, s in enumerate(B) for j, b in enumerate(s) if w in b['say']]
        told = any(w in b['say'] and re.search('叫|就是', b['say']) for s in B for b in s)
        if use and not told:
            print(f'⚠ 新词「{w}」第一次出现在 {use[0]}，前面的课和这一课都没有解释过')


if __name__ == '__main__':
    B = json.load(open('beats.json', encoding='utf-8'))
    D = json.loads(subprocess.check_output(['node', '-e', DUMP]))
    limits(B, D)
    words(B)
    sys.exit(1 if equations(B, D) else 0)
