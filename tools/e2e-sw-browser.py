# 离线缓存（sw.js，2026-11-29 国内提速）浏览器测试。
#   本地预览（:8999）在跑、账号 preview@local.test / preview123 存在时运行：
#   PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS=1 /opt/homebrew/opt/python@3.10/bin/python3.10 tools/e2e-sw-browser.py
# 环境变量让 Playwright 能拦到 sw.js 自己发出的请求（不加它，下面的「网慢」「断网」模拟不到）。
# 本机默认不装离线缓存，测试里用 localStorage zhb-sw=1 打开。
# 验：网页存下来；网断了用存的顶上（带 __SUMSUM_STALE）；网慢 8 秒时 2.5 秒左右就先显示存的；
#     网正常时用新的；登录失效后拿旧页顶上，会在后台核对、清掉旧页、显示成没登录的样子。
import asyncio, os, sys, time
from playwright.async_api import async_playwright

BASE = 'http://localhost:8999'
EMAIL, PASSWORD = 'preview@local.test', 'preview123'
ok_n = 0
bad = []


def check(name, cond, info=''):
    global ok_n
    if cond:
        ok_n += 1
        print('✓ ' + name)
    else:
        bad.append(name)
        print('✗ ' + name + ('  ' + str(info) if info != '' else ''))


async def pages(pg):
    return await pg.evaluate("caches.open('zhb-pages').then(c=>c.keys()).then(k=>k.map(r=>new URL(r.url).pathname))")


async def main():
    if os.environ.get('PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS') != '1':
        print('要加 PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS=1 再跑')
        sys.exit(2)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context()
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        mode = {'tag': None, 'how': None}

        async def route(r):
            if mode['tag'] and mode['tag'] in r.request.url:
                if mode['how'] == 'abort':
                    await r.abort()
                    return
                await asyncio.sleep(mode['how'])
            await r.continue_()
        await ctx.route('**/*', route)

        await pg.goto(BASE + '/shudu')
        await pg.evaluate("localStorage.setItem('zhb-sw','1');sessionStorage.setItem('sumsum-profile-later','1')")
        await pg.reload()
        await pg.wait_for_timeout(1500)
        await pg.reload()
        await pg.wait_for_timeout(1200)
        check('离线缓存装上了', await pg.evaluate('!!navigator.serviceWorker.controller'))
        check('打开过的网页存下来了（按路径存）', '/shudu' in await pages(pg), await pages(pg))
        n = await pg.evaluate("caches.open('zhb-assets').then(c=>c.keys()).then(k=>k.length)")
        check('带指纹的 js/css 也存了', n > 10, n)

        mode.update(tag='seed=101', how='abort')
        await pg.goto(BASE + '/shudu?seed=101', wait_until='domcontentloaded')
        await pg.wait_for_timeout(1500)
        check('断网：用存的网页顶上、标了旧页', await pg.evaluate('window.__SUMSUM_STALE||0') == 1)
        check('断网：纸照样出来', await pg.evaluate("document.querySelectorAll('.sheet').length") > 0)

        mode.update(tag='seed=102', how=8)
        t = time.time()
        await pg.goto(BASE + '/shudu?seed=102', wait_until='domcontentloaded')
        el = time.time() - t
        check('网慢 8 秒：2.5 秒左右先显示存的', 2.0 < el < 4.5, '%.1fs' % el)
        check('网慢：显示的是旧页', await pg.evaluate('window.__SUMSUM_STALE||0') == 1)

        mode.update(tag=None, how=None)
        await pg.wait_for_timeout(7000)
        await pg.goto(BASE + '/shudu?seed=103', wait_until='domcontentloaded')
        check('网正常：用新的网页', await pg.evaluate('window.__SUMSUM_STALE||0') == 0)

        # 登录后存下网页，再让登录失效（服务器那边），网页这边不知道
        await pg.goto(BASE + '/')
        if not await pg.is_visible('form[data-view="login"]'):
            await pg.click('.sh-act a.sh-login')
        await pg.fill('form[data-view="login"] input[name="email"]', EMAIL)
        await pg.fill('form[data-view="login"] input[name="password"]', PASSWORD)
        await pg.click('form[data-view="login"] [data-act="submit"]')
        await pg.wait_for_timeout(4000)
        await pg.goto(BASE + '/shudu')
        await pg.wait_for_timeout(1500)
        who = await pg.evaluate("localStorage.getItem('zhb-who')")
        check('记下了这台电脑现在是谁', (who or '').startswith(EMAIL), who)
        await ctx.clear_cookies()
        mode.update(tag='seed=104', how=5)
        await pg.goto(BASE + '/shudu?seed=104', wait_until='domcontentloaded')
        check('登录失效：先拿旧页顶上', await pg.evaluate('window.__SUMSUM_STALE||0') == 1)
        await pg.wait_for_timeout(9000)
        check('核对后显示成没登录', await pg.evaluate('!!(window.SumSum&&SumSum.account&&SumSum.account.state.loggedIn)') is False)
        check('记的身份也改成没登录', await pg.evaluate("localStorage.getItem('zhb-who')") == '')
        mode.update(tag=None, how=None)
        check('全程没有脚本报错', not errs, errs[:3])
        await b.close()
    print('\n%d / %d 通过' % (ok_n, ok_n + len(bad)))
    sys.exit(1 if bad else 0)


asyncio.run(main())
