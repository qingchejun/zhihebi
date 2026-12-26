# 版面自检：每句话念完时 + 场景末尾，检查压字幕区、出画、实心元素重叠；每场从第 1 秒起不许空屏（2026-12-23）。用法：python3 check.py timing.json
import json, sys, asyncio, os
from playwright.async_api import async_playwright
T = json.load(open(sys.argv[1]))
LIMIT = ['一边', '一样多', '各用一次', '只用一次', '最多', '最少', '最大', '最小', '至少', '多余']
B = json.load(open('beats.json', encoding='utf-8'))
VIS = "ELS.filter(r => parseFloat(r.n.style.opacity || 1) >= 0.4 && r.e.t !== 'think').map(r => r.n.textContent).join(' ')"
OPTS = '''(() => { const st = stage.getBoundingClientRect(); return ELS.filter(r => parseFloat(r.n.style.opacity || 1) >= 0.4 && /^[①②③④]$/.test(r.n.textContent.trim())).map(r => { const b = r.n.getBoundingClientRect(); return [r.n.textContent.trim(), b.left - st.left, b.top - st.top, b.right - st.left, b.bottom - st.top] }) })()'''


def same_options(png, L):
    """一横排的选项：从编号右边截到下一个编号左边，裁掉空白后两两比，画得一样就是孩子分不出来（2026-12-26 火柴棒①③平移一格）"""
    import io
    import numpy as np
    from PIL import Image
    L = sorted(L, key=lambda o: o[1])
    if len(L) < 2 or max(o[2] for o in L) - min(o[2] for o in L) > 40:
        return []
    A = np.asarray(Image.open(io.BytesIO(png)).convert('L')).astype(int)
    gap = min(b[1] - a[1] for a, b in zip(L, L[1:]))
    if gap < 120:
        return []
    cut = []
    for n, x0, y0, x1, y1 in L:
        a = A[max(0, int(y0) - 16):700, int(x1) + 2:int(min(1920, x0 + gap - 6))]
        ink = a < 150
        ys, xs = np.where(ink)
        cut.append((n, ink[ys.min():ys.max() + 1, xs.min():xs.max() + 1] if len(ys) > 200 else None))
    out = []
    for i, (n, a) in enumerate(cut):
        for m, b in cut[i + 1:]:
            if a is None or b is None or abs(a.shape[0] - b.shape[0]) > 4 or abs(a.shape[1] - b.shape[1]) > 4:
                continue
            h, w = min(a.shape[0], b.shape[0]), min(a.shape[1], b.shape[1])
            if (a[:h, :w] != b[:h, :w]).mean() < 0.02:
                out.append(n + m)
    return out


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1920, 'height': 1080})
        msgs = []
        pg.on('console', lambda m: msgs.append(m.text) if '没找到' in m.text else None)
        await pg.goto('file://' + os.path.abspath('render.html'))
        bad = 0
        for si, sc in enumerate(T):
            await pg.evaluate('([i,tm]) => build(i, tm)', [si, sc])
            seen = set()
            times = [bb['start'] + bb['voice'] + 0.25 for bb in sc['beats']] + [sc['dur'] - 0.35]
            for t in times:
                for m in await pg.evaluate(f'layoutReport({t})'):
                    if m not in seen:
                        seen.add(m); bad += 1; print(f'场景{si} @{t:.1f}s  {m}')
            # 倒计时那几秒：说过的限制词画面上要有；几个选项不能画得一样
            for bi, bb in enumerate(sc['beats']):
                if B[si][bi].get('pause', 0) < 5: continue
                await pg.evaluate(f"render({bb['start'] + bb['voice'] + 1.5})")
                tx, said = await pg.evaluate(VIS), ''.join(x['sub'] + x['say'] for x in B[si][:bi + 1])
                for w in LIMIT:
                    if w in said and w not in tx and not (w[0] == '最' and '最' in tx): print(f'⚠ 场景{si} 倒计时：说过「{w}」，画面上没写')
                for m in same_options(await pg.locator('#stage').screenshot(), await pg.evaluate(OPTS)):
                    bad += 1; print(f'场景{si} 倒计时：选项{m[0]}和{m[1]}画得一样，孩子分不出来')
            # 开头空屏：第一个元素超过 1.2 秒才出来
            t = 0.4
            while t < sc['dur'] - 0.6 and await pg.evaluate(f'visibleCount({t})') == 0: t += 0.1
            if t > 1.2: print(f'⚠ 场景{si} 开头空了 {t:.1f} 秒，第一个元素的锚点写 [0, 0.2]')
            # 空屏：第 1 秒以后连着 0.75 秒以上什么都没有（元素锚点等到念到关键词才出来）。末尾 0.6 秒是淡出，不算
            t, run = 1.0, []
            while True:
                empty = t < sc['dur'] - 0.6 and await pg.evaluate(f'visibleCount({t})') == 0
                if empty: run.append(t)
                else:
                    if len(run) >= 4:
                        bad += 1; print(f'场景{si} @{run[0]:.1f}～{run[-1]:.1f}s  空屏：画面上什么都没有，第一个元素的锚点写 [0, 0.2]')
                    run = []
                if t >= sc['dur'] - 0.6: break
                t += 0.25
        for m in msgs: print('⚠', m)
        print('版面自检：', '没有问题' if bad == 0 and not msgs else f'{bad} 处问题，{len(msgs)} 个关键词没对上')
        await b.close()
asyncio.run(main())
