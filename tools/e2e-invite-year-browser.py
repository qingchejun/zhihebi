# 邀请码改一年（2026-12-24）浏览器验收：注册带码 → 验证后一年；体验期补填 → 接着加一年并写清到哪天；
#   会员再填 → 再加；永久会员填 → 提示留给别人、码不作废；到期 → 说「会员已到期」不说体验；后台显示对。
# 用法：先起本机预览（npx wrangler pages dev . --port 8999 --binding SESSION_SECRET=dev-secret --binding DEV_SHOW_CODE=1），
#   本机 D1 已跑过 tools/migrate-20261224-invite-days.sql，再 python tools/e2e-invite-year-browser.py [--shots=目录]
import json, subprocess, sys, time
from datetime import datetime, timedelta
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:8999'
SHOTS = next((a[8:] for a in sys.argv if a.startswith('--shots=')), None)
RUN = str(int(time.time()))[-5:]
DAY = 86400000
results = []


def d1(sql):
    r = subprocess.run(['npx', 'wrangler', 'd1', 'execute', 'lianxizhi', '--local', '--json', '--command', sql], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stdout + r.stderr)
    return json.loads(r.stdout)[0]['results']


def check(name, ok, extra=''):
    results.append(bool(ok))
    print(('✓ ' if ok else '✗ ') + name + ('' if ok else '  ' + str(extra)))


def shot(page, name):
    if SHOTS:
        page.screenshot(path=f'{SHOTS}/{name}.png')


CODES = ['YA2' + RUN.translate(str.maketrans('01', 'XZ')), 'YB2' + RUN.translate(str.maketrans('01', 'XZ')), 'YC2' + RUN.translate(str.maketrans('01', 'XZ')), 'YD2' + RUN.translate(str.maketrans('01', 'XZ'))]
MAILS = [f'year-a{RUN}@test.local', f'year-b{RUN}@test.local']


def user(mail):
    return d1(f"SELECT * FROM users WHERE email='{mail}'")[0]


def register(page, mail, code=None):
    page.goto(BASE + '/#register')
    page.wait_for_selector('dialog.account-dialog[open] form[data-view="register"]')
    page.fill('dialog [name="email"]', mail)
    page.fill('dialog [name="password"]', 'password123')
    if code:
        page.fill('dialog form[data-view="register"] [name="invite"]', code)
    with page.expect_response('**/api/auth/register') as r:
        page.click('dialog [data-act="submit"]')
    body = r.value.json()
    before = user(mail)
    for box, digit in zip(page.query_selector_all('.code-box'), body['dev_code']):
        box.type(digit)
    page.wait_for_selector('.rail-vip', timeout=30000)
    page.wait_for_load_state('networkidle')
    return before


def redeem(page, code):
    page.goto(BASE + '/huiyuan')
    page.evaluate("SumSum.accountUI.open('account')")
    f = page.locator('dialog.account-dialog[open] [data-redeem]')
    if not f.count():
        return None
    f.locator('[name="invite"]').fill(code)
    f.locator('button').click()
    page.wait_for_function("() => { const m = document.querySelector('dialog [data-redeem-msg]'); return m && !m.hidden && m.textContent }")
    t = page.inner_text('dialog [data-redeem-msg]')
    shot(page, 'redeem')
    return t


def zh(t):
    d = datetime.fromtimestamp(t / 1000)
    return f'{d.year} 年 {d.month} 月 {d.day} 日'


d1('DELETE FROM limits')
for c in CODES:
    d1(f"INSERT INTO invites(id,code,note,created_at) VALUES('y-{c}','{c}','一年测试',0)")

with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome')
    errs = []

    def tab(w=1360):
        pg = br.new_context(viewport={'width': w, 'height': 850}).new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        return pg

    a = tab()
    before = register(a, MAILS[0], CODES[0])
    ua = user(MAILS[0])
    now = time.time() * 1000
    check('带码注册：验证前还不是会员', before['full_until'] == 0 and before['plan'] == 'free', before)
    check('带码注册：验证后一年，不是永久', ua['plan'] == 'free' and abs(ua['full_until'] - now - 365 * DAY) < 120000, ua)
    a.goto(BASE + '/huiyuan')
    a.wait_for_function("() => document.querySelector('[data-hy-state]').textContent.includes('用到')")
    check('会员页写用到哪天', zh(ua['full_until']) in a.inner_text('[data-hy-state]'), a.inner_text('[data-hy-state]'))
    tag = a.inner_text('[data-vip-tag]')
    y = datetime.fromtimestamp(ua['full_until'] / 1000).year
    check('侧栏跨年的带年份', str(y) in tag, tag)
    check('常见问题写一年', '开通一年会员' in a.inner_text('.hy-faq') and '永久' not in a.inner_text('.hy-faq'))
    shot(a, 'huiyuan')

    b = tab()
    register(b, MAILS[1])
    ub = user(MAILS[1])
    check('不带码：7 天体验', abs(ub['full_until'] - time.time() * 1000 - 7 * DAY) < 120000, ub)
    t = redeem(b, CODES[1])
    ub2 = user(MAILS[1])
    check('体验期补填：在体验到期日上加一年', ub2['full_until'] == ub['full_until'] + 365 * DAY and ub2['plan'] == 'free', (ub, ub2))
    check('补填后写清加了一年、到哪天', t and '一年' in t and zh(ub2['full_until']) in t, t)
    b.wait_for_timeout(2600)
    t = redeem(b, CODES[2])
    check('没到期再填：再加一年', user(MAILS[1])['full_until'] == ub['full_until'] + 730 * DAY, t)
    b.wait_for_timeout(2600)
    check('用过的码再填：提示不对', '不对' in (redeem(b, CODES[2]) or ''))

    d1(f"UPDATE users SET plan='full' WHERE email='{MAILS[1]}'")
    b.wait_for_timeout(1500)
    b.goto(BASE + '/huiyuan')
    r = b.evaluate("c => fetch('/api/auth/redeem', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({invite:c})}).then(async r => [r.status, (await r.json()).error])", CODES[3])
    check('永久会员填码：提示留给别人，码没用掉', r[0] == 409 and '留给别人' in r[1] and d1(f"SELECT claimed_by FROM invites WHERE code='{CODES[3]}'")[0]['claimed_by'] is None, r)
    b.goto(BASE + '/huiyuan')
    b.wait_for_function("() => document.querySelector('[data-hy-state]').textContent.includes('永久')")
    check('永久会员照旧显示永久', b.inner_text('[data-vip-tag]') == '永久')

    # 后台
    d1(f"UPDATE users SET admin=1 WHERE email='{MAILS[1]}'")
    b.wait_for_timeout(1500)
    b.goto(BASE + '/admin')
    b.click('[data-tab="users"]')
    row = b.locator('tr', has_text=MAILS[0]).first
    check('后台：一年会员显示会员和到期日，不是体验中', '会员' in row.inner_text() and str(y) in row.inner_text() and '体验中' not in row.inner_text(), row.inner_text())
    shot(b, 'admin-users')
    b.click('[data-tab="invites"]')
    check('后台：邀请码标一年', '一年' in b.locator('tr', has_text=CODES[3][:4]).first.inner_text())
    shot(b, 'admin-invites')

    # 到期
    d1(f"UPDATE users SET created_at=created_at-{400 * DAY}, full_until={int(time.time() * 1000) - DAY} WHERE email='{MAILS[0]}'")
    a.wait_for_timeout(1500)
    a.goto(BASE + '/huiyuan')
    a.wait_for_function("() => document.querySelector('[data-hy-state]').textContent.includes('到期')")
    check('到期：会员页说会员到期，不说 7 天体验', '7 天' not in a.inner_text('[data-hy-state]'), a.inner_text('[data-hy-state]'))
    a.goto(BASE + '/')
    a.wait_for_selector('#today-marks p')
    check('到期：今天页说会员已经到期', '会员已经到期' in a.inner_text('#today-marks'), a.inner_text('#today-marks'))
    m = tab(390)
    m.goto(BASE + '/huiyuan')
    m.wait_for_timeout(500)
    check('手机：会员页不横向滚动', m.evaluate('document.documentElement.scrollWidth <= innerWidth'))
    check('全程没有脚本报错', not errs, errs)
    br.close()

ids = ','.join("'" + user(x)['id'] + "'" for x in MAILS)
for t, c in [('sessions', 'uid'), ('data', 'user_id'), ('tokens', 'user_id'), ('users', 'id')]:
    d1(f'DELETE FROM {t} WHERE {c} IN ({ids})')
d1("DELETE FROM invites WHERE id LIKE 'y-Y%' AND note='一年测试'")
print(f'\n{sum(results)} / {len(results)} 通过')
sys.exit(0 if all(results) else 1)
