# 拼音读音库（2026-12-25 拼音视频样片起）。晓晓直接念 b、ā 会错：声母用同音字代读；韵母让它念完整音节，再剪掉前面的声母。
#   python3 pinyin_snd.py b p a1 ba1 w:爸爸 …   取音、量音高，结果在 snd/<key>.wav（24k，响度统一）
#   python3 pinyin_snd.py all                   全部声母、韵母四声过一遍，列出音高不对的
# key：声母 b…；韵母 + 声调 a1 ü3 ang4；整个音节 + 声调 ba1 lü4（轻声写 0）；w:词 按汉字念。不改音高（站长听过说不自然）。
import asyncio, os, re, ssl, sys
import numpy as np, librosa, soundfile as sf, edge_tts
if os.environ.get('SSL_CERT_FILE') or os.path.exists('/root/.ccr/ca-bundle.crt'):
    import edge_tts.communicate as _c
    _c._SSL_CTX = _c.SSL_CTX = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or '/root/.ccr/ca-bundle.crt')
SR, VOICE, RMS = 24000, 'zh-CN-XiaoxiaoNeural', 0.15
INI = dict(zip('b p m f d t n l g k h j q x z c s zh ch sh r'.split(), '玻 坡 摸 fō dē tē nē lē 哥 科 喝 基 欺 西 资 cī 思 知 吃 诗 rī'.split()), y='衣')
FU = ('w', 'wu1')   # 「屋」单念永远是降调：拿 fū 剪掉 f 来用（和 u 的一声同一个音）
FIN = {  # 韵母：'cut' 剪掉声母，'raw' 直接念；一、二、三、四声
    'a': ('cut', 'hā há hǎ hà'), 'o': ('cut', 'bō bó bǒ bò'), 'e': ('cut', 'gē gé gě gè'), 'i': ('raw', '衣 姨 椅 意'),
    'u': ('cut', 'fū hú gǔ gù'), 'ü': ('raw', '迂 鱼 雨 玉'), 'ai': ('cut', 'hāi hái hǎi hài'), 'ei': ('cut', 'fēi féi fěi fèi'),
    'ui': ('raw', '威 围 伟 位'), 'ao': ('cut', 'hāo háo hǎo hào'), 'ou': ('cut', 'kōu tóu hǒu hòu'), 'iu': ('raw', '优 油 有 又'),
    'ie': ('raw', '耶 爷 也 夜'), 'üe': ('cut', 'xuē xué xuě xuè'), 'er': ('raw', '- 儿 耳 二'), 'an': ('cut', 'hān hán hǎn hàn'),
    'en': ('cut', 'fēn fén fěn fèn'), 'in': ('raw', '音 银 引 印'), 'un': ('raw', '温 文 稳 问'), 'ün': ('raw', '晕 云 允 运'),
    'ang': ('cut', 'fāng fáng fǎng fàng'), 'eng': ('cut', 'fēng héng fěng fèng'), 'ing': ('raw', '英 迎 影 硬'), 'ong': ('cut', 'hōng hóng hǒng hòng')}
MARK = {'a': 'āáǎà', 'o': 'ōóǒò', 'e': 'ēéěè', 'i': 'īíǐì', 'u': 'ūúǔù', 'ü': 'ǖǘǚǜ'}


def tone(syl, n):
    """ba + 1 → bā：有 a 找 a，没 a 找 o e，i u 并列标在后"""
    if n == 0: return syl
    for v in 'aoe':
        if v in syl: return syl.replace(v, MARK[v][n - 1], 1)
    i = max(syl.rfind(v) for v in 'iuü')
    return syl[:i] + MARK[syl[i]][n - 1] + syl[i + 1:]


def raw(text, rate):
    os.makedirs('snd/raw', exist_ok=True)
    f = f'snd/raw/{text}{rate}.mp3'
    if not os.path.exists(f):
        asyncio.run(edge_tts.Communicate(text + '。', VOICE, rate=rate).save(f))
    y, _ = librosa.load(f, sr=SR)
    return librosa.effects.trim(y, top_db=38, frame_length=512, hop_length=64)[0]


def cut(y, skip):
    _, v, _ = librosa.pyin(y, fmin=110, fmax=500, sr=SR, frame_length=1024, hop_length=120)
    z = y[np.where(v)[0][0] * 120 + int(skip * SR):].copy()
    m = int(.05 * SR); z[:m] *= np.linspace(0, 1, m) ** 1.5; z[-m:] *= np.linspace(1, 0, m)
    return z


TAIL = {'ga1': .17, 'hei1': .25}   # 单念时最后往下掉的，剪掉末尾这一段（占整个音的比例），不改音高


def tail(key, y):
    if key not in TAIL: return y
    y = y[:int(len(y) * (1 - TAIL[key]))].copy(); m = int(.05 * SR); y[-m:] *= np.linspace(1, 0, m)
    return y


def source(key):
    """→ (声音, 应该是几声；None 不查)"""
    if key.startswith('w:'): return raw(key[2:], '-12%'), None
    if key in FU: return cut(raw('fū', '-45%'), .07), 1
    if key in INI: return raw(INI[key], '-25%'), 1
    m = re.fullmatch(r'([a-zü]+)([0-4])', key)
    if not m: sys.exit(f'✗ 读音库里没有 {key}')
    syl, n = m.group(1), int(m.group(2))
    if syl in FIN and n:
        kind, l = FIN[syl]; t = l.split()[n - 1]
        if t == '-': sys.exit(f'✗ {syl} 没有 {n} 声')
        return (cut(raw(t, '-45%'), .04 if t[0] in 'hx' else .07) if kind == 'cut' else raw(t, '-25%')), n
    return tail(key, raw(tone(syl, n), '-25%')), n or None


def contour(y):
    f, v, _ = librosa.pyin(y, fmin=110, fmax=450, sr=SR, frame_length=1024)   # 只量带声的部分：t k h 开头的气流量不出音高
    f = f[v] if v.sum() > 8 else librosa.yin(y, fmin=110, fmax=450, sr=SR, frame_length=1024)[2:-3]
    return [int(np.median(x)) for x in np.array_split(f, 5)]


def right(c, n):
    s, e = max(c[:2]), max(c[-2:])
    return {1: np.median(c) > 270 and c[3] > 270, 2: e - min(c[:4]) > 40 and np.median(c) < 260, 3: np.median(c) < 235 and c[0] < 260, 4: c[0] - min(c[-2:]) > 60 and s > 270}[n]


def make(key):
    f = 'snd/' + key.replace(':', '_') + '.wav'
    y, n = source(key)
    y = y / np.sqrt(np.mean(y[np.abs(y) > .15 * np.abs(y).max()] ** 2)) * RMS
    y = np.clip(y, -.97, .97)
    sf.write(f, y, SR)
    c = contour(y)
    return f, len(y) / SR, c, n is None or right(c, n)


if __name__ == '__main__':
    ks = sys.argv[1:]
    if ks == ['all']: ks = list(INI) + [f + str(i) for f, (_, l) in FIN.items() for i, t in enumerate(l.split(), 1) if t != '-']
    bad = 0
    for k in ks:
        f, d, c, ok = make(k); bad += not ok
        print('✓' if ok else '✗', k, f'{d:.2f}秒', c)
    print(f'{len(ks)} 个音，{bad} 个声调可疑')
