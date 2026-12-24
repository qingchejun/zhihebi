"""Synthesize the card words that have no human recording: edge-tts, voice Xiaoxiao (same as the lesson videos), 2026-12-24.

  python3 tools/build-shizi-tts.py --dry          list size, no network
  python3 tools/build-shizi-tts.py [--only 长大,睡着]
Raw files go to ~/tb-cache/shizi-tts/edge/<name>.mp3; existing ones are skipped (delete a file to redo it).
edge-tts cannot take pinyin, so a word it misreads is sent as same-sounding characters: see SAY.
"""
import asyncio, json, os, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.expanduser('~/tb-cache/shizi-tts/edge')
VOICE, RATE = 'zh-CN-XiaoxiaoNeural', '-10%'
# word -> what is actually sent, for readings the engine gets wrong
SAY = {
    '一晃': '亿谎', '磨面': '莫面', '待着': '呆着', '厚薄': '厚雹', '圈出': '悛出',
    '天哪': '天呐', '看哪': '看呐',
    '唉真可惜': '爱，真可惜', '啊我懂了': '啊，我懂了', '咦奇怪': '咦，奇怪', '咦怎么了': '咦，怎么了',
    '打谷场': '打谷常', '量身高': '良身高', '一场雨': '一常雨',
}
# single characters without a usable recording: file name -> (text, pinyin)
SINGLE = {'me5': ('么', 'me'), 'li5': ('哩', 'li'), 'le5': ('了', 'le'), 'bo5': ('卜', 'bo')}

def jobs():
    out = {k: v for k, v in SINGLE.items()}
    seen = {}
    for b in ['rj1a', 'rj1b', 'rj2a', 'rj2b', 'hongen']:
        for lesson in json.load(open(os.path.join(ROOT, 'tools/shizi-cards', b + '.json'), encoding='utf8')):
            for c in lesson['cards']:
                for r in c['r']:
                    for w, py, human in r['w']:
                        if seen.setdefault(w, py) != py:
                            sys.exit('same word, two readings, one file: %s %s / %s' % (w, seen[w], py))
                        if not human:
                            out['w-' + '-'.join('%x' % ord(x) for x in w)] = (w.replace('，', ''), py)
    return out


async def one(item, sem):
    import edge_tts
    name, (text, _) = item
    path = os.path.join(OUT, name + '.mp3')
    if os.path.exists(path):
        return
    async with sem:
        for k in range(4):
            try:
                await edge_tts.Communicate(SAY.get(text, text) + '。', VOICE, rate=RATE).save(path + '.part')
                break
            except Exception:
                if k == 3:
                    raise
                await asyncio.sleep(2 ** k * 3)
        assert os.path.getsize(path + '.part') > 1000, text
        os.rename(path + '.part', path)


async def run(todo):
    sem = asyncio.Semaphore(3)
    await asyncio.gather(*[one(x, sem) for x in todo])


if __name__ == '__main__':
    J = jobs()
    for text, py in J.values():
        assert len(text) == len(py.split()), (text, py)
    if '--only' in sys.argv:
        want = sys.argv[sys.argv.index('--only') + 1].split(',')
        J = {k: v for k, v in J.items() if v[0] in want}
    print(len(J), 'clips')
    if '--dry' not in sys.argv:
        os.makedirs(OUT, exist_ok=True)
        asyncio.run(run(J.items()))
        print('done')
