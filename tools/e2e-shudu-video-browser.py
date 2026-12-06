# 数独游戏页的讲解视频（2026-12-06）浏览器验收：
#   1. 没登录打开 /shudu：「数独技巧」框里有封面卡片（时长、三招、免费看）；
#   2. 点卡片 → 就地换成播放器，视频地址是「数独」这一课、服务器不拦（本机没有视频文件，所以是 404 不是 403）；
#   3. 章节按钮、倍速按钮都在，点 1.5× 生效；放大播放 / Esc 收起；
#   4. 没登录打开奥数「数独」这一课：视频不再显示「会员可看」的锁；
#   全程没有脚本报错。
# 用法：本机预览跑着，再 /opt/homebrew/opt/python@3.10/bin/python3.10 tools/e2e-shudu-video-browser.py [--port=8997] [--shots]
import sys
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:' + next((a.split('=')[1] for a in sys.argv if a.startswith('--port=')), '8999')
SHOTS = '--shots' in sys.argv
results = []


def check(name, ok, extra=''):
    results.append(bool(ok))
    print(('✓ ' if ok else '✗ ') + name + ((' → ' + str(extra)) if not ok else ''))


with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome')
    page = br.new_page(viewport={'width': 1440, 'height': 900})
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    gate = {}
    page.on('response', lambda r: gate.__setitem__('s', r.status) if '/v/aoshu/' in r.url else None)

    page.goto(BASE + '/shudu')
    page.wait_for_selector('.guide-video .gv-card', timeout=10000)
    txt = page.inner_text('.guide-video .gv-card')
    check('封面卡片：时长和三招', '4 分 49 秒' in txt and '三招：缺几填几、宫排除、唯一余数' in txt, txt)
    check('封面卡片：写着免费看', '免费看' in txt, txt)
    page.locator('.guide-video .gv-card').scroll_into_view_if_needed()  # 封面图是懒加载，滚到才加载
    check('封面图加载出来', page.wait_for_function("() => { const i = document.querySelector('.gv-thumb img'); return i && i.complete && i.naturalWidth > 0 }", timeout=8000))
    if SHOTS:
        page.locator('.guide').screenshot(path='/tmp/sv-card.png')

    page.click('.guide-video .gv-card')
    page.wait_for_selector('.guide-video video', timeout=5000)
    src = page.get_attribute('.guide-video video', 'src')
    check('点卡片 → 播放器，放的是「数独」这一课', src and src.startswith('/v/aoshu/shudufa'), src)
    page.wait_for_timeout(1500)
    check('服务器不拦（本机没视频文件是 404，不是 403）', gate.get('s') in (200, 206, 404), gate)
    check('章节按钮 9 个', page.locator('.guide-video .video-ch-btn:not(.video-rate-btn)').count() == 9)
    check('倍速按钮 5 个', page.locator('.guide-video .video-rate-btn').count() == 5)
    page.click('.guide-video .video-rate-btn[data-rate="1.5"]')
    check('点 1.5× 生效', page.evaluate("() => document.querySelector('.guide-video video').playbackRate") == 1.5)
    if SHOTS:
        page.locator('.guide').screenshot(path='/tmp/sv-player.png')
    page.click('.guide-video [data-act="big"]')
    check('放大播放', page.locator('.guide-video .video-box.is-big').count() == 1)
    if SHOTS:
        page.screenshot(path='/tmp/sv-big.png')
    page.keyboard.press('Escape')
    check('Esc 收起', page.locator('.guide-video .video-box.is-big').count() == 0)

    page.goto(BASE + '/aoshu?topic=shudufa')
    page.wait_for_selector('#video-group', timeout=10000)
    page.wait_for_timeout(800)
    st = page.evaluate("() => ({ video: !!document.querySelector('#video-group video'), locked: !!document.querySelector('#video-group .video-locked') })")
    check('没登录看奥数「数独」这一课：有播放器、没有锁', st['video'] and not st['locked'], st)
    page.goto(BASE + '/aoshu?topic=xulie')
    page.wait_for_selector('#video-group', timeout=10000)
    page.wait_for_timeout(800)
    st = page.evaluate("() => ({ video: !!document.querySelector('#video-group video'), locked: !!document.querySelector('#video-group .video-locked') })")
    check('别的会员课照旧锁着', st['locked'] and not st['video'], st)
    check('全程没有脚本报错', not errs, errs[:3])
    br.close()

print('\n%d / %d 通过' % (results.count(True), len(results)))
sys.exit(0 if all(results) else 1)
