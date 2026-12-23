# 多孩子（2026-11-29 会员第 6 期）浏览器验收。
#   本地预览（:8999）在跑、会员账号 preview@local.test / preview123 存在时运行：
#   /opt/homebrew/opt/python@3.10/bin/python3.10 tools/e2e-kids-browser.py
# 登录时挡掉同步（/api/data），测试数据不进账号的云端记录（同步按真实键名走，node 测试 check-store / check-sync 管）。
# 验：加孩子 → 切到二宝、记录分开；账号菜单和今天页能切；纸角印小名；扫大宝的纸记到大宝名下；删孩子。
import sys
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


def open_profile(pg):
    pg.click('.rail-user')
    pg.click('.rail-menu [data-profile]')
    pg.wait_for_selector('.profile-dialog[open]', timeout=8000)


with sync_playwright() as p:
    br = p.chromium.launch()
    errs = []
    c = br.new_context(viewport={'width': 1440, 'height': 900})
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
    check('会员账号', pg.evaluate('window.__SUMSUM_PLAN') == 'full')
    pg.evaluate("""() => {
      localStorage.removeItem('zhb-kid')
      SumSum.store.set('sumsum:profile:v1', { v: 1, cur: 0, kids: [{ grade: 1, term: 'a', math: 'rj', name: '小米' }] })
      SumSum.store.set('sumsum:kousuan:mode:v1', { kind: 'book', book: 'rj1a', unit: 3 })
      SumSum.store.set('sumsum:shudu:v1', { size: 6 })
    }""")
    pg.goto(BASE + '/kousuan')
    pg.wait_for_timeout(800)

    # ---------- 加孩子 ----------
    open_profile(pg)
    dlg = '.profile-dialog'
    check('档案顶上有孩子页签和「+ 加孩子」', pg.is_visible(dlg + ' [data-pf-kid="kid1"]') and pg.is_visible(dlg + ' [data-pf-add]'))
    check('有小名一栏', pg.input_value(dlg + ' [data-pf-name]') == '小米')
    check('大宝没有删除按钮', not pg.is_visible(dlg + ' [data-pf-del]'))
    pg.screenshot(path='/tmp/kids-dialog.png')
    pg.click(dlg + ' [data-pf-add]')
    pg.wait_for_selector(dlg + '[open] >> text=加一个孩子', timeout=5000)
    check('加孩子：空白档案、学到哪不带大宝的', pg.is_disabled('[data-pf-save]'))
    pg.fill(dlg + ' [data-pf-name]', '小豆')
    pg.click(dlg + ' [data-pf="math"] [data-v="bsd"]')
    pg.select_option('#pf-unit', '1')
    pg.click('[data-pf-save]')
    pg.wait_for_load_state('load')
    pg.wait_for_timeout(1200)
    check('保存后切到二宝', pg.evaluate('SumSum.store.kid()') == 'kid2')
    prof = raw(pg, 'sumsum:profile:v1')
    check('档案里两个孩子、编号 kid1 kid2', [k.get('id') for k in prof['kids']] == ['kid1', 'kid2'] and prof['kids'][1]['name'] == '小豆', prof)
    nm = pg.evaluate('SumSum.profile.mathName(SumSum.profile.get(SumSum.store))')
    check('二宝的档案是北师大版（新孩子口算默认按难度，和新用户一样）', nm == '北师大版一年级上册', nm)
    m2 = raw(pg, 'sumsum:kid2:kousuan:mode:v1')
    check('二宝的口算设置单独存、学到第 2 单元', m2 and m2.get('book') == 'bsd1a' and m2.get('unit') == 1, m2)
    check('大宝的口算设置没动', raw(pg, 'sumsum:kousuan:mode:v1')['book'] == 'rj1a' and raw(pg, 'sumsum:kousuan:mode:v1')['unit'] == 3)
    pg.goto(BASE + '/shudu')
    pg.wait_for_timeout(800)
    sd = pg.evaluate("SumSum.store.get('sumsum:shudu:v1')")
    check('游戏进度也分开：二宝读不到大宝的数独设置', not sd or sd.get('size') != 6, sd)
    check('大宝的数独设置还在原来的键', raw(pg, 'sumsum:shudu:v1')['size'] == 6)

    # ---------- 账号菜单 ----------
    sub = pg.inner_text('.rail-who small')
    check('账号下面写现在是谁', sub == '现在是：小豆', sub)
    pg.click('.rail-user')
    check('菜单里有「切换到 小米」', pg.is_visible('.rail-menu [data-kid-switch="kid1"]') and '切换到 小米' in pg.inner_text('.rail-menu'))
    pg.keyboard.press('Escape')

    # ---------- 纸角小名 ----------
    pg.goto(BASE + '/kousuan')
    pg.wait_for_timeout(1000)
    pg.evaluate("window.dispatchEvent(new Event('beforeprint'))")
    pg.wait_for_timeout(500)
    qr = pg.inner_text('.sheet-qr') if pg.is_visible('.sheet-qr') else ''
    check('纸角二维码旁印小名', '小豆' in qr, qr)
    sheets2 = pg.evaluate("Object.keys(localStorage).filter(k => k.startsWith('sumsum:kid2:sheet:v1:'))")
    check('打出来的纸记在二宝名下', len(sheets2) >= 1, sheets2)

    # ---------- 今天页切换 ----------
    pg.goto(BASE + '/')
    pg.wait_for_timeout(1200)
    check('今天页顶上有两个孩子、二宝亮着', pg.is_visible('#today-kids') and pg.get_attribute('#today-kids [data-kid="kid2"]', 'class') == 'on')
    pg.locator('#today-kids').screenshot(path='/tmp/kids-today.png')
    pg.click('#today-kids [data-kid="kid1"]')
    pg.wait_for_load_state('load')
    pg.wait_for_timeout(1200)
    check('点小米：切回大宝', pg.evaluate('SumSum.store.kid()') == 'kid1' and pg.get_attribute('#today-kids [data-kid="kid1"]', 'class') == 'on')

    # ---------- 扫二宝的纸：手机现在是大宝，记到二宝名下 ----------
    sid = sheets2[0].split(':')[-1] if sheets2 else 'none'
    pg.goto(BASE + '/mark?id=' + sid)
    pg.wait_for_timeout(3500)
    ws = pg.inner_text('#work-sum')
    check('扫二宝的纸：标明是小豆的纸', ws.startswith('小豆的纸'), ws)
    check('扫码不改本机记着的孩子', pg.evaluate("localStorage.getItem('zhb-kid')") in (None, '', 'kid1'))

    # ---------- 删孩子 ----------
    pg.goto(BASE + '/kousuan')
    pg.wait_for_timeout(800)
    pg.evaluate("SumSum.store.setKid('kid2')")
    pg.goto(BASE + '/kousuan')
    pg.wait_for_timeout(800)
    open_profile(pg)
    check('二宝有删除按钮', pg.is_visible(dlg + ' [data-pf-del]'))
    pg.click(dlg + ' [data-pf-del]')
    check('第一次点只换成确认说明', '再点一次' in pg.inner_text(dlg + ' [data-pf-del]') and pg.evaluate('SumSum.store.kid()') == 'kid2')
    pg.click(dlg + ' [data-pf-del]')
    pg.wait_for_load_state('load')
    pg.wait_for_timeout(1200)
    prof = raw(pg, 'sumsum:profile:v1')
    check('删掉后只剩大宝、回到大宝', len(prof['kids']) == 1 and pg.evaluate('SumSum.store.kid()') == 'kid1', prof)
    left = pg.evaluate("Object.keys(localStorage).filter(k => k.startsWith('sumsum:kid2:')).map(k => localStorage.getItem(k))")
    check('二宝的记录都清成空（同步会把云端也清掉）', left and all(v == 'null' for v in left), left[:3])
    pg.goto(BASE + '/')
    pg.wait_for_timeout(1000)
    check('只剩一个孩子：今天页不显示页签', not pg.is_visible('#today-kids'))
    open_profile(pg)
    pg.click(dlg + ' [data-pf-add]')
    pg.wait_for_selector(dlg + '[open] >> text=加一个孩子', timeout=5000)
    pg.click(dlg + ' [data-pf="math"] [data-v="rj"]')
    pg.click('[data-pf-save]')
    pg.wait_for_load_state('load')
    pg.wait_for_timeout(1000)
    check('删了再加：编号不重复用（kid3）', pg.evaluate('SumSum.store.kid()') == 'kid3', pg.evaluate('SumSum.store.kid()'))
    check('全程没有脚本报错', not errs, errs[:3])
    c.close()
    br.close()

print('\n%d / %d 通过' % (ok_n, ok_n + len(bad)))
sys.exit(1 if bad else 0)
