#!/usr/bin/env python3
"""拼音课的喇叭：每个要听的音节一个 mp3，img/pinyin/audio/ba4.mp3（ü 写 v，2026-12-25）。声音和讲解视频一样（晓晓，不改音高）。

  pip install edge-tts librosa soundfile && python3 tools/build-pinyin-tts.py [ba4 lv4 …]
音节按汉字念（爬），单韵母照读音库的办法：念完整音节再剪掉声母。先挑只有一个读音的字；念完量音高，声调对不上的换个字再念，还不对就列出来。
已经有的不重念，要重做先删掉那个文件。原始录音在 ~/tb-cache/pinyin-tts/。
"""
import hashlib, asyncio, json, os, re, ssl, subprocess, sys
import numpy as np, librosa, soundfile as sf, edge_tts
CA = os.environ.get('SSL_CERT_FILE') or '/root/.ccr/ca-bundle.crt'
if os.path.exists(CA):
    import edge_tts.communicate as _c
    _c._SSL_CTX = _c.SSL_CTX = ssl.create_default_context(cafile=CA)
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT, RAW = ROOT + '/img/pinyin/audio', os.path.expanduser('~/tb-cache/pinyin-tts')
SR, VOICE, RMS = 24000, 'zh-CN-XiaoxiaoNeural', 0.13
VOWEL = {'a': 'hā há hǎ hà', 'o': 'bō bó bǒ bò', 'e': 'gē gé gě gè', 'i': '衣 姨 椅 意', 'u': 'fū hú gǔ gù', 'v': '迂 鱼 雨 玉'}
NODE = r'''
for (const f of ['pinyin-syllables','pinyin-words','pinyin-data','pinyin-core','pinyin-letters','pinyin-zi','pinyin-fen','pinyin-du-data','pinyin-du','pinyin-course']) require('./js/' + f + '.js')
const C = SumSum.pinyinCourse, out = {}
SumSum.pinyinZi.list.forEach(e => { const p = C.parse(e.s); if (p.lesson > 1) out[C.bare(e.s).replace(/ü/g, 'v') + p.tone] = e.zi.slice().sort((a, b) => a.alt.length - b.alt.length).map(z => z.z).concat(e.s) })
for (let k = 1; k <= C.LAST; k++) C.audioOf(k).forEach(([f, han]) => { if (f.includes('-')) out[f] = [han] })
// 第 18、19、21 课的示范：句子、谜语、短文、听写句
const U = SumSum.pinyinDuData
U.SENT.forEach((x, i) => { out['sen-' + i] = [x.han] }); U.RIDDLE.forEach((x, i) => { out['rid-' + i] = [x.han] }); U.DICT.forEach((x, i) => { out['dic-' + i] = [x.han] })
U.STORY.P.forEach((x, i) => { out['sto-p-' + i] = [x.han] }); U.STORY.H.forEach((x, i) => { out['sto-h-' + i] = [x.han] })
console.log(JSON.stringify(out))'''
jobs = json.loads(subprocess.run(['node', '-e', NODE], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
# 多音字单念会念成别的音（分、空、行、乐）：排到后面，前面补一个只有一个读音的同音字（一级汉字里找）
from pypinyin import pinyin, Style
def readings(z): return {r for r in pinyin(z, heteronym=True, style=Style.TONE3, neutral_tone_with_five=True, v_to_u=False)[0]}
MONO = {}
for a in range(0xB0, 0xD8):
    for b in range(0xA1, 0xFF):
        try: z = bytes([a, b]).decode('gb2312')
        except UnicodeDecodeError: continue
        r = readings(z)
        if len(r) == 1: MONO.setdefault(r.pop(), z)
for k, l in jobs.items():
    mono = [z for z in l[:-1] if len(z) == 1 and readings(z) == {k}]
    jobs[k] = mono + ([MONO[k]] if not mono and k in MONO else []) + [z for z in l if z not in mono]
# 人挑的：这几个单念容易错
for k, z in {'hao4': '浩', 'wo1': '窝', 'wu1': '屋', 'ou1': '欧', 'kong4': '控', 'chang3': '厂', 'da2': '达', 'guang3': '广', 'le4': '乐', 'pu4': '瀑'}.items(): jobs[k] = [z] + [x for x in jobs[k] if x != z]
for v, l in VOWEL.items():
    for i, t in enumerate(l.split(), 1):
        jobs[v + str(i)] = ['cut:' + t if re.search('[a-zāáǎàōóǒòēéěèūúǔù]', t) else t]


# 声母单念（默写用）、iu ui 的后半边：同讲解视频读音库 pinyin_snd.py 的取法
for k, z in zip('b p m f d t n q'.split(), '玻 坡 摸 fō dē tē nē 欺'.split()): jobs[k + '1'] = [z]
for i, (a, b) in enumerate(zip('优油有又', '威围伟位'), 1): jobs['iu%d' % i], jobs['ui%d' % i] = [a], [b]
LOOSE = re.compile(r'^([bpmfdtnq]1|(iu|ui)\d)$|-')  # 这些不量声调


going = {}


def say(text, rate, sem):
    """同一个字可能有两个音要用它，只录一次"""
    key = text + rate
    if key not in going: going[key] = asyncio.ensure_future(fetch(text, rate, sem))
    return going[key]


async def fetch(text, rate, sem):
    f = f'{RAW}/{text if len(text) < 30 else hashlib.md5(text.encode()).hexdigest()}{rate}.mp3'
    if not os.path.exists(f):
        async with sem:
            for k in range(4):
                try:
                    await edge_tts.Communicate(text if text[-1] in '，！' else text + '。', VOICE, rate=rate).save(f + '.part'); break
                except Exception:
                    if k == 3: raise
                    await asyncio.sleep(2 ** k * 2)
        os.rename(f + '.part', f)
    return f


def load(f):
    y, _ = librosa.load(f, sr=SR)
    return librosa.effects.trim(y, top_db=38, frame_length=512, hop_length=64)[0]


def cut(y, skip):
    _, v, _ = librosa.pyin(y, fmin=110, fmax=500, sr=SR, frame_length=1024, hop_length=120)
    z = y[np.where(v)[0][0] * 120 + int(skip * SR):].copy()
    m = int(.05 * SR); z[:m] *= np.linspace(0, 1, m) ** 1.5; z[-m:] *= np.linspace(1, 0, m)
    return z


def right(y, n):
    f = librosa.yin(y, fmin=110, fmax=450, sr=SR, frame_length=1024)[2:-3]
    if len(f) < 5: return False
    c = [int(np.median(x)) for x in np.array_split(f, 5)]
    s, e = max(c[:2]), max(c[-2:])
    return {1: np.median(c) > 250 and c[3] > 250, 2: e - min(c[:4]) > 35 and np.median(c) < 270, 3: np.median(c) < 240 and min(c) < 215, 4: c[0] - min(c[-2:]) > 50 and s > 250}[n]


def track(y):
    f, v, _ = librosa.pyin(y, fmin=90, fmax=500, sr=SR, frame_length=1024, hop_length=240)
    return f, v


def level(y):
    """一声单念，句尾常往下掉：从掉下去的地方收住（不改音高）"""
    f, v = track(y); at = np.where(v)[0]
    if len(at) < 12: return y
    top = np.median(f[at[:len(at) * 3 // 5]])
    low = [i for i in at[len(at) // 2:] if f[i] < top * .93]
    if not low or low[0] - at[0] < 18: return y
    z = y[:low[0] * 240].copy(); m = int(.06 * SR); z[-m:] *= np.linspace(1, 0, m)
    return z


def fall(y):
    f, v = track(y); f = f[v]
    c = [np.median(x) for x in np.array_split(f, 5)]
    return c[0] - min(c)


async def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(RAW, exist_ok=True)
    want = sys.argv[1:] or sorted(jobs)
    want = [k for k in want if not os.path.exists(f'{OUT}/{k}.mp3')]
    sem = asyncio.Semaphore(6)
    first = {k: ('-45%' if jobs[k][0].startswith('cut:') else '-25%') for k in want}
    await asyncio.gather(*[say(jobs[k][0].replace('cut:', ''), first[k], sem) for k in want])
    bad = []
    for k in want:
        best = None
        for t in jobs[k]:
            y = load(await say(t.replace('cut:', ''), first[k], sem))
            if t.startswith('cut:'): y = cut(y, .04 if t[4] in 'hx' else .07)
            if best is None: best = y
            # 只有一个读音的字不会念错调，量不准也信它
            if LOOSE.search(k) or (len(t) == 1 and readings(t) == {k}) or right(y, int(k[-1])): best = y; break
        else:
            bad.append(k + jobs[k][0])
        if k[-1] == '1' and len(k) > 2 and '-' not in k: best = level(best)
        if k[-1] == '4' and '-' not in k and fall(best) < 55:  # 四声没降下来：换个语气再念，挑降得最多的
            more = [load(await say(jobs[k][0].replace('cut:', '') + c, first[k], sem)) for c in '，！']
            best = max(more, key=fall)
        y = best / np.sqrt(np.mean(best[np.abs(best) > .15 * np.abs(best).max()] ** 2)) * RMS
        y = np.concatenate([np.zeros(int(.05 * SR)), np.clip(y, -.97, .97), np.zeros(int(.12 * SR))])
        sf.write('/tmp/pytts.wav', y, SR)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', '/tmp/pytts.wav', '-ac', '1', '-b:a', '40k', f'{OUT}/{k}.mp3'], check=True)
    print(len(want), '个，声调量着可疑', len(bad), ' '.join(bad))

asyncio.run(main())
