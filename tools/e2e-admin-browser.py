# 后台改版（2026-12-01，原「邀请码管理」）浏览器验收：
#   1. 非管理员打开 /admin 只看到「只有管理员能看」；
#   2. 管理员：四个页签（概览、用户、邀请码、订单）；概览按家庭数（不算管理员）；
#   3. 用户页：家长一行写「在用」、来源是邀请码备注、近 7 天几天几张；点邮箱看到当天印的纸；
#   4. 标成测试号后概览的家庭数减一，再点「算进统计」恢复；
#   5. 邀请码页「用得怎么样」写状态；
#   6. 家长在奥数页播放讲解视频 → 本机记下看到哪儿、同步上云 → 后台用户表「看过 1」、视频页签这一课 1 户、点开看到课名；
#   全程没有脚本报错；跑完删掉测试账号。（本机 R2 要有 lianxizhi-video/aoshu/xulie.mp4）
# 用法：先起本机预览（npx wrangler pages dev . --port 8999 --binding SESSION_SECRET=dev-secret --binding DEV_SHOW_CODE=1），再
#   /opt/homebrew/opt/python@3.10/bin/python3.10 tools/e2e-admin-browser.py
import json, random, subprocess, time
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:8999'
SHOTS = '--shots' in __import__('sys').argv  # 加 --shots 存截图到 /tmp/admin-*.png
STAMP = int(time.time())
results = []


def d1(sql):
    r = subprocess.run(['npx', 'wrangler', 'd1', 'execute', 'lianxizhi', '--local', '--command', sql, '--json'], capture_output=True, text=True)
    try:
        return json.loads(r.stdout)[0]['results']
    except Exception:
        return []


d1("DELETE FROM limits WHERE scope LIKE 'ip%' OR scope = 'all'")


def check(name, ok, extra=''):
    results.append(bool(ok))
    print(('✓ ' if ok else '✗ ') + name + ((' → ' + str(extra)) if not ok else ''))


def make_invite(note):
    code = ''.join(random.choice('ABCDEFGHJKMNPQRSTUVWXYZ23456789') for _ in range(8))
    d1(f"INSERT INTO invites(id,code,note,created_at) VALUES ('e2e-{code}','{code}','{note}',0)")
    return code


def register(page, email, invite):
    codes = []
    page.on('response', lambda r: codes.append(r) if r.url.endswith('/api/auth/register') else None)
    page.goto(BASE + '/')
    page.wait_for_selector('[data-wl-signup]', timeout=10000)
    page.click('[data-wl-signup]')
    page.wait_for_selector('dialog.account-dialog form[data-view="register"]', timeout=5000)
    page.fill('form[data-view="register"] input[name="email"]', email)
    page.fill('form[data-view="register"] input[name="password"]', 'password123')
    page.fill('form[data-view="register"] input[name="invite"]', invite)
    page.click('form[data-view="register"] [data-act="submit"]')
    page.wait_for_selector('.code-box', timeout=30000)
    body = json.loads(codes[-1].text())
    for box, digit in zip(page.query_selector_all('.code-box'), body['dev_code']):
        box.type(digit)
    page.wait_for_selector('#today-cards .dk-shelf', timeout=30000)
    return d1(f"SELECT id FROM users WHERE email='{email}'")[0]['id']


with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome')  # 正式版 Chrome：自带的 Chromium 放不了 mp4（H.264）
    errs = []
    boss_mail = f'boss-{STAMP}@test.local'
    kid_mail = f'mom-{STAMP}@test.local'

    # 家长：邀请码备注「测试妈妈」，今天印了一张口算（直接写一条纸记录）
    kctx = br.new_context(viewport={'width': 1440, 'height': 900})
    kp = kctx.new_page()
    kid = register(kp, kid_mail, make_invite('测试妈妈'))
    now = int(time.time() * 1000)
    day = time.strftime('%Y-%m-%d')
    rec = json.dumps({'id': 'e2eadm1', 'module': 'kousuan', 'title': '口算 · e2e 后台', 'date': day, 'printedAt': now - 60000,
                      'units': [], 'items': [], 'rating': None, 'wrong': None}, ensure_ascii=False).replace("'", "''")
    d1(f"INSERT INTO data(user_id,key,value,updated_at) VALUES ('{kid}','sumsum:sheet:v1:e2eadm1','{rec}',{now})")
    # 家长看奥数视频：静音播放，跳到快结束，等它记下、推上云
    kp.goto(BASE + '/aoshu?topic=xulie')
    kp.wait_for_selector('#video-group video', timeout=15000)
    kp.evaluate("""async () => { const v = document.querySelector('#video-group video'); v.muted = true; await v.play();
      await new Promise(r => setTimeout(r, 800)); v.currentTime = v.duration * 0.95; await new Promise(r => setTimeout(r, 1500)) }""")
    vlog = kp.evaluate("() => JSON.parse(localStorage.getItem('sumsum:aoshu:videos:v1') || 'null')")
    check('奥数页播放视频：本机记下 1 次、看完', bool(vlog) and vlog.get('xulie', {}).get('n') == 1 and vlog['xulie'].get('done'), vlog)
    synced = []
    for _ in range(20):
        synced = d1(f"SELECT value FROM data WHERE user_id='{kid}' AND key='sumsum:aoshu:videos:v1'")
        if synced:
            break
        time.sleep(1)
    check('看视频的记录同步上云', bool(synced), synced)
    kp.goto(BASE + '/admin')
    kp.wait_for_selector('#admin-root .admin-note', timeout=15000)
    kp.wait_for_function("() => !document.querySelector('#admin-root').innerText.includes('正在检查')", timeout=15000)
    check('非管理员：只有管理员能看', '只有管理员' in kp.inner_text('#admin-root'), kp.inner_text('#admin-root'))
    r = kp.evaluate("async () => (await fetch('/api/admin/users/sheets?id=x')).status")
    check('非管理员调看纸接口 → 403', r == 403, r)

    # 管理员
    ctx = br.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append(str(e)))
    boss = register(page, boss_mail, make_invite('e2e'))
    d1(f"UPDATE users SET admin=1 WHERE id='{boss}'")
    page.goto(BASE + '/admin')
    page.wait_for_selector('.admin-tabs', timeout=15000)
    check('标题叫「管理员后台」', page.inner_text('.work-title') == '管理员后台' and '管理员后台' in page.title(), page.title())
    tabs = page.eval_on_selector_all('.admin-tabs button', 'els => els.map(e => e.textContent)')
    check('五个页签', tabs == ['概览', '用户', '视频', '邀请码', '订单'], tabs)
    tiles = page.eval_on_selector_all('.admin-tile span', 'els => els.map(e => e.textContent)')
    check('概览有家庭、打开、打印、坚持、看视频、新注册、订单', len(tiles) == 7 and tiles[3] == '本周坚持 3 天以上' and tiles[4] == '近 7 天看过奥数视频', tiles)
    fam0 = int(page.inner_text('.admin-tile:first-child b'))
    printed = int(page.inner_text('.admin-tile:nth-child(3) b'))
    check('概览：近 7 天打印过的至少 1 家', printed >= 1, printed)

    if SHOTS: page.screenshot(path='/tmp/admin-overview.png')
    page.click('[data-tab="users"]')
    row = page.locator('tr', has=page.locator(f'[data-open="{kid}"]'))
    txt = row.inner_text()
    check('用户页：家长写「在用」、来源带邀请码备注、近 7 天 1 天 1 张', '在用' in txt and '测试妈妈' in txt and '1 天' in txt and '1 张' in txt and '口算' in txt, txt)
    check('管理员自己不在「全部」里', page.query_selector(f'[data-open="{boss}"]') is None)
    page.click(f'[data-open="{kid}"]')
    page.wait_for_selector('.admin-detail .admin-day', timeout=15000)
    check('点邮箱：看到今天印的纸和「没打分」', '口算 · e2e 后台' in page.inner_text('.admin-detail') and '没打分' in page.inner_text('.admin-detail'), page.inner_text('.admin-detail'))
    check('用户表「视频」写看过 1、看完 1', '看过 1 · 看完 1' in txt, txt)
    check('点开看到看过的视频课名', '数列找规律' in page.inner_text('.admin-detail') and '看完' in page.inner_text('.admin-detail'), page.inner_text('.admin-detail'))

    if SHOTS: page.screenshot(path='/tmp/admin-users.png')
    page.click(f'[data-hide="{kid}"]')
    page.click('[data-tab="overview"]')
    check('标成测试号：家庭数减一', int(page.inner_text('.admin-tile:first-child b')) == fam0 - 1)
    page.click('[data-tab="users"]')
    page.click('[data-filter="hidden"]')
    page.click(f'[data-hide="{kid}"]')
    page.click('[data-tab="overview"]')
    check('算进统计：家庭数恢复', int(page.inner_text('.admin-tile:first-child b')) == fam0)

    page.click('[data-tab="videos"]')
    vrow = page.locator('tr', has_text='数列找规律').first.inner_text()
    check('视频页签：数列找规律至少 1 户看过', vrow.split('\t')[2].strip() not in ('—', '0'), vrow)
    if SHOTS: page.screenshot(path='/tmp/admin-videos.png')
    page.click('[data-tab="invites"]')
    inv = page.locator('tr', has_text=kid_mail).first.inner_text()
    check('邀请码页：用得怎么样写「在用」', '在用' in inv, inv)
    page.click('[data-tab="orders"]')
    check('订单页能打开', '已付' in page.inner_text('#admin-root'))
    check('没有脚本报错', not errs, errs)

    for uid in [kid, boss]:
        d1(f"DELETE FROM data WHERE user_id='{uid}'")
        d1(f"DELETE FROM sessions WHERE uid='{uid}'")
        d1(f"DELETE FROM invites WHERE claimed_by='{uid}'")
        d1(f"DELETE FROM users WHERE id='{uid}'")
    br.close()

print('\n%d / %d 通过' % (sum(results), len(results)))
