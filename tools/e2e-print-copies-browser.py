# 打印多份（2026-12-12）浏览器验收：
#   口算、奥数、复习卷、数独、迷宫：「打印份数」点到 3 份后，
#   1. 题目页按人分好（第 1 份整套、第 2 份整套、第 3 份整套），每张页脚标「第 N 份」；
#   2. 答案页 / 解析页 / 讲解页只有一份，答案页排在最后；
#   3. 顶栏摘要写着「3 份」；没有脚本报错。
# 用法：先起本机预览（npx wrangler pages dev . --port 8999 --binding SESSION_SECRET=dev-secret --binding DEV_SHOW_CODE=1；会注册一个本机测试账号），再 uv run --with playwright python tools/e2e-print-copies-browser.py
import json
import sys
import time
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8999'
results = []


def check(name, ok, extra=''):
    results.append(ok)
    print(('✓ ' if ok else '✗ ') + name + ('' if ok or extra == '' else '  ' + str(extra)))


ORDER_JS = """() => Array.from(document.querySelectorAll('#preview > .sheet')).map(el => {
  const kind = el.getAttribute('data-kind')
  const once = /-ans\\b|\\bsheet-ans\\b|\\bsheet-sol\\b/.test(el.className) || kind === 'sol' || kind === 'lesson'
  if (once) return kind === 'lesson' ? 'L' : 'A'
  const m = (el.querySelector('.sheet-foot') || {}).textContent || ''
  const c = m.match(/第 (\\d) 份/)
  return c ? c[1] : '?'
})"""


def set_copies(page, sel, n):
    page.fill(sel, str(n))
    page.dispatch_event(sel, 'change')
    page.wait_for_timeout(600)


def verify(page, name, n, need_answer=True, qr=False):
    order = page.evaluate(ORDER_JS)
    work = [x for x in order if x not in ('A', 'L')]
    per = len(work) // n if n else 0
    expect = []
    for c in range(1, n + 1):
        expect += [str(c)] * per
    check(name + '：题目页按人分好', work == expect and per > 0, order)
    answers = [i for i, x in enumerate(order) if x == 'A']
    if need_answer:
        check(name + '：答案页只有一份、排在最后', answers and answers[-1] == len(order) - 1 and all(order[i] == 'A' for i in range(answers[0], len(order))) and len(answers) < per * n + 1, order)
    s = page.text_content('#work-sum') or ''
    check(name + '：顶栏写着 ' + str(n) + ' 份', (str(n) + ' 份') in s, s)
    if qr:
        q = page.evaluate("""() => { const all = document.querySelectorAll('#preview .sheet-qr'); const first = document.querySelector('#preview > .sheet:not([data-kind=lesson])');
          return [all.length, !!(all[0] && all[0].closest('.sheet') && /第 1 份/.test(all[0].closest('.sheet').textContent))] }""")
        check(name + '：二维码只印在第 1 份上', q == [1, True], q)


with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome')
    ctx = br.new_context(viewport={'width': 1400, 'height': 900})
    errs = []

    # 注册一个本机测试账号（本地 D1，带 7 天体验 = 会员）：复习卷要登录，会员纸上才印二维码
    reg = ctx.new_page()
    got = []
    reg.on('response', lambda r: got.append(r) if r.url.endswith('/api/auth/register') else None)
    reg.goto(BASE + '/')
    reg.wait_for_selector('[data-wl-signup]', timeout=10000)
    reg.click('[data-wl-signup]')
    reg.fill('form[data-view="register"] input[name="email"]', 'copies-%d@test.local' % int(time.time()))
    reg.fill('form[data-view="register"] input[name="password"]', 'password123')
    if reg.query_selector('form[data-view="register"] [data-ts]'):
        reg.wait_for_function("() => { const i = document.querySelector('[data-ts] input[name=cf-turnstile-response]'); return i && i.value }", timeout=30000)
    reg.click('form[data-view="register"] [data-act="submit"]')
    reg.wait_for_selector('.code-box', timeout=30000)
    code = json.loads(got[-1].text())['dev_code']
    for box, digit in zip(reg.query_selector_all('.code-box'), code):
        box.type(digit)
    reg.wait_for_selector('#today-cards', timeout=30000)
    reg.close()

    def open_page(path):
        page = ctx.new_page()
        page.on('pageerror', lambda e: errs.append(path + ' ' + str(e)))
        page.goto(BASE + path)
        page.wait_for_selector('#preview .sheet', timeout=15000)
        return page

    pg = open_page('/kousuan?answerPage=true')
    set_copies(pg, '#f-copies', 3)
    verify(pg, '口算', 3, qr=True)
    set_copies(pg, '#f-copies', 1)
    check('口算：改回 1 份不再标「第几份」', '份' not in ''.join(pg.evaluate(ORDER_JS)) and '?' in pg.evaluate(ORDER_JS), pg.evaluate(ORDER_JS))

    pg = open_page('/aoshu')
    pg.evaluate("() => { const a = document.getElementById('f-anspage'); if (!a.checked) a.click() }")
    pg.wait_for_timeout(600)
    set_copies(pg, '#f-copies', 3)
    verify(pg, '奥数', 3, qr=True)

    pg = open_page('/fuxi')
    pg.evaluate("() => { const a = document.getElementById('fx-ans'); if (!a.checked) a.click() }")
    pg.wait_for_timeout(600)
    set_copies(pg, '#fx-copies', 3)
    verify(pg, '复习卷', 3, qr=True)

    for path in ['/shudu', '/migong']:
        pg = open_page(path)
        pg.evaluate("() => { const a = document.getElementById('f-anspage'); if (a && !a.checked) a.click() }")
        pg.wait_for_timeout(600)
        set_copies(pg, '#f-copies', 3)
        verify(pg, path, 3)

    check('没有脚本报错', not errs, errs)
    br.close()

print('\n%d/%d 通过' % (sum(results), len(results)))
sys.exit(0 if all(results) else 1)
