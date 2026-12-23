# 孩子档案二期（2026-11-29：入学年份、按日期自动升年级换学期、今天页提醒、没做的年级）浏览器验收。
#   本地预览（:8999）在跑、账号 preview@local.test / preview123 存在时运行（登录时挡掉同步，不改账号的云端记录）：
#   /opt/homebrew/opt/python@3.10/bin/python3.10 tools/e2e-profile-v2-browser.py
# 用 Playwright 的假时钟把日期拨到 2026-11-29、2027-02-15、2027-09-01 看自动换。截图存 /tmp/pf-v2-*.png。
import sys, json, datetime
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


def at(y, m, d):
    return datetime.datetime(y, m, d, 10, 0, 0)


def store(pg, k):
    return pg.evaluate('k => JSON.parse(localStorage.getItem(k))', k)


with sync_playwright() as p:
    br = p.chromium.launch()
    errs = []

    # ---------- 11 月第一次填档案 ----------
    ctx = br.new_context(viewport={'width': 1440, 'height': 900})
    ctx.clock.install(time=at(2026, 11, 29))
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/shuxue/zhishi')
    pg.wait_for_selector('.profile-dialog[open]', timeout=15000)
    dlg = '.profile-dialog'
    check('第一次：学期按日期预选好上学期，只等选数学课本',
          pg.get_attribute(dlg + ' [data-pf="term"] [data-v="a"]', 'class') == 'on' and pg.is_disabled('[data-pf-save]'))
    check('入学默认今年秋季', pg.input_value('[data-pf-enroll]') == '2026')
    check('写明下一次自动换', '2027 年 2 月 15 日 起自动换成一年级下学期' in pg.inner_text(dlg), pg.inner_text(dlg + ' .pf-auto'))
    pg.click(dlg + ' [data-pf="math"] [data-v="rj"]')
    pg.screenshot(path='/tmp/pf-v2-wide.png')
    box = pg.locator(dlg).bounding_box()
    check('弹框放大了（比原来的 480 宽）', box['width'] > 700, box)
    subj = pg.locator(dlg + ' .pf-subjects > section').all()
    b0, b1 = subj[0].bounding_box(), subj[1].bounding_box()
    check('数学、语文左右并排', abs(b0['y'] - b1['y']) < 2 and b1['x'] > b0['x'] + 100, (b0, b1))

    pg.select_option('[data-pf-enroll]', '2025')
    # 2026-12-01 起人教版口算有二年级了：口算、识字、写字都做好，档案里不再提示「还在做」
    check('改入学年份：年级跟着变成二年级、不再提示还在做',
          pg.get_attribute(dlg + ' [data-pf="grade"] [data-v="2"]', 'class') == 'on' and '还在做' not in pg.inner_text(dlg))
    pg.click(dlg + ' [data-pf="grade"] [data-v="1"]')
    check('点回一年级：入学年份跟着回到 2026', pg.input_value('[data-pf-enroll]') == '2026')
    pg.click(dlg + ' [data-pf="term"] [data-v="b"]')
    check('11 月点下学期：写明手动选的、2 月 15 日起又自动', '学期是手动选的' in pg.inner_text(dlg) and '2027 年 2 月 15 日' in pg.inner_text(dlg))
    pg.click(dlg + ' [data-pf="term"] [data-v="a"]')
    pg.click('[data-pf-save]')
    pg.wait_for_selector(dlg, state='detached', timeout=5000)
    pf = store(pg, 'sumsum:profile:v1')['kids'][0]
    check('存下入学年份、年级学期', pf.get('enroll') == 2026 and pf['grade'] == 1 and pf['term'] == 'a' and not pf.get('manual'), pf)
    ctx.close()

    # ---------- 换学期：登录看「今天」页。挡掉同步（/api/data），假日期不写进测试账号的云端记录 ----------
    c = br.new_context(viewport={'width': 1440, 'height': 900})
    c.clock.install(time=at(2026, 11, 29))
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
      SumSum.store.set('sumsum:profile:v1', { v: 1, cur: 0, kids: [{ grade: 1, term: 'a', math: 'rj', enroll: 2026, at: '1a' }] })
      SumSum.store.set('sumsum:kousuan:mode:v1', { kind: 'book', book: 'rj1a', unit: 4 })
      SumSum.store.set('sumsum:shizi:v1', { book: 'rj1a', lesson: 20, xieBook: 'rj1a', xieLesson: 3 })
      SumSum.store.set('sumsum:progress-at:v1', { math: Date.now() - 60 * 864e5, yuwen: Date.now() - 60 * 864e5 })
    }""")

    # 2 月 15 日：先打开口算页
    pg.clock.set_system_time(at(2027, 2, 15))
    pg.goto(BASE + '/kousuan')
    pg.wait_for_timeout(800)
    m = store(pg, 'sumsum:kousuan:mode:v1')
    check('2 月 15 日先开口算页：口算就换成一下、单元重来', m['book'] == 'rj1b' and m.get('unit') != 4, m)
    check('口算页课本一行是一年级下册', '一年级下册' in pg.inner_text('#k-book-name'), pg.inner_text('#k-book-name'))
    check('识字、写字也换成一下', store(pg, 'sumsum:shizi:v1')['xieBook'] == 'rj1b')
    pg.goto(BASE + '/')
    pg.wait_for_timeout(1000)
    marks = pg.inner_text('#today-marks') if pg.is_visible('#today-marks') else ''
    check('今天页提醒：已经换到一年级下册、要重新选学到哪', '已经换到一年级下册了' in marks and pg.is_visible('#today-marks [data-profile-open]'), marks)
    check('同一天不再问「三周没改」', '三周没改' not in marks, marks)
    pg.locator('#today-marks').screenshot(path='/tmp/pf-v2-today.png')
    pg.click('#today-marks [data-pf-seen]')
    pg.wait_for_timeout(200)
    check('点「知道了」：提醒收起', '已经换到' not in (pg.inner_text('#today-marks') if pg.is_visible('#today-marks') else ''))
    pg.reload()
    pg.wait_for_timeout(1000)
    check('刷新后也不再出现', '已经换到' not in (pg.inner_text('#today-marks') if pg.is_visible('#today-marks') else ''))

    # 9 月 1 日：升二年级（人教版口算 12-01 起有二上了）
    pg.clock.set_system_time(at(2027, 9, 1))
    pg.goto(BASE + '/')
    pg.wait_for_timeout(1000)
    marks = pg.inner_text('#today-marks') if pg.is_visible('#today-marks') else ''
    check('9 月 1 日：今天页说换到二年级上册、口算也跟着换', '二年级上册' in marks and '口算' in marks, marks)
    check('识字写字有二上了：放「去选学到哪」', pg.is_visible('#today-marks [data-profile-open]'))
    pg.goto(BASE + '/kousuan')
    pg.wait_for_timeout(800)
    check('口算页：照人教版二年级上册出', pg.inner_text('#k-book-name') == '人教版二年级上册', pg.inner_text('#k-book-name'))
    pg.evaluate("document.querySelector('[data-profile-open]').click()")
    pg.wait_for_selector('.profile-dialog[open]', timeout=5000)
    check('档案里是二年级上学期', pg.get_attribute('.profile-dialog [data-pf="grade"] [data-v="2"]', 'class') == 'on' and
          pg.get_attribute('.profile-dialog [data-pf="term"] [data-v="a"]', 'class') == 'on')
    c.close()

    # ---------- 手机宽度 ----------
    c = br.new_context(viewport={'width': 390, 'height': 800})
    c.clock.install(time=at(2026, 11, 29))
    pg = c.new_page()
    pg.goto(BASE + '/shuxue/zhishi')
    pg.wait_for_selector('.profile-dialog[open]', timeout=15000)
    pg.click('.profile-dialog [data-pf="math"] [data-v="rj"]')
    subj = pg.locator('.profile-dialog .pf-subjects > section').all()
    check('手机上数学、语文上下排', subj[1].bounding_box()['y'] > subj[0].bounding_box()['y'] + 50)
    w = pg.evaluate("document.querySelector('.profile-dialog').scrollWidth <= document.querySelector('.profile-dialog').clientWidth + 1")
    check('手机上不横向溢出', w)
    pg.screenshot(path='/tmp/pf-v2-phone.png')
    c.close()

    check('全程没有脚本报错', not errs, errs[:3])
    br.close()

print('\n%d / %d 通过' % (ok_n, ok_n + len(bad)))
sys.exit(1 if bad else 0)
