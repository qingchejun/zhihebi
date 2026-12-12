# 微信里点打印（2026-12-10）浏览器验收：
#   1. 微信 UA（iPhone / 安卓）点「打印」→ 弹出「微信里打印不了」说明，不走真正的打印（beforeprint 不触发）；
#      iPhone 写「在 Safari 中打开」，安卓写「在浏览器打开」；能关掉；
#   2. 普通手机浏览器 UA 点「打印」→ 照常调用打印，不弹说明；
#   3. 各打印页都生效（外壳 shell.js 统一接管）；没有脚本报错。
# 用法：先起本机预览（端口 8999），再 uv run --with playwright python tools/e2e-wechat-print-browser.py
import sys
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:8999'
IOS_WX = ('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) '
          'Mobile/15E148 MicroMessenger/8.0.54(0x18003637) NetType/WIFI Language/zh_CN')
AND_WX = ('Mozilla/5.0 (Linux; Android 14; V2309A Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) '
          'Version/4.0 Chrome/130.0.6723.103 Mobile Safari/537.36 XWEB/1300259 MMWEBSDK/20241103 MicroMessenger/8.0.55.2780(0x28003737) WeChat/arm64 Weixin NetType/WIFI Language/zh_CN ABI/arm64')
IOS_SAFARI = ('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) '
              'Version/18.1 Mobile/15E148 Safari/604.1')
PAGES = ['/kousuan', '/shudu', '/mima', '/migong', '/aoshu']
results = []


def check(name, ok, extra=''):
    results.append(ok)
    print(('✓ ' if ok else '✗ ') + name + ('' if ok or extra == '' else '  ' + str(extra)))


# 真打印会卡住无头浏览器：页面脚本跑之前把原生 print 换成计数（微信分支会再把它覆盖掉）
STUB = "window.__printed = 0; window.__before = 0; window.print = function () { window.__printed++ };" \
       "addEventListener('beforeprint', function () { window.__before++ })"


def open_page(br, ua, path):
    ctx = br.new_context(user_agent=ua, viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    ctx.add_init_script(STUB)
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(BASE + path)
    page.wait_for_selector('#preview .sheet', timeout=15000)
    return ctx, page, errs


with sync_playwright() as p:
    for engine, ua, label, words in [(p.webkit, IOS_WX, 'iPhone 微信', '在 Safari 中打开'),
                                     (p.chromium, AND_WX, '安卓微信', '在浏览器打开')]:
        br = engine.launch()
        for path in PAGES:
            ctx, page, errs = open_page(br, ua, path)
            page.click('#btn-print')
            page.wait_for_timeout(300)
            dlg = page.locator('dialog.wx-print')
            shown = dlg.count() == 1 and dlg.is_visible()
            check(label + ' ' + path + '：点打印 → 弹说明，不真打印',
                  shown and page.evaluate('window.__printed') == 0 and page.evaluate('window.__before') == 0)
            if path == PAGES[0]:
                txt = dlg.inner_text()
                check(label + '：说明写「' + words + '」', words in txt, txt)
                page.click('dialog.wx-print .help-close')
                page.wait_for_timeout(200)
                check(label + '：能关掉', not dlg.is_visible())
                page.screenshot(path='/tmp/wx-print-' + ('ios' if 'iPhone' in label else 'and') + '.png')
            check(label + ' ' + path + '：没有脚本报错', not errs, errs)
            ctx.close()
        br.close()

    br = p.webkit.launch()
    ctx, page, errs = open_page(br, IOS_SAFARI, '/kousuan')
    page.click('#btn-print')
    page.wait_for_timeout(300)
    check('iPhone Safari：点打印照常打印、不弹说明',
          page.evaluate('window.__printed') == 1 and page.locator('dialog.wx-print').count() == 0)
    check('iPhone Safari：没有脚本报错', not errs, errs)
    br.close()

print('\n%d / %d 通过' % (sum(results), len(results)))
sys.exit(0 if all(results) else 1)
