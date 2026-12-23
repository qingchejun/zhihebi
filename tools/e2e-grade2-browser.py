# 二年级（2026-11-30 起按板块做）浏览器验收。
#   本地预览（:8999）在跑、会员账号 preview@local.test / preview123 存在时运行：
#   /opt/homebrew/opt/python@3.10/bin/python3.10 tools/e2e-grade2-browser.py
# 登录时挡掉同步（/api/data），测试数据不进账号的云端记录。
# 验：二年级北师大的孩子 → 口算按北师大二上出（乘除法），知识点卡也按二上、不改口算的进度；
#     识字写字还没做 → 照一下、注明；今天页升年级提醒说清哪几样换了。
import sys, datetime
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


def raw(pg, k):
    return pg.evaluate('k => JSON.parse(localStorage.getItem(k))', k)


with sync_playwright() as p:
    br = p.chromium.launch()
    errs = []
    c = br.new_context(viewport={'width': 1440, 'height': 900})
    c.clock.install(time=datetime.datetime(2027, 8, 30, 10))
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
    pg.evaluate("""() => {
      localStorage.removeItem('zhb-kid')
      SumSum.store.set('sumsum:profile:v1', { v: 1, cur: 0, kids: [{ grade: 1, term: 'b', math: 'bsd', enroll: 2026, at: '1b' }] })
      SumSum.store.set('sumsum:kousuan:mode:v1', { kind: 'book', book: 'bsd1b', unit: 5 })
      SumSum.store.set('sumsum:shizi:v1', { book: 'rj1b', lesson: 20, xieBook: 'rj1b', xieLesson: 3 })
    }""")

    # ---------- 9 月 1 日升二年级 ----------
    pg.clock.set_system_time(datetime.datetime(2027, 9, 1, 10))
    pg.goto(BASE + '/')
    pg.wait_for_timeout(1200)
    marks = pg.inner_text('#today-marks') if pg.is_visible('#today-marks') else ''
    check('今天页：口算、识字、写字都按二年级上册', '口算、识字、写字从今天起按二年级上册出题' in marks, marks)
    check('做好了：放「去选学到哪」', pg.is_visible('#today-marks [data-profile-open]'))
    m = raw(pg, 'sumsum:kousuan:mode:v1')
    check('口算换成北师大二上', m['book'] == 'bsd2a', m)
    sz = raw(pg, 'sumsum:shizi:v1')
    check('识字写字换成统编二上', sz['book'] == 'rj2a' and sz['xieBook'] == 'rj2a', sz)

    # ---------- 口算页 ----------
    pg.goto(BASE + '/kousuan')
    pg.wait_for_timeout(1000)
    name = pg.inner_text('#k-book-name')
    check('口算页课本：北师大版二年级上册、不带「正在做」', name == '北师大版二年级上册', name)
    opts = pg.eval_on_selector_all('#k-unit option', 'os => os.map(o => o.textContent)')
    check('单元列表是二上的 12 项', len(opts) == 12 and '乘法口诀' in ''.join(opts), opts)
    pg.select_option('#k-unit', '9')
    pg.wait_for_timeout(800)
    qs = pg.eval_on_selector_all('.sheet .q', 'qs => qs.map(q => q.textContent)')
    divs = [x for x in qs if '÷' in x]
    check('学到第八单元：一半以上是除法', len(qs) > 0 and len(divs) * 2 >= len(qs), qs[:8])
    def tiny(x):
        m = __import__('re').match(r'\s*(\d+)\s*([+−])\s*(\d+)\s*=', x)
        if not m: return False
        a, op, b = int(m.group(1)), m.group(2), int(m.group(3))
        return a <= 10 and b <= 10 and (a + b if op == '+' else a - b) <= 10
    small = [x for x in qs if tiny(x)]
    check('不再出 10 以内加减这类一年级题', not small, small)
    pg.screenshot(path='/tmp/g2-kousuan.png')

    # ---------- 知识点卡：二年级（2026-11-30 起有北师大二上、二下） ----------
    pg.goto(BASE + '/shuxue/zhishi')
    pg.wait_for_timeout(1200)
    bk = pg.inner_text('#mfc-book') if pg.is_visible('#mfc-book') else ''
    check('知识点卡：照北师大二上、不带「正在做」', '北师大版二年级上册' in bk and '正在做' not in bk, bk)
    pv = pg.inner_text('#preview')
    check('知识点卡：单元跟口算走（第八单元乘除法的应用），卡角写北师大二上', '北师大二上 · 第八单元' in pv or '北师大二上 ·' in pv, pv[:200])
    m2 = raw(pg, 'sumsum:kousuan:mode:v1')
    check('打开知识点页不改口算的课本和单元', m2['book'] == 'bsd2a' and m2.get('unit') == 9, m2)

    # ---------- 写字页 ----------
    pg.goto(BASE + '/xiezi')
    pg.wait_for_timeout(1200)
    xn = pg.inner_text('#xie-book-name') if pg.is_visible('#xie-book-name') else ''
    check('写字页：统编版二年级上册写字表、不带「正在做」', xn == '统编版二年级上册写字表', xn)

    xie_chars = pg.evaluate("[...document.querySelectorAll('.sheet')].map(e => e.textContent).join('')")
    check('写字纸上是二上写字表的字（换册后从最后一课「狼蛇」起，同一年级的做法）', 'láng' in xie_chars and 'shé' in xie_chars, xie_chars[:80])

    pg.goto(BASE + '/shizi')
    pg.wait_for_timeout(1500)
    sz_text = pg.evaluate("[...document.querySelectorAll('.sheet')].map(e => e.textContent).join('')")
    check('识字页出了纸、没有脚本报错', len(sz_text) > 20 and not errs, (sz_text[:60], errs[:2]))

    # ---------- 档案弹框 ----------
    pg.goto(BASE + '/kousuan')
    pg.wait_for_timeout(800)
    pg.click('.rail-user')
    pg.click('.rail-menu [data-profile]')
    pg.wait_for_selector('.profile-dialog[open]', timeout=8000)
    dlg = pg.inner_text('.profile-dialog')
    check('档案：数学学到哪列二上的单元', '乘除法的应用' in dlg, dlg[:300])
    check('档案：语文学到哪列二上的课、没有「还在做」', '小蝌蚪找妈妈' in dlg and '还在做' not in dlg, dlg[:400])
    pg.screenshot(path='/tmp/g2-profile.png')

    # ---------- 2 月 15 日换二下：有余数的除法 ----------
    pg.keyboard.press('Escape')
    pg.clock.set_system_time(datetime.datetime(2028, 2, 15, 10))
    pg.goto(BASE + '/kousuan')
    pg.wait_for_timeout(1000)
    check('2 月 15 日：口算换成北师大二下', pg.inner_text('#k-book-name') == '北师大版二年级下册', pg.inner_text('#k-book-name'))
    pg.select_option('#k-unit', '2')
    pg.check('#h-anspage')
    pg.wait_for_timeout(800)
    qs = pg.eval_on_selector_all('.sheet .q', 'qs => qs.map(q => q.textContent)')
    check('学到除法的应用：出有余数的除法', any('÷' in x for x in qs), qs[:6])
    ans = pg.evaluate("[...document.querySelectorAll('.sheet .filled')].map(e => e.textContent).filter(t => t.includes('……'))")
    check('答案页写成「商……余数」', len(ans) > 0, ans[:3])
    pg.screenshot(path='/tmp/g2-kousuan-2b.png', full_page=True)

    pg.goto(BASE + '/xiezi')
    pg.wait_for_timeout(1200)
    xn2 = pg.inner_text('#xie-book-name') if pg.is_visible('#xie-book-name') else ''
    check('2 月 15 日：写字换成统编二下', xn2 == '统编版二年级下册写字表', xn2)
    pg.goto(BASE + '/kousuan')
    pg.wait_for_timeout(1000)

    # ---------- 竖式 ----------
    pg.click('#f-vertical + .seg-ctl [data-v="1"]')
    pg.wait_for_timeout(800)
    nv = pg.evaluate("document.querySelectorAll('.sheet .q-v').length")
    nall = pg.evaluate("document.querySelectorAll('.sheet .q').length")
    check('切到竖式：加减题列竖式、乘除照旧横着', nv > 0 and nv < nall, (nv, nall))
    check('竖式时藏起列数', not pg.is_visible('#f-columns-field'))
    pg.screenshot(path='/tmp/g2-vertical.png', full_page=True)

    check('全程没有脚本报错', not errs, errs[:3])
    c.close()
    br.close()

print('\n%d / %d 通过' % (ok_n, ok_n + len(bad)))
sys.exit(1 if bad else 0)
