# 人教版二年级口算（2026-12-01）浏览器验收。本地预览（:8999）在跑、会员账号 preview@local.test / preview123 存在时运行：
#   /opt/homebrew/opt/python@3.10/bin/python3.10 tools/e2e-grade2-rj-browser.py
# 登录时挡掉同步（/api/data）。验：档案二年级人教 → 口算按人教二上出、单元列表对、不带「还在做」；
#     第二单元只有 1～6 的乘法和乘加乘减、第三单元出除法；二下第四单元三位数加减能列竖式；知识点卡按人教二下。
import sys, re, datetime
from playwright.sync_api import sync_playwright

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


def qs(pg):
    return pg.eval_on_selector_all('.sheet .q', 'qs => qs.map(q => q.textContent)')


def set_kid(pg, term, unit):
    pg.evaluate("""([term, unit]) => {
      SumSum.store.set('sumsum:profile:v1', { v: 1, cur: 0, kids: [{ grade: 2, term: term, math: 'rj', enroll: 2025, at: '2' + term }] })
      SumSum.store.set('sumsum:kousuan:mode:v1', { kind: 'book', book: 'rj2' + term, unit: unit })
    }""", [term, unit])


with sync_playwright() as p:
    br = p.chromium.launch()
    errs = []
    c = br.new_context(viewport={'width': 1440, 'height': 900})
    c.clock.install(time=datetime.datetime(2026, 10, 10, 10))
    c.route('**/api/data**', lambda r: r.abort())
    # 离开页面时的补推用 keepalive，route 拦不住，直接在页面里挡掉（2026-12-23）
    c.add_init_script("""(() => { const f = window.fetch; window.fetch = (u, o) => String(u && u.url || u).includes('/api/data') ? Promise.reject(new TypeError('blocked')) : f.call(window, u, o) })()""")
    pg = c.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/')
    if not pg.is_visible('form[data-view="login"]'):
        pg.click('.sh-act a.sh-login')
    pg.fill('form[data-view="login"] input[name="email"]', EMAIL)
    pg.fill('form[data-view="login"] input[name="password"]', PASSWORD)
    pg.click('form[data-view="login"] [data-act="submit"]')
    pg.wait_for_timeout(3000)
    pg.goto(BASE + '/kousuan')
    pg.wait_for_timeout(800)
    before = pg.evaluate("() => [localStorage.getItem('sumsum:profile:v1'), localStorage.getItem('sumsum:kousuan:mode:v1')]")
    set_kid(pg, 'a', 1)

    pg.goto(BASE + '/kousuan')
    pg.wait_for_timeout(1000)
    name = pg.inner_text('#k-book-name')
    check('口算页课本：人教版二年级上册、不带「还在做」', name == '人教版二年级上册', name)
    opts = pg.eval_on_selector_all('#k-unit option', 'os => os.map(o => o.textContent)')
    check('单元列表是人教二上的 8 项', len(opts) == 8 and '1～6 的表内乘法' in ''.join(opts) and '7～9' in ''.join(opts), opts)
    q = qs(pg)
    big = [x for x in q if re.search(r'\b[7-9]\s*×|×\s*[7-9]\b', x)]
    check('第二单元：没有 7～9 的口诀、没有除法', q and not big and not any('÷' in x for x in q), (big, q[:6]))
    check('第二单元：有乘加乘减', any(re.search(r'×\s*\d+\s*[+−]', x) for x in q), q)
    pg.screenshot(path='/tmp/rj2a-kousuan.png', full_page=True)
    pg.select_option('#k-unit', '2')
    pg.wait_for_timeout(800)
    q = qs(pg)
    check('第三单元：一半以上是除法', len([x for x in q if '÷' in x]) * 2 >= len(q), q[:8])

    pg.clock.set_system_time(datetime.datetime(2027, 3, 10, 10))
    set_kid(pg, 'b', 4)
    pg.goto(BASE + '/kousuan')
    pg.wait_for_timeout(1000)
    check('二下：人教版二年级下册', pg.inner_text('#k-book-name') == '人教版二年级下册', pg.inner_text('#k-book-name'))
    pg.click('#f-vertical + .seg-ctl [data-v="1"]')
    pg.wait_for_timeout(800)
    nv = pg.evaluate("document.querySelectorAll('.sheet .q-v').length")
    check('第四单元选竖式：三位数加减列竖式', nv > 0, nv)
    pg.screenshot(path='/tmp/rj2b-vertical.png', full_page=True)
    pg.click('#f-vertical + .seg-ctl [data-v="0"]')
    pg.wait_for_timeout(300)

    pg.goto(BASE + '/shuxue/zhishi')
    pg.wait_for_timeout(1200)
    bk = pg.inner_text('#mfc-book') if pg.is_visible('#mfc-book') else ''
    pv = pg.inner_text('#preview')
    check('知识点卡：人教版二年级下册、卡角写人教二下第四单元', '人教版二年级下册' in bk and '正在做' not in bk and '人教二下 · 第四单元' in pv, (bk, pv[:200]))

    check('全程没有脚本报错', not errs, errs[:3])
    # 还原账号本机的档案和口算设置
    pg.evaluate("""(b) => {
      b[0] == null ? localStorage.removeItem('sumsum:profile:v1') : localStorage.setItem('sumsum:profile:v1', b[0])
      b[1] == null ? localStorage.removeItem('sumsum:kousuan:mode:v1') : localStorage.setItem('sumsum:kousuan:mode:v1', b[1])
    }""", before)
    c.close()
    br.close()

print('\n%d / %d 通过' % (ok_n, ok_n + len(bad)))
sys.exit(1 if bad else 0)
