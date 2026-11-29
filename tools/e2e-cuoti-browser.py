# 会员方案第 3 期（2026-11-29）：错题本 —— 浏览器验收。
#   1. 会员（7 天体验）：/cuoti 数学页签列出口算错题（按题型分组、带答案、状态）、薄弱题型、奥数原题；
#      「不算错」能点能撤销；语文页签列出错字。
#   2. 口算错题卷 /kousuan?cuoti=1：错题 + 兄弟题，记成错题卷；印过以后当天日常纸不再复习这些题。
#   3. 奥数复习卷从错题本点过去记成错题卷。
#   4. 免费版：错题本只看得到记了几道，下面是开通按钮；没登录：显示会员说明页。
# 用法：先起本机预览（npx wrangler pages dev . --port 8999 --binding SESSION_SECRET=dev-secret --binding DEV_SHOW_CODE=1），再
#   /opt/homebrew/opt/python@3.10/bin/python3.10 tools/e2e-cuoti-browser.py   （CUOTI_SHOTS=1 时存截图到 /tmp）
import json, os, subprocess, time
from playwright.sync_api import sync_playwright

subprocess.run(['npx', 'wrangler', 'd1', 'execute', 'lianxizhi', '--local', '--command',
                "DELETE FROM limits WHERE scope LIKE 'ip%' OR scope = 'all'"], capture_output=True)

BASE = 'http://127.0.0.1:8999'
STAMP = int(time.time())
SHOTS = os.environ.get('CUOTI_SHOTS')
results = []


def check(name, ok, extra=''):
    results.append(bool(ok))
    print(('✓ ' if ok else '✗ ') + name + ((' → ' + str(extra)) if not ok else ''))


def d1(sql):
    subprocess.run(['npx', 'wrangler', 'd1', 'execute', 'lianxizhi', '--local', '--command', sql], check=True, capture_output=True)


def register(page, email):
    codes = []
    page.on('response', lambda r: codes.append(r) if r.url.endswith('/api/auth/register') else None)
    page.goto(BASE + '/')
    page.wait_for_selector('[data-wl-signup]', timeout=15000)
    page.click('[data-wl-signup]')
    page.wait_for_selector('dialog.account-dialog form[data-view="register"]', timeout=5000)
    page.fill('form[data-view="register"] input[name="email"]', email)
    page.fill('form[data-view="register"] input[name="password"]', 'password123')
    page.click('form[data-view="register"] [data-act="submit"]')
    page.wait_for_selector('.code-box', timeout=30000)
    code = json.loads(codes[-1].text())['dev_code']
    for box, digit in zip(page.query_selector_all('.code-box'), code):
        box.type(digit)
    page.wait_for_function('() => window.SumSum && SumSum.account && SumSum.account.state.loggedIn', timeout=20000)


def close_dialogs(page):
    page.evaluate("document.querySelectorAll('dialog[open]').forEach(d => d.close())")


def goto(page, path, sel):
    page.goto(BASE + path)
    page.wait_for_selector(sel, timeout=15000)
    close_dialogs(page)
    page.wait_for_timeout(500)


SEED = """() => {
  const SC = SumSum.sheetsCore, St = SumSum.store
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
  const y = ymd(new Date(Date.now() - 86400000))
  const t = ymd(new Date())
  const items = []
  const borrow = ['12 − 5', '13 − 6', '15 − 7', '11 − 2', '14 − 8', '16 − 9', '17 − 8', '11 − 4', '13 − 9', '12 − 7']
  borrow.forEach(k => items.push({ key: k, label: k + ' =', cat: 'borrow' }))
  ;['9 + 4', '3 + 2', '4 + 4', '5 + 1', '6 + 2', '7 + 1', '2 + 2', '3 + 3', '1 + 4', '2 + 5'].forEach(k =>
    items.push({ key: k, label: k + ' =', cat: k === '9 + 4' ? 'carry' : 'plain' }))
  const k = SC.newRecord({ id: 'kkkkkk', module: 'kousuan', title: '口算', date: y, units: [{ key: 'all', label: '整张' }], items }, Date.now() - 86400000)
  k.rating = { all: { level: 'ok', at: Date.now() - 86400000 } }
  k.wrong = ['9 + 4', '12 − 5', '13 − 6', '15 − 7', '11 − 2']
  St.set(SC.keyOf('kkkkkk'), k)
  const a = SC.newRecord({ id: 'aaaaaa', module: 'aoshu', title: '凑十法', date: y, units: [{ key: 'coushi', label: '凑十' }],
    items: [{ key: '1', label: '第 1 题', unit: 'coushi', stem: '小明有 9 颗糖，又拿了 4 颗，一共几颗？', answer: '13颗' }, { key: '2', label: '第 2 题', unit: 'coushi' }] }, Date.now() - 86400000)
  a.rating = { coushi: { level: 'ok', at: Date.now() - 86400000 } }
  a.wrong = ['1']
  St.set(SC.keyOf('aaaaaa'), a)
  /* 过关等抽查的：10 天前错、9 天前对、6 天前复查又对 → 已过关，24 天后抽查 */
  const dd = n => ymd(new Date(Date.now() - n * 86400000))
  ;[[10, ['2 + 9']], [9, []], [6, []]].forEach(([n, w], i) => {
    const r = SC.newRecord({ id: 'pass0' + i, module: 'kousuan', title: '口算', date: dd(n), units: [{ key: 'all', label: '整张' }],
      items: [{ key: '2 + 9', label: '2 + 9 =', cat: 'carry' }] }, Date.now() - n * 86400000)
    r.rating = { all: { level: 'ok', at: Date.now() - n * 86400000 } }
    r.wrong = w
    St.set(SC.keyOf(r.id), r)
  })
  St.set('sumsum:shizi:wrong:v3', { '睛': { add: y, n: 2, k: 0, due: t, first: y }, '晴': { add: y, n: 1, k: 1, due: t, first: y } })
  return y
}"""

with sync_playwright() as p:
    br = p.chromium.launch()
    errs = []
    ctx = br.new_context(viewport={'width': 1440, 'height': 900}, timezone_id='Asia/Shanghai')
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    email = 'cuoti%d@local.test' % STAMP
    register(pg, email)
    pg.wait_for_timeout(2000)  # 登录后同步可能刷新一次页面
    goto(pg, '/kousuan', '#preview')
    pg.evaluate(SEED)

    # ---------- 错题本：数学 ----------
    goto(pg, '/cuoti', '#cuoti-body')
    pg.wait_for_selector('#kousuan', timeout=10000)
    check('侧栏有错题本，当前亮着', pg.locator('.rail-link.active[data-module="错题本"]').count() == 1)
    body = pg.inner_text('#cuoti-body')
    check('口算错题带答案、按题型分组', '9 + 4 = 13' in body and '12 − 5 = 7' in body and '退位减' in body and '进位加' in body, body[:300])
    check('状态：待复习、今天的纸会出', '待复习' in body and '今天的纸会出' in body)
    check('薄弱题型：退位减加练中', pg.locator('.ct-cat.weak').count() == 1 and '退位减' in pg.inner_text('.ct-cat.weak'), pg.inner_text('.ct-stats') if pg.locator('.ct-stats').count() else '')
    check('奥数按课列、带原题和答案', '凑十' in pg.inner_text('#aoshu') and '小明有 9 颗糖' in pg.inner_text('#aoshu') and '13颗' in pg.inner_text('#aoshu'), pg.inner_text('#aoshu')[:200])
    check('页签上数没过关的', pg.inner_text('#cuoti-tabs [data-n="math"]') == '6', pg.inner_text('#cuoti-tabs'))
    if SHOTS:
        pg.screenshot(path='/tmp/cuoti-math.png', full_page=True)
    # 不算错 → 撤销
    pg.click('#kousuan [data-clear][data-key="9 + 4"]')
    pg.wait_for_timeout(300)
    check('点「不算错」：这道从没过关的里拿掉，可撤销', '9 + 4 = 13' not in pg.inner_text('#kousuan') and pg.locator('[data-undo]').count() == 1)
    due = pg.evaluate("() => { const SC = SumSum.sheetsCore; const d = new Date(); const t = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); return SC.reviewDue(SC.records(SumSum.store), 'kousuan', t, 60) }")
    check('不算错的题不再复习', '9 + 4' not in due and '12 − 5' in due, due)
    check('过关等抽查的不算没过关、默认不列', '2 + 9' not in pg.inner_text('#kousuan'))
    pg.check('#cuoti-all')
    pg.wait_for_timeout(200)
    check('勾「也看已过关的」：标着不算错', '标了不算错' in pg.inner_text('#kousuan'))
    check('勾「也看已过关的」：过关的写着哪天抽查', '2 + 9 = 11' in pg.inner_text('#kousuan') and '抽查一次' in pg.inner_text('#kousuan'), pg.inner_text('#kousuan')[:400])
    pg.uncheck('#cuoti-all')
    pg.click('[data-undo]')
    pg.wait_for_timeout(300)
    check('撤销后回来', '9 + 4 = 13' in pg.inner_text('#kousuan'))

    # ---------- 错题本：语文 ----------
    pg.click('#cuoti-tabs [data-tab="yuwen"]')
    pg.wait_for_selector('#shizi', timeout=5000)
    sz = pg.inner_text('#shizi')
    check('语文页签：错字带次数和状态', '睛' in sz and '错 2 次' in sz and '复查中' in sz, sz[:200])
    if SHOTS:
        pg.screenshot(path='/tmp/cuoti-yuwen.png', full_page=True)
    pg.click('#shizi [data-clear][data-key="睛"]')
    pg.wait_for_timeout(300)
    marks = pg.evaluate("() => SumSum.store.get('sumsum:shizi:wrong:v3')")
    check('错字「不算错」：毕业、其它字不动', marks['睛'].get('out') and not marks['晴'].get('out'), marks)
    pg.click('[data-undo]')
    pg.wait_for_timeout(200)
    marks = pg.evaluate("() => SumSum.store.get('sumsum:shizi:wrong:v3')")
    check('错字撤销', not marks['睛'].get('out') and marks['睛']['n'] == 2, marks)

    # ---------- 口算错题卷 ----------
    pg.click('#cuoti-tabs [data-tab="math"]')
    pg.wait_for_selector('#kousuan a[href="/kousuan?cuoti=1"]', timeout=5000)
    pg.click('#kousuan a[href="/kousuan?cuoti=1"]')
    pg.wait_for_selector('#preview .sheet', timeout=15000)
    close_dialogs(pg)
    pg.wait_for_timeout(600)
    prev = pg.inner_text('#preview')
    check('过关等抽查的不进错题卷：只算 5 道没过关的', '5 道还没过关' in pg.inner_text('#notice'), pg.inner_text('#notice'))
    check('错题卷：原题 + 兄弟题', all(x in prev for x in ['9 + 4 =', '4 + 9 =', '13 − 4 =', '13 − 9 =', '12 − 5 =', '7 + 5 =']), prev[:300])
    check('错题卷标题、说明条', '口算错题卷' in prev and '错题卷' in pg.inner_text('#notice'), pg.inner_text('#notice'))
    cur = pg.evaluate("() => SumSum.sheets.current().info.ref")
    check('记成错题卷', cur and cur.get('cuoti') is True, cur)
    check('错题卷印二维码', pg.locator('.sheet-qr').count() >= 1)
    pg.evaluate("() => SumSum.sheets.ensureSaved(true)")
    pg.wait_for_timeout(300)
    goto(pg, '/kousuan', '#preview .sheet')
    due = pg.evaluate("() => { const SC = SumSum.sheetsCore; const d = new Date(); const t = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); const r = SC.records(SumSum.store); return { due: SC.reviewDue(r, 'kousuan', t, 60, SC.cuotiToday(r, 'kousuan', t)), weak: SC.kousuanWeak(r, t), ref: SumSum.sheets.current().info.ref } }")
    check('印过错题卷，当天日常纸不再复习这些题', due['due'] == [], due)
    check('日常纸不是错题卷', not due['ref'].get('cuoti'), due['ref'])
    check('薄弱题型算出来是退位减', due['weak'] == ['borrow'], due['weak'])
    note = pg.inner_text('#notice') if pg.locator('#notice:not([hidden])').count() else ''
    check('加练提示（有的话）说的是退位减', note == '' or '退位减' in note or '错题卷' not in note, note)

    # ---------- 奥数复习卷 ----------
    goto(pg, '/cuoti#aoshu', '#aoshu')
    href = pg.get_attribute('#aoshu .ct-head a.btn', 'href')
    check('奥数复习卷链接带这几课', href and 'reviewTopics=coushi' in href and 'cuoti=1' in href, href)
    goto(pg, href, '#preview .sheet')
    pg.wait_for_timeout(800)
    ref = pg.evaluate("() => { const c = SumSum.sheets.current(); return c && c.info.ref }")
    check('奥数复习卷记成错题卷', ref and ref.get('cuoti') is True and ref.get('review') is True, ref)
    stems = pg.evaluate("() => { const c = SumSum.sheets.current(); return c && c.info.items.map(i => !!i.stem) }")
    check('新印的奥数纸记下题面', stems and all(stems), stems)

    # ---------- 免费版 ----------
    d1("UPDATE users SET full_until = %d WHERE email = '%s'" % (int(time.time() * 1000) - 86400000, email))
    goto(pg, '/cuoti', '#cuoti-body')
    pg.wait_for_selector('.ct-free', timeout=10000)
    fr = pg.inner_text('.ct-free')
    check('免费版：错题本是会员功能，写出记了几道', '错题本是会员功能' in fr and '记了' in fr and pg.locator('#kousuan').count() == 0, fr[:200])
    check('免费版：有开通按钮', pg.locator('.ct-free [data-pay-buy], .ct-free a[href="/huiyuan"]').count() >= 1)
    check('免费版：侧栏错题本挂锁', pg.locator('.rail-link[data-module="错题本"] .rail-lock').count() == 1)
    if SHOTS:
        pg.screenshot(path='/tmp/cuoti-free.png', full_page=True)

    # ---------- 没登录 ----------
    g = br.new_context(viewport={'width': 1280, 'height': 800}, timezone_id='Asia/Shanghai').new_page()
    g.goto(BASE + '/cuoti')
    g.wait_for_selector('#lk-title', timeout=15000)
    check('没登录：会员说明页写错题本', g.inner_text('#lk-title') == '错题本', g.inner_text('#lk-title'))

    check('没有脚本报错', not errs, errs)
    br.close()

print('%d / %d 通过' % (sum(results), len(results)))
raise SystemExit(0 if all(results) else 1)
