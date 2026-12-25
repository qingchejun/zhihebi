# 分享图（og:image，1200×630）：左边写板块名，右边放这个板块真实出的一张纸。改了板块名、版面后重跑一次。
#   先起本机预览（npx wrangler pages dev . --port 8999 --binding SESSION_SECRET=dev-secret），再
#   /opt/homebrew/opt/python@3.10/bin/python3.10 tools/shoot-og.py [--port=8999] [只做哪几张，如 kousuan]
# 不登录截（纸上没有二维码）。首页那张用 img/samples 里的三张样张。
import base64, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'img' / 'og'
PORT = next((a.split('=')[1] for a in sys.argv if a.startswith('--port=')), '8999')
BASE = 'http://127.0.0.1:' + PORT
ONLY = [a for a in sys.argv[1:] if not a.startswith('--')]

# 图名 → (网址, 取第几张纸, 大字, 小字)
PAGES = {
    'kousuan': ('/kousuan?carryMode=carryonly', 0, '口算题生成器', '按进位退位出题，附答案'),
    'aoshu': ('/aoshu?topic=yiduobushao', 0, '小学奥数思维题', '讲解页、练习题、分步解析'),
    'shudu': ('/shudu', 0, '儿童数独', '四宫格到九宫格，不用猜'),
    'huochai': ('/huochai', 0, '火柴棒等式题', '动一根火柴，让算式变对'),
    'mima': ('/mima', 0, '密码推理题', '读线索，一步步推出密码'),
    'migong': ('/migong', 0, '儿童迷宫', '拿笔从起点画到出口'),
    'zhizhi': ('/zhizhi', 0, '数织游戏', '按数字涂格子，涂完是一幅画'),
    'zuoyou': ('/zuoyou', 0, '左右练习题', '一年级分清左和右'),
    'coushifa': ('/kousuan/coushifa', 0, '凑十法练习题', '20 以内进位加法'),
    'poshifa': ('/kousuan/poshifa', 1, '破十法练习题', '20 以内退位减法'),
    'home': (None, 0, '少报班，少看屏', '今天错，明天练'),
}


def data(b, mime):
    return 'data:%s;base64,%s' % (mime, base64.b64encode(b).decode())


MARK = data((ROOT / 'icons' / 'mark.svg').read_bytes(), 'image/svg+xml')
CSS = '''*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;position:relative;background:#eceef2;color:#1a1d24;font-family:"PingFang SC",sans-serif}
.t{position:absolute;left:72px;top:0;height:630px;width:560px;display:flex;flex-direction:column;justify-content:center}
.b{display:flex;align-items:center;gap:14px;font:34px "Kaiti SC",KaiTi;margin-bottom:46px}.b img{width:48px;height:48px}
h1{font:400 76px/1.2 "Kaiti SC",KaiTi;white-space:nowrap}p{margin-top:22px;font-size:32px;color:#4a5160;white-space:nowrap}
.p{position:absolute;background:#fff;box-shadow:0 10px 34px rgba(20,30,50,.18)}'''


def card(title, sub, papers):
    return '<!doctype html><meta charset="utf-8"><style>%s</style>%s<div class="t"><div class="b"><img src="%s">纸和笔</div><h1>%s</h1><p>%s</p></div>' % (
        CSS, papers, MARK, title, sub)


with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome')
    web = br.new_page(viewport={'width': 1600, 'height': 1300}, device_scale_factor=2, locale='zh-CN')
    out = br.new_page(viewport={'width': 1200, 'height': 630})
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (path, index, title, sub) in PAGES.items():
        if ONLY and name not in ONLY:
            continue
        if path:
            web.goto(BASE + path)
            web.wait_for_selector('#preview .sheet', timeout=20000)
            web.wait_for_timeout(1000)
            png = web.query_selector_all('#preview .sheet')[index].screenshot()
            papers = '<img class="p" style="left:690px;top:56px;width:450px" src="%s">' % data(png, 'image/png')
        else:
            papers = ''.join('<img class="p" style="left:%dpx;top:%dpx;width:330px;transform:rotate(%ddeg)" src="%s">' % (
                x, y, r, data((ROOT / 'img' / 'samples' / (n + '.jpg')).read_bytes(), 'image/jpeg'))
                for n, x, y, r in [('shizi', 660, 120, -5), ('pinyin', 860, 130, 5), ('kousuan', 760, 90, 0)])
        out.set_content(card(title, sub, papers))
        out.wait_for_timeout(200)
        out.screenshot(path=str(OUT / (name + '.jpg')), type='jpeg', quality=86)
        print('✓', name)
    br.close()
