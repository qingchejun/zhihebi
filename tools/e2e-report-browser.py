# 「有错？」用户报错（2026-12-24）浏览器验收：
#   各页面都有入口、点开选项对、自动带上哪张纸 → 识字卡片选读音、提交、存对 → 没登录弹登录框 → 打印不出现 →
#   后台「报错」页签合并、听读音、收起 → 手机宽度不横向滚动 → 删账号一起删 → 全程没有脚本报错。
# 用法：先起本机预览（npx wrangler pages dev . --port 8999 --binding SESSION_SECRET=dev-secret --binding DEV_SHOW_CODE=1），
#   本机 D1 已跑过 tools/migrate-20261224-reports.sql，再 python tools/e2e-report-browser.py [--port=8999] [--shots=目录]
import json, subprocess, sys, time
from playwright.sync_api import sync_playwright

ARG = dict(a[2:].split('=', 1) for a in sys.argv[1:] if '=' in a)
BASE = 'http://127.0.0.1:' + ARG.get('port', '8999')
SHOTS = ARG.get('shots')
MAIL = 'report-%d@test.local' % int(time.time())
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


def opened(page, url):
    page.goto(BASE + url)
    page.wait_for_selector('.head-report')
    page.wait_for_timeout(250)
    page.evaluate("document.querySelectorAll('dialog[open]').forEach(d => d.close())")


# 网址 → (板块, 该有的一个选项, 纸上有没有内容)
PAGES = [
    ('/kousuan', '口算', 'answer', True), ('/aoshu', '奥数', 'video', True), ('/shizi', '识字', 'pinyin', True), ('/xiezi', '写字', 'pinyin', True),
    ('/pinyin', '拼音', 'pinyin', True), ('/fuxi', '复习卷', 'answer', True), ('/shuxue/zhishi', '数学知识点', 'content', True),
    ('/yuwen/zhishi', '语文知识点', 'pinyin', True), ('/shudu', '数独', 'answer', True), ('/huochai', '火柴', 'answer', True), ('/mima', '密码', 'answer', True),
    ('/migong', '迷宫', 'answer', True), ('/zhizhi', '数织', 'answer', True), ('/zuoyou', '左右', 'answer', True), ('/', '今天', 'broken', False),
    ('/cuoti', '错题本', 'broken', False), ('/mark', '打分', 'broken', False), ('/help', '使用说明', 'broken', False), ('/huiyuan', '会员', 'broken', False),
    ('/kousuan/coushifa', '口算', 'answer', True),
]
d1("DELETE FROM limits WHERE scope LIKE 'ip%' OR scope = 'all'")
d1("DELETE FROM reports WHERE uid='e2e-rp' OR uid IN (SELECT id FROM users WHERE email LIKE 'report-%@test.local')") # 上次跑到一半留下的
d1("DELETE FROM users WHERE id='e2e-rp'")
with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome')
    page = br.new_page(viewport={'width': 1360, 'height': 800})
    errs, sent = [], []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.on('request', lambda r: sent.append(json.loads(r.post_data)) if r.url.endswith('/api/report') and r.post_data else None)

    opened(page, '/kousuan')
    page.click('.head-report')
    page.wait_for_timeout(300)
    check('没登录点了 → 弹登录框，不弹报错框', page.locator('dialog.account-dialog[open] form[data-view]').count() == 1 and page.locator('.rp[open]').count() == 0)

    pw = 'a' * 64
    r = page.evaluate("""async ([e, w]) => { const post = (u, b) => fetch('/api/auth/' + u, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(b)}).then(r => r.json());
      const r = await post('register', {email: e, password: w}); return post('verify', {email: e, code: r.dev_code}) }""", [MAIL, pw])
    check('注册登录', r.get('ok'), r)
    uid = d1("SELECT id FROM users WHERE email='%s'" % MAIL)[0]['id']

    for url, module, kind, paper in PAGES:
        opened(page, url)
        n = page.locator('.head-report:visible').count()
        page.click('.head-report')
        page.wait_for_selector('.rp[open]')
        hint = page.inner_text('.rp .hint')
        one = page.evaluate("document.querySelector('.work-head').scrollWidth <= document.querySelector('.work-head').clientWidth")
        has = page.locator('.rp input[value="%s"]' % kind).count() == 1
        page.locator('.rp input[value="other"]').check()
        page.fill('.rp textarea', '测试 ' + url)
        page.click('.rp [type="submit"]')
        page.wait_for_selector('.rp-done')
        b = sent[-1]
        t = b['ref']['text']
        check(url + '：' + hint, n == 1 and one and has and b['module'] == module and (not paper or (b['spot'] and len(t) > 10)) and '姓名' not in t and MAIL not in json.dumps(b),
              (n, one, has, b))
        page.click('.rp-done [data-rp-close]')

    opened(page, '/shizi?tab=learn')
    page.wait_for_selector('.lc-front')
    ch = page.inner_text('.lc-front')
    shot(page, 'learn')
    page.click('.head-report')
    page.wait_for_selector('.rp[open]')
    check('识字卡片：带上哪一册哪个字', page.inner_text('.rp .hint') == '识字卡片 · 统编一上 · ' + ch, page.inner_text('.rp .hint'))
    check('没选之前不能提交', page.is_disabled('.rp [type="submit"]') and not page.is_visible('.rp-which'))
    page.locator('.rp input[value="sound"]').check()
    page.click('.rp [type="submit"]')
    check('选了读音不对，还要点哪个读音', '哪个读音' in page.inner_text('.rp-msg'))
    shot(page, 'sound')
    page.locator('.rp input[name="sound"]').nth(1).check()
    page.click('.rp textarea')
    page.keyboard.type('读 错了')
    check('写字时按空格不会翻卡片', page.locator('.lc-front').count() == 1)
    page.click('.rp [type="submit"]')
    page.wait_for_selector('.rp-done')
    shot(page, 'done')
    f = sent[-1]['ref']['file']
    check('录音文件真的在', page.evaluate("f => fetch('/img/shizi/audio/' + f + '.mp3').then(r => r.status)", f) == 200, f)
    page.keyboard.press('Escape')
    row = d1("SELECT * FROM reports WHERE uid='%s' AND kind='sound'" % uid)
    check('数据库里存对了', row and row[0]['note'] == '读 错了' and row[0]['spot'] == '统编一上 · ' + ch and row[0]['word'] == sent[-1]['word'], row)

    page.route('**/api/report', lambda r: r.abort())
    page.click('.head-report')
    page.locator('.rp input[value="pinyin"]').check()
    page.fill('.rp textarea', '留着')
    page.click('.rp [type="submit"]')
    page.wait_for_selector('.rp-msg:not([hidden])')
    check('断网：说一声，写的字还在，能再提交', '网络' in page.inner_text('.rp-msg') and page.input_value('.rp textarea') == '留着' and page.is_enabled('.rp [type="submit"]'))
    page.unroute('**/api/report')
    page.emulate_media(media='print')
    check('打印时入口和弹窗都不出现', not page.is_visible('.head-report') and not page.is_visible('.rp'))
    page.emulate_media(media='screen')

    check('不是管理员看不到报错', page.evaluate("fetch('/api/admin/reports').then(r => r.status)") == 403)
    check('不带 JSON 的 POST → 422', page.evaluate("fetch('/api/report', {method:'POST'}).then(r => r.status)") == 422)

    page.set_viewport_size({'width': 390, 'height': 844})
    for i, url in enumerate(['/kousuan', '/shizi?tab=learn', '/shizi', '/shudu', '/mark']):
        opened(page, url)
        wide = page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        shot(page, 'phone%d' % i)
        page.click('.head-report')
        page.wait_for_selector('.rp[open]')
        check('手机 %s：点得到，不横向滚动' % url, wide and page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        if i == 1:
            page.locator('.rp input[value="sound"]').check()
            shot(page, 'phone-dialog')
    page.set_viewport_size({'width': 1360, 'height': 800})

    # 别家也报同一处：合成一条排最前
    d1("INSERT INTO users(id,email,pw_hash,pw_salt,pwver,verified,created_at) VALUES('e2e-rp','fam-%s','x','x',1,1,1)" % MAIL)
    d1("INSERT INTO reports SELECT 'e2e-rp','e2e-rp',module,spot,kind,word,'<img src=x onerror=alert(1)>',ref,created_at+1,'open',NULL FROM reports WHERE uid='%s' AND kind='sound'" % uid)
    d1("UPDATE users SET admin=1 WHERE id='%s'" % uid)
    page.goto(BASE + '/admin')
    page.click('[data-tab="reports"]')
    page.wait_for_selector('.admin-reports')
    top = page.locator('.admin-reports tbody tr').first
    check('后台：同一处合成一条，2 个人，排最前；写的话当文字显示', '识字卡片' in top.inner_text() and top.locator('td.admin-count.many b').inner_text() == '2 人' and '条' in top.locator('td.admin-count small').inner_text() and '<img src=x' in top.inner_text() and top.locator('img').count() == 0, top.inner_text())
    shot(page, 'admin')
    with page.expect_response(lambda r: '/img/shizi/audio/' + f in r.url) as got:
        top.locator('[data-hear]').click()
    check('后台能听那个读音', got.value.status in (200, 206))
    before = page.locator('.admin-reports tbody tr').count()
    top.locator('[data-status="fixed"]').click()
    page.wait_for_function("n => document.querySelectorAll('.admin-reports tbody tr').length === n - 1", arg=before)
    check('点「已改」→ 收起，标成改过', [x['status'] for x in d1("SELECT status FROM reports WHERE kind='sound' AND uid IN ('%s','e2e-rp')" % uid)] == ['fixed', 'fixed'])

    d1("UPDATE users SET admin=0 WHERE id='%s'" % uid)
    st = page.evaluate("pw => fetch('/api/auth/delete', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({password: pw})}).then(r => r.status)", pw)
    left = d1("SELECT COUNT(*) AS n FROM reports WHERE uid='%s'" % uid)
    check('删账号时报错一起删掉', st == 200 and left and left[0]['n'] == 0, (st, left))
    check('全程没有脚本报错', not errs, errs)
    br.close()
for t, c in [('reports', 'uid'), ('sessions', 'uid'), ('data', 'user_id'), ('tokens', 'user_id'), ('users', 'id')]:
    d1("DELETE FROM %s WHERE %s IN ('%s','e2e-rp')" % (t, c, uid))
print('\n%d / %d 通过' % (sum(results), len(results)))
sys.exit(0 if all(results) else 1)
