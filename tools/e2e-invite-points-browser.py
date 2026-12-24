# 邀请积分（2026-12-24）浏览器验收：朋友从链接注册（码自动填好、14 天）→ 用两天 → 邀请人看到到账 → 兑换加一年；
#   同一浏览器自己邀请自己不算；补填推荐码；永久会员换码；后台看和取消；打完 5 张提一句；手机宽度。
# 用法：同 tools/e2e-invite-year-browser.py，本机 D1 要先跑过 tools/migrate-20261225-points.sql。[--shots=目录]
import json, subprocess, sys, time
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:8999'
SHOTS = next((a[8:] for a in sys.argv if a.startswith('--shots=')), None)
RUN = str(int(time.time()))[-6:]
DAY = 86400000
results, errs = [], []
sys.stdout.reconfigure(line_buffering=True)  # 边跑边写：最后关浏览器偶尔会卡住，结果也看得到


def d1(sql):
    r = subprocess.run(['npx', 'wrangler', 'd1', 'execute', 'lianxizhi', '--local', '--json', '--command', sql], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stdout + r.stderr)
    return json.loads(r.stdout)[0]['results']


def check(name, ok, extra=''):
    results.append(bool(ok))
    print(('✓ ' if ok else '✗ ') + name + ('' if ok else '  ' + str(extra)[:400]))


def shot(page, name):
    if SHOTS:
        page.screenshot(path=f'{SHOTS}/{name}.png')


mail = lambda k: f'pts-{k}{RUN}@test.local'
user = lambda k: d1(f"SELECT * FROM users WHERE email='{mail(k)}'")[0]
refrow = lambda k: d1(f"SELECT r.* FROM referrals r JOIN users u ON u.id=r.invitee WHERE u.email='{mail(k)}'")


def register(page, k, url='/#register', code=None):
    d1('DELETE FROM limits')
    page.goto(BASE + url)
    page.wait_for_selector('dialog.account-dialog[open] form[data-view="register"]')
    box = page.input_value('dialog form[data-view="register"] [name="invite"]')
    page.fill('dialog [name="email"]', mail(k))
    page.fill('dialog [name="password"]', 'password123')
    if code is not None:
        page.fill('dialog form[data-view="register"] [name="invite"]', code)
    shot(page, 'register-' + k)
    with page.expect_response('**/api/auth/register') as r:
        page.click('dialog [data-act="submit"]')
    page.wait_for_selector('.code-box')  # 响应回来时格子可能还没画出来
    for b, digit in zip(page.query_selector_all('.code-box'), r.value.json()['dev_code']):
        b.type(digit)
    page.wait_for_selector('.rail-vip', timeout=30000)
    page.wait_for_load_state('networkidle')
    return box


def sheet(i, done):
    return {'id': i, 'module': 'kousuan', 'title': '口算', 'date': time.strftime('%Y-%m-%d'), 'printedAt': int(time.time() * 1000), 'units': [{'key': 'all', 'label': '口算'}],
            'items': [{'key': str(n), 'unit': 'all', 'label': f'{n}+1='} for n in range(4)], 'ref': None, 'applied': None,
            'rating': {'all': {'level': 'good', 'at': int(time.time() * 1000)}} if done else None, 'wrong': [] if done else None}


def use(page, i, done=False):
    """走网站自己的同步：存一张纸，等推上去"""
    page.goto(BASE + '/kousuan')
    page.wait_for_load_state('networkidle')
    with page.expect_response(lambda r: r.url.endswith('/api/data/push') and 'sheet:v1:' + i in (r.request.post_data or ''), timeout=15000) as r:
        page.evaluate("([k, v]) => SumSum.store.set(k, v)", ['sumsum:sheet:v1:' + i, sheet(i, done)])
    return r.value.status


def invite(page):
    page.goto(BASE + '/invite')
    page.wait_for_selector('.iv-n')
    return page.inner_text('[data-iv]')


with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome')

    def tab(w=1360, h=900):
        pg = br.new_context(viewport={'width': w, 'height': h}, permissions=['clipboard-read', 'clipboard-write']).new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        return pg

    out = tab()
    out.goto(BASE + '/invite')
    check('没登录：回首页登录，记着要回来', 'next=%2Finvite' in out.url, out.url)

    a = tab()
    register(a, 'a')
    a.click('[data-account-menu]')
    a.click('.rail-menu [data-invite]')
    a.wait_for_selector('.iv-n')
    t = a.inner_text('[data-iv]')
    code = a.inner_text('.iv-hint .iv-code')
    check('账号菜单能进；0 分，按钮点不了', a.is_disabled('[data-iv-redeem]') and '还差 1000 分' in t and len(code) == 6, t)
    shot(a, 'invite-new')
    a.click('[data-iv-copy="msg"]')
    a.wait_for_function("() => document.querySelector('[data-iv-copy=msg]').textContent === '复制好了'")
    clip = a.evaluate('navigator.clipboard.readText()')
    check('复制整段：有链接和推荐码', f'?r={code}' in clip and f'推荐码 {code}' in clip and '<' not in clip, clip)

    f = tab()
    box = register(f, 'f', '/?r=' + code)
    uf = user('f')
    check('朋友点链接：注册框自动填好推荐码', box == code, box)
    check('朋友体验 14 天', abs(uf['full_until'] - time.time() * 1000 - 14 * DAY) < 120000, uf)
    check('注册完网址里不留推荐码', '?r=' not in f.url, f.url)
    f.goto(BASE + '/?r=' + code)
    f.wait_for_timeout(500)
    check('已登录的人点推荐链接：停在今天页', f.url.split('?')[0] == BASE + '/', f.url)
    check('邀请页：用了 0 天，写到哪天前', '还差 2 天' in invite(a))
    check('用第一天', use(f, 'aaaaa2') == 200 and refrow('f')[0]['day1'] and not refrow('f')[0]['day2'])
    d1(f"UPDATE referrals SET day1='2026-01-01' WHERE invitee='{uf['id']}'")
    use(f, 'aaaaa3')
    check('用第二天：到账', refrow('f')[0]['status'] == 'credited', refrow('f'))
    t = invite(a)
    check('邀请人看到 200 分、+200 到账', a.inner_text('.iv-n').startswith('200') and '+200 到账' in t and mail('f') not in t, t)

    # 同一个浏览器：退出再注册
    a.goto(BASE + '/')
    a.evaluate('SumSum.account.logout()')
    a.wait_for_timeout(500)
    register(a, 's', '/?r=' + code)
    check('同一浏览器自己邀请自己：不算，照常注册', refrow('s')[0]['status'] == 'rejected' and user('s')['full_until'] > time.time() * 1000 + 13 * DAY, refrow('s'))

    # 没带码注册，账号页补填
    b = tab()
    register(b, 'b')
    ub = user('b')
    b.evaluate("SumSum.accountUI.open('account')")
    b.fill('dialog [data-redeem] [name="invite"]', code.lower())
    check('6 位码不加横线', b.input_value('dialog [data-redeem] [name="invite"]') == code)
    b.click('dialog [data-redeem] button')
    b.wait_for_function("() => { const m = document.querySelector('dialog [data-redeem-msg]'); return m && !m.hidden && m.textContent }")
    t = b.inner_text('dialog [data-redeem-msg]')
    check('补填推荐码：加 7 天，说清到哪天', user('b')['full_until'] == ub['full_until'] + 7 * DAY and '7 天会员' in t, t)

    # 兑换
    a2 = tab()
    a2.goto(BASE + '/#login')
    a2.wait_for_selector('dialog [name="email"]')
    a2.fill('dialog [name="email"]', mail('a'))
    a2.fill('dialog [name="password"]', 'password123')
    a2.click('dialog [data-act="submit"]')
    a2.wait_for_selector('.rail-vip', timeout=30000)
    ua = user('a')
    for i in range(4):
        d1(f"INSERT INTO points(id,uid,delta,kind,ref,created_at) VALUES('e2e-{RUN}-{i}','{ua['id']}',200,'invite','e2e-{RUN}-{i}',{int(time.time() * 1000)})")
    invite(a2)
    check('满 1000 分：按钮能点', a2.is_enabled('[data-iv-redeem]'))
    shot(a2, 'invite-1000')
    a2.dblclick('[data-iv-redeem]')
    a2.wait_for_function("() => document.querySelector('[data-iv-note]').textContent.includes('换好了')")
    check('兑换：接在原到期日后面加一年，双击只扣一次', user('a')['full_until'] == ua['full_until'] + 365 * DAY and a2.inner_text('.iv-n').startswith('0'), user('a'))
    check('侧栏到期日跟着变，有兑换记录', time.strftime('%Y', time.localtime(user('a')['full_until'] / 1000)) in a2.inner_text('[data-vip-tag]') and '换一年会员' in a2.inner_text('[data-iv]'))
    shot(a2, 'invite-done')

    # 永久会员 + 后台
    d1(f"UPDATE users SET plan='full', admin=1 WHERE id='{ua['id']}'")
    for i in range(4, 9):
        d1(f"INSERT INTO points(id,uid,delta,kind,ref,created_at) VALUES('e2e-{RUN}-{i}','{ua['id']}',200,'invite','e2e-{RUN}-{i}',{int(time.time() * 1000)})")
    invite(a2)
    check('永久会员：按钮写换邀请码', '邀请码' in a2.inner_text('[data-iv-redeem]'))
    a2.click('[data-iv-redeem]')
    a2.wait_for_function("() => document.querySelector('[data-iv-note]').textContent.includes('换好了')")
    gift = a2.locator('.iv-table .iv-code').first.inner_text()
    check('永久会员：拿到一张没用过的邀请码', len(gift) == 9 and '还没用' in a2.inner_text('[data-iv]'), gift)
    shot(a2, 'invite-forever')
    g = tab()
    register(g, 'g', code=gift)
    check('码给朋友：开通一年', abs(user('g')['full_until'] - time.time() * 1000 - 365 * DAY) < 120000)
    check('换码的人看到用掉了', '已经用掉' in invite(a2))
    a2.goto(BASE + '/admin')
    a2.click('[data-tab="referrals"]')
    t = a2.inner_text('#admin-root')
    check('后台：谁邀请了谁、不算的原因', mail('f') in t and '同一浏览器' in t and '已到账' in t, t)
    shot(a2, 'admin-referrals')
    a2.on('dialog', lambda d: d.accept())
    a2.click(f'[data-refcancel="{uf["id"]}"]')
    a2.wait_for_function("() => document.querySelector('#admin-root').innerText.includes('已取消')")
    check('后台取消：余额变负', d1(f"SELECT SUM(delta) AS n FROM points WHERE uid='{ua['id']}'")[0]['n'] == -200)

    # 打完 5 张提一句
    f.goto(BASE + '/kousuan')
    f.wait_for_load_state('networkidle')
    f.evaluate("list => list.forEach(r => SumSum.store.set('sumsum:sheet:v1:' + r.id, r))", [sheet('bbbbb' + str(i), True) for i in range(2, 6)] + [sheet('ccccc2', False)])
    f.wait_for_timeout(3000)
    f.goto(BASE + '/mark?id=ccccc2')
    f.wait_for_selector('.mcard-main')
    check('打分前不提', f.locator('.mp-tip').count() == 0)
    f.locator('.mcard-main button', has_text='全对').first.click()
    f.locator('.mcard-main button', has_text='提交').first.click()
    f.wait_for_selector('.mcard-main .ok')
    check('打到第 5 张：提一句', f.locator('.mp-tip').count() == 1 and '换一年会员' in f.inner_text('.mp-tip'), f.locator('.mpanel').inner_text())
    shot(f, 'mark-tip')
    f.click('[data-tip-off]')
    check('点不再提示：没了，也记住了', f.locator('.mp-tip').count() == 0 and f.evaluate("localStorage.getItem('zhihebi:invite-tip')") == 'off')

    # 到期、上锁的地方
    d1(f"UPDATE users SET full_until={int(time.time() * 1000) - DAY} WHERE id='{uf['id']}'")
    f.wait_for_timeout(1200)
    f.goto(BASE + '/')
    f.wait_for_selector('#today-marks p')
    check('今天页到期提醒：能邀请朋友换', '邀请 5 位朋友' in f.inner_text('#today-marks'), f.inner_text('#today-marks'))
    f.goto(BASE + '/huiyuan')
    check('会员页有一问', '邀请 5 位朋友' in f.inner_text('.hy-faq'))
    f.goto(BASE + '/help#invite')
    check('使用说明有一节', '1000 分换一年会员' in f.inner_text('#invite'))

    ck = b.context.cookies()
    m = br.new_context(viewport={'width': 390, 'height': 800}, device_scale_factor=2)
    m.add_cookies(ck)
    m = m.new_page()
    m.on('pageerror', lambda e: errs.append(str(e)))
    invite(m)
    check('手机：不横向滚动', m.evaluate('document.documentElement.scrollWidth <= innerWidth'))
    shot(m, 'invite-phone')
    check('全程没有脚本报错', not errs, errs)
    br.close()

for u in d1(f"SELECT id FROM users WHERE email LIKE 'pts-%{RUN}@test.local'"):
    for t, c in [('sessions', 'uid'), ('data', 'user_id'), ('tokens', 'user_id'), ('refcodes', 'uid'), ('points', 'uid'), ('referrals', 'inviter'), ('invites', 'claimed_by'), ('users', 'id')]:
        d1(f"DELETE FROM {t} WHERE {c}='{u['id']}'")
print(f'\n{sum(results)} / {len(results)} 通过')
sys.exit(0 if all(results) else 1)
