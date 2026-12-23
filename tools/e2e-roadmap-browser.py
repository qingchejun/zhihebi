# 路线图「我想要」（2026-12-23）浏览器验收：
#   没登录能打开、不收录 → 点「我想要」弹注册框 → 注册完回来自动记上 → 再点一项、取消一项、刷新还在 →
#   管理员后台概览看得到票数 → 删账号时一起删掉 → 手机宽度不横向滚动 → 全程没有脚本报错。
# 用法：先起本机预览（npx wrangler pages dev . --port 8999 --binding SESSION_SECRET=dev-secret --binding DEV_SHOW_CODE=1），
#   本机 D1 已跑过 tools/migrate-20261223-roadmap.sql，再 uv run --with playwright python tools/e2e-roadmap-browser.py [--port=8999] [--shots=目录]
import json, subprocess, sys, time
from playwright.sync_api import sync_playwright

ARG = dict(a[2:].split('=', 1) for a in sys.argv[1:] if '=' in a)
BASE = 'http://127.0.0.1:' + ARG.get('port', '8999')
SHOTS = ARG.get('shots')
MAIL = 'roadmap-%d@test.local' % int(time.time())
results = []


def d1(sql):
    r = subprocess.run(['npx', 'wrangler', 'd1', 'execute', 'lianxizhi', '--local', '--json', '--command', sql], capture_output=True, text=True)
    try:
        return json.loads(r.stdout)[0]['results']
    except Exception:
        return None


def check(name, ok, extra=''):
    results.append(bool(ok))
    print(('✓ ' if ok else '✗ ') + name + ('' if ok else '  ' + str(extra)))


def shot(page, name):
    if SHOTS:
        page.screenshot(path='%s/%s.png' % (SHOTS, name))


d1("DELETE FROM limits WHERE scope LIKE 'ip%' OR scope = 'all'")
BTN = '[data-item="%s"] [data-rm-want]'
with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome')
    page = br.new_page(viewport={'width': 1440, 'height': 1000})
    errs, codes = [], []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.on('response', lambda r: codes.append(r) if r.url.endswith('/api/auth/register') else None)
    r = page.goto(BASE + '/roadmap')
    page.wait_for_selector('[data-item]')
    check('没登录能打开，8 项都在', r.status == 200 and page.url.endswith('/roadmap') and page.locator('[data-item]').count() == 8, page.url)
    check('不收录', page.get_attribute('meta[name="robots"]', 'content') == 'noindex')
    shot(page, 'desktop')
    page.click(BTN % 'grade3')
    page.wait_for_selector('dialog.account-dialog[open] form[data-view="register"]', timeout=8000)
    check('没登录点了 → 弹注册框，说明原因', '想要哪个' in page.inner_text('dialog.account-dialog[open]'))
    page.fill('form[data-view="register"] input[name="email"]', MAIL)
    page.fill('form[data-view="register"] input[name="password"]', 'password123')
    page.click('form[data-view="register"] [data-act="submit"]')
    page.wait_for_selector('.code-box', timeout=30000)
    for box, digit in zip(page.query_selector_all('.code-box'), json.loads(codes[-1].text())['dev_code']):
        box.type(digit)
    try:
        page.wait_for_selector((BTN % 'grade3') + '[aria-pressed="true"]', timeout=20000)
        ok = True
    except Exception:
        ok = False
    check('注册完回来，刚才点的那项自动记上', ok, page.url)
    for dlg in ['dialog[open] [data-close]', 'dialog[open] .dlg-x']:
        if page.locator(dlg).count():
            page.locator(dlg).first.click()
    page.goto(BASE + '/roadmap')
    page.wait_for_selector((BTN % 'grade3') + '[aria-pressed="true"]', timeout=15000)
    page.click(BTN % 'english')
    page.wait_for_selector((BTN % 'english') + '[aria-pressed="true"]')
    page.click(BTN % 'grade3')
    page.wait_for_selector((BTN % 'grade3') + '[aria-pressed="false"]')
    page.reload()
    page.wait_for_selector((BTN % 'english') + '[aria-pressed="true"]', timeout=15000)
    check('取消和新点的刷新后都还对', page.locator('[aria-pressed="true"][data-rm-want]').count() == 1)
    shot(page, 'voted')
    uid = d1("SELECT id FROM users WHERE email='%s'" % MAIL)[0]['id']
    check('不是管理员看不到票数', page.evaluate("fetch('/api/admin/roadmap').then(r => r.status)") == 403)
    check('不带 JSON 的 POST → 422', page.evaluate("fetch('/api/roadmap', {method:'POST'}).then(r => r.status)") == 422)
    # 另造一个验证过的家庭投「三年级」：管理员自己的票不算，别的家庭的要算
    d1("INSERT INTO users(id,email,pw_hash,pw_salt,pwver,verified,created_at) VALUES('e2e-rm','%s','x','x',1,1,%d)" % ('fam-' + MAIL, int(time.time() * 1000)))
    d1("INSERT INTO roadmap_votes(uid,item,created_at) VALUES('e2e-rm','grade3',1)")
    d1("UPDATE users SET admin=1 WHERE id='%s'" % uid)
    page.goto(BASE + '/admin')
    page.wait_for_selector('.admin-roadmap', timeout=15000)
    check('后台概览列出 8 项', page.locator('.admin-roadmap tbody tr').count() == 8)
    top = page.inner_text('.admin-roadmap tbody tr:first-child')
    check('后台：别的家庭点的算 1 家、排最前，管理员自己的不算', '三年级' in top and 'fam-' + MAIL in top and page.locator('.admin-roadmap td:nth-child(2)', has_text='1').count() == 1, top)
    shot(page, 'admin')
    page.goto(BASE + '/huiyuan')
    check('会员页有路线图链接', page.locator('main a[href="/roadmap"]').count() == 1)
    page.goto(BASE + '/help#changelog')
    check('更新记录有路线图链接', page.locator('#changelog a[href="/roadmap"]').count() == 1)
    page.set_viewport_size({'width': 390, 'height': 844})
    page.goto(BASE + '/roadmap')
    page.wait_for_selector('[data-item]')
    check('手机宽度不横向滚动', page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
    shot(page, 'phone')
    check('全程没有脚本报错', not errs, errs)
    # 删账号走网站自己的接口，确认票一起清掉
    d1("UPDATE users SET admin=0 WHERE id='%s'" % uid)
    pw = json.loads(codes[-1].request.post_data)['password']
    st = page.evaluate("pw => fetch('/api/auth/delete', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({password: pw})}).then(r => r.status)", pw)
    left = d1("SELECT COUNT(*) AS n FROM roadmap_votes WHERE uid='%s'" % uid)
    check('删账号时票一起删掉', st == 200 and left and left[0]['n'] == 0, (st, left))
    br.close()
for t, c in [('roadmap_votes', 'uid'), ('sessions', 'uid'), ('data', 'user_id'), ('tokens', 'user_id'), ('users', 'id')]:
    d1("DELETE FROM %s WHERE %s IN ('%s','e2e-rm')" % (t, c, uid))
print('\n%d / %d 通过' % (sum(results), len(results)))
sys.exit(0 if all(results) else 1)
