# 新手引导（2026-12-26）浏览器验收：三步自动打勾、跳过、不再显示换设备也算、重新打开、打印后缩成一行、老用户看不到、默认清单两样。
# 用法：先起本机预览（npx wrangler pages dev . --port 8999 --binding SESSION_SECRET=dev-secret --binding DEV_SHOW_CODE=1），
#   再 uv run --with playwright python tools/e2e-newcomer-browser.py [网址] [截图目录] [只跑哪段：pc / phone / old，不写全跑；三段互不相干，可以同时开]
import json
import subprocess
import sys
import time
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8999'
SHOTS = sys.argv[2] if len(sys.argv) > 2 else ''
PART = sys.argv[3] if len(sys.argv) > 3 else ''
results = []
seq = [0]
G = '#today-guide'


def check(name, ok, extra=''):
    results.append(bool(ok))
    print(('✓ ' if ok else '✗ ') + name + ('' if ok or extra == '' else '  ' + str(extra)), flush=True)


def shot(pg, name):
    if SHOTS:
        pg.screenshot(path='%s/%s.png' % (SHOTS, name))


def new_ctx(b, phone=False):
    c = b.new_context(viewport={'width': 390, 'height': 844} if phone else {'width': 1440, 'height': 900})
    c.set_default_timeout(10000)
    c.add_init_script('window.print = function () { dispatchEvent(new Event("beforeprint")); dispatchEvent(new Event("afterprint")) }')
    return c


def free_limits():
    # 本机测试库：同一地址注册次数的限制先清掉
    subprocess.run(['npx', 'wrangler', 'd1', 'execute', 'lianxizhi', '--local', '--command',
                    "DELETE FROM limits WHERE scope LIKE 'ip%' OR scope = 'all'"], capture_output=True)


def register(ctx):
    pg = ctx.new_page()
    got = []
    pg.on('response', lambda r: got.append(r) if r.url.endswith('/api/auth/register') else None)
    pg.goto(BASE + '/')
    pg.click('[data-wl-signup]')
    for _ in range(4): # 预览服务重载时会把同一次注册发两遍，第二遍按邮箱限流：换个邮箱再来
        free_limits()
        seq[0] += 1
        mail = 'guide-%s%d-%d@test.local' % (PART, int(time.time() * 1000), seq[0])
        n = len(got)
        pg.fill('form[data-view="register"] input[name="email"]', mail)
        pg.fill('form[data-view="register"] input[name="password"]', 'password123')
        if pg.query_selector('form[data-view="register"] [data-ts]'):
            pg.wait_for_function("() => { const i = document.querySelector('[data-ts] input[name=cf-turnstile-response]'); return i && i.value }", timeout=30000)
        pg.click('form[data-view="register"] [data-act="submit"]')
        try:
            pg.wait_for_selector('.code-box', timeout=4000)
            break
        except Exception:
            print('  注册重试：' + (got[-1].text() if len(got) > n else '接口没回应'), flush=True)
    pg.wait_for_selector('.code-box', timeout=1000)
    for box, digit in zip(pg.query_selector_all('.code-box'), json.loads(got[-1].text())['dev_code']):
        box.type(digit)
    pg.wait_for_selector('#td-list li', timeout=30000)
    ready(pg)
    return pg, mail


def ready(pg):
    pg.wait_for_function("() => document.getElementById('td-total').textContent !== '正在出题' && !!document.querySelector('#td-list li')", timeout=60000)
    pg.wait_for_timeout(1200)


def items(pg):
    return pg.eval_on_selector_all('#td-list .td-name', 'e => e.map(x => x.textContent)')


def cur(pg):
    return pg.eval_on_selector_all(G + ' li', 'e => e.map(x => x.className).join("|")')


def errors(pg, box):
    pg.on('pageerror', lambda e: box.append(str(e)))


def profile(pg, grade):
    pg.click(G + ' [data-profile-open]')
    pg.wait_for_selector('.profile-dialog')
    check('没选数学课本时不再说「还在做」', '还在做' not in pg.inner_text('.profile-dialog'))
    if grade == 2:
        pg.click('.profile-dialog [data-pf="grade"] button[data-v="2"]')
    pg.click('.profile-dialog [data-pf="math"] button >> nth=0')
    with pg.expect_navigation():
        pg.click('.profile-dialog [data-pf-save]')
    ready(pg)


with sync_playwright() as p:
    b = p.chromium.launch()
    errs = []

    if PART in ('', 'pc'):
        # 电脑，一年级，一路做完
        c = new_ctx(b)
        pg, mail = register(c)
        errors(pg, errs)
        check('新用户看到卡片，停在档案', cur(pg) == 'todo on|todo|todo', cur(pg))
        check('写了会员到期日', '已送你会员，到' in pg.inner_text(G))
        check('默认只开两样', items(pg) == ['拼音', '口算'], items(pg))
        check('档案的小提醒不重复', '填孩子档案' not in pg.inner_text('#today-marks'))
        shot(pg, 'pc-1')
        profile(pg, 1)
        check('填完档案自动到打印', cur(pg) == 'done|todo on|todo', cur(pg))
        shot(pg, 'pc-2')
        pg.click(G + ' [data-guide="list"]')
        check('「日常清单」点得开', pg.is_visible('#td-config'))
        pg.click('#td-save')
        pg.click(G + ' [data-guide="print"]')
        pg.wait_for_timeout(800)
        check('打印后缩成一行', 'is-line' in pg.get_attribute(G, 'class'), pg.get_attribute(G, 'class'))
        check('缩成一行时不再另外催打分', '还有纸没打分' not in pg.inner_text('#today-marks'))
        shot(pg, 'pc-3')
        pg.wait_for_timeout(3500)
        # 另一台设备打分：直接用打分接口的数据改纸记录
        pg.evaluate("""() => { const S = SumSum.store; S.keys().filter(k => k.startsWith('sumsum:sheet:v1:')).slice(0, 1).forEach(k => {
            const r = S.get(k); r.rating = { all: { level: 'good', at: Date.now() } }; r.doneAt = Date.now(); r.done = true; S.set(k, r) }) }""")
        pg.reload()
        ready(pg)
        check('打过分：收尾一句', 'is-done' in (pg.get_attribute(G, 'class') or '') and pg.is_visible(G), pg.inner_text(G))
        shot(pg, 'pc-4')
        pg.click(G + ' [data-guide="fin"]')
        pg.reload()
        ready(pg)
        check('看过收尾就没了', not pg.is_visible(G))
        pg.goto(BASE + '/help')
        pg.wait_for_selector('[data-guide-again] a')
        pg.click('[data-guide-again] a')
        pg.wait_for_selector('#td-list li', state='attached')
        ready(pg)
        check('使用说明里重新打开：全打勾', cur(pg) == 'done|done|done' and 'guide=' not in pg.url, cur(pg))
        c.close()

    if PART in ('', 'phone'):
        # 手机，二年级：跳过、不再显示、换设备
        c = new_ctx(b, True)
        pg, mail = register(c)
        errors(pg, errs)
        top = pg.evaluate("() => document.querySelector('#today-guide').getBoundingClientRect().top")
        check('手机上卡片在最前面', top < 260, top)
        # 去使用说明看打印、看打分，都能回来接着做
        pg.click(G + ' a[href*="#mark"]')
        pg.wait_for_selector('[data-guide-return]')
        pg.wait_for_timeout(500)
        box = pg.locator('[data-guide-return]').bounding_box()
        check('没轮到第三步也能先看打分；回去的按钮看得见', '#mark' in pg.url and 0 <= box['y'] < 800, box)
        shot(pg, 'phone-help')
        pg.click('[data-guide-return]')
        pg.wait_for_selector('#td-list li')
        ready(pg)
        check('回来还在原来那一步', cur(pg) == 'todo on|todo|todo', cur(pg))
        check('手机不横向溢出', pg.evaluate('() => document.documentElement.scrollWidth <= innerWidth'))
        shot(pg, 'phone-1')
        pg.click(G + ' [data-guide="skip"]')
        check('跳过档案：到打印', cur(pg) == 'skip|todo on|todo', cur(pg))
        check('跳过后小提醒还在', '填孩子档案' in pg.inner_text('#today-marks'))
        shot(pg, 'phone-2')
        pg.click(G + ' [data-guide="back"]')
        check('「现在做」回到档案', cur(pg) == 'todo on|todo|todo', cur(pg))
        profile(pg, 2)
        check('二年级默认口算、识字', items(pg) == ['口算', '识字'], items(pg))
        pg.click(G + ' [data-guide="off"]')
        check('关掉时说在哪重新打开', '重新打开' in pg.inner_text(G))
        pg.wait_for_timeout(4000)
        pg.reload()
        ready(pg)
        check('刷新不再出现', not pg.is_visible(G))
        c2 = new_ctx(b)
        q = c2.new_page()
        errors(q, errs)
        q.goto(BASE + '/')
        q.click('.sh-login')
        q.fill('form[data-view="login"] input[name="email"]', mail)
        q.fill('form[data-view="login"] input[name="password"]', 'password123')
        q.click('form[data-view="login"] [data-act="submit"]')
        q.wait_for_selector('#td-list li', timeout=30000)
        ready(q)
        check('换一台设备也不出现', not q.is_visible(G))
        c2.close()
        c.close()

    if PART in ('', 'old'):
        # 老用户、快到期：改服务器写进网页的登录信息
        def patched(ctx, fn):
            def handle(route):
                r = route.fetch()
                route.fulfill(response=r, body=fn(r.text()))
            ctx.route(BASE + '/', handle)
        import re
        c = new_ctx(b)
        pg, mail = register(c)
        errors(pg, errs)
        patched(c, lambda t: t.replace('__SUMSUM_NEW=true', '__SUMSUM_NEW=false'))
        pg.reload()
        ready(pg)
        check('老用户看不到引导', not pg.is_visible(G))
        check('老用户默认清单不变', len(items(pg)) == 4, items(pg))
        c.unroute(BASE + '/')
        soon = str(int(time.time() * 1000) + 3 * 86400000 - 60000)
        patched(c, lambda t: re.sub(r'"full_until":\d+', '"full_until":' + soon, t))
        pg.reload()
        ready(pg)
        for _ in range(2):
            pg.click(G + ' [data-guide="skip"]')
        check('引导还在时不另外提醒快到期', '还没试过扫码打分' not in pg.inner_text('#today-marks'))
        pg.click(G + ' [data-guide="skip"]')
        check('三步都跳过：卡片没了、剩 3 天提醒一次', not pg.is_visible(G) and '还没试过扫码打分' in pg.inner_text('#today-marks'), pg.inner_text('#today-marks'))
        pg.click('[data-guide-warned]')
        pg.reload()
        ready(pg)
        check('提醒看过不再出', '还没试过扫码打分' not in pg.inner_text('#today-marks'))
        c.close()
    check('页面没有报错', not errs, errs)
    b.close()

print('%d / %d' % (sum(results), len(results)))
sys.exit(0 if all(results) else 1)
