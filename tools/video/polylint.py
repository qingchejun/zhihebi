# 多音字拦截（2026-12-04）：配音前把每句 say 过一遍 POLY，「数 长 量 差 当」还没被处理的一律拦下。
# 用法：python3 polylint.py            （读 beats.json；tts.py 开头也会自动跑）
#
# 为什么：晓晓对单独的「数」常按动词读 shǔ（B13「只能看数」「边上没有数了」读错过），「长」「量」「当」「差」也出过错。
# 拦下以后二选一：
#   1. 在 tts.py 的 POLY 里加一条把读音写死（数 → 树 shù / 蜀 shǔ，长 → 常 cháng，量 → 良 liáng …），规则写具体一点，别误伤；
#   2. 确认晓晓本来就读得对（ttstest.py 配「原句 / 换成同音字」几版，cmp.py 看离哪个近），把这个词加进下面的 SAFE；
#      只这一句例外时，给这句 beat 加 polyOk: true。
# beat 写了 tts（直接给配音文本）的不查。
import json, re, sys, os

CHARS = '数长量差当'
# 晓晓读得稳的词（去掉这些词以后再查）
SAFE = [
    '数学', '总数', '次数', '人数', '页数', '数字', '位数', '无数', '段数', '格数', '圈数', '个数',
    '长方形', '长方体', '延长', '长大', '成长',
    '等量', '数量', '重量',
    '上当', '当然', '相当', '应当',
    '差别',
]


def poly():
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tts.py'), encoding='utf-8').read()
    ns = {}
    exec(src[src.index('POLY = ['):src.index('def fix')], ns)
    return ns['POLY']


def check(beats):
    P = poly()
    bad = []
    for si, sc in enumerate(beats):
        for bi, b in enumerate(sc):
            if b.get('tts') or b.get('polyOk'):
                continue
            t = b['say']
            for a, r in P:
                t = t.replace(a, r)
            u = t
            for w in SAFE:
                u = u.replace(w, '〇' * len(w))
            for m in re.finditer('[' + CHARS + ']', u):
                bad.append((si, bi, m.group(), t[max(0, m.start() - 4):m.end() + 4]))
    return bad


if __name__ == '__main__':
    beats = json.load(open('beats.json', encoding='utf-8'))
    bad = check(beats)
    for si, bi, c, ctx in bad:
        print(f'场景{si} 第{bi}句：「{c}」没定读音 …{ctx}…')
    if bad:
        print(f'\n{len(bad)} 处多音字没处理：在 tts.py 的 POLY 里写死读音，或确认读得对后加进 polylint.py 的 SAFE（单句例外用 polyOk: true）。')
        sys.exit(1)
    print('多音字检查通过')
