# 会员方案第 1 期（2026-11-29）：打分和错题复习是会员功能 —— 浏览器验收。
#   1. 新注册（7 天体验 = 会员）：口算纸角有二维码，点「打分」打开打分栏；
#   2. 体验结束（免费版）：纸角没有二维码；点「打分」弹「打分是会员功能」，写出以前记过几道错题；
#      手机扫码打分页 /mark 直接显示开通说明；今天页不催打分、会员栏写「付费或填邀请码开通」；
#      识字每日一卷过了当天自动出新卷、不插错字；拼音今日卷按课程顺序往后走。
# 用法：先起本机预览（npx wrangler pages dev . --port 8999 --binding SESSION_SECRET=dev-secret --binding DEV_SHOW_CODE=1），再
#   /opt/homebrew/opt/python@3.10/bin/python3.10 tools/e2e-member-gate-browser.py
import json, subprocess, sys, time
from playwright.sync_api import sync_playwright

subprocess.run(['npx', 'wrangler', 'd1', 'execute', 'lianxizhi', '--local', '--command',
                "DELETE FROM limits WHERE scope LIKE 'ip%' OR scope = 'all'"], capture_output=True)

BASE = 'http://127.0.0.1:8999'
STAMP = int(time.time())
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


with sync_playwright() as p:
    br = p.chromium.launch()
    errs = []
    ctx = br.new_context(viewport={'width': 1440, 'height': 900}, timezone_id='Asia/Shanghai')
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    email = 'gate%d@local.test' % STAMP
    register(pg, email)

    # ---------- 体验期（会员）----------
    pg.goto(BASE + '/kousuan')
    pg.wait_for_selector('#btn-mark', timeout=15000)
    close_dialogs(pg)
    pg.wait_for_selector('.sheet-qr', state='attached', timeout=10000)
    check('体验期：口算纸角有二维码', pg.locator('.sheet-qr').count() >= 1)
    pg.click('#btn-mark')
    pg.wait_for_timeout(600)
    check('体验期：点「打分」打开打分栏，不弹开通说明', pg.locator('.rate-gate').count() == 0)
    # ---------- 第 2 期：错题复习（会员）----------
    pg.evaluate("""() => {
      const SC = SumSum.sheetsCore, St = SumSum.store
      const d = new Date(Date.now() - 86400000)
      const y = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
      const k = SC.newRecord({ id: 'bbbbbb', module: 'kousuan', title: '口算', date: y, units: [],
        items: [{ key: '9 + 4' }, { key: '8 + 5' }, { key: '2 + 2' }] }, Date.now() - 86400000)
      k.rating = { all: { level: 'ok', at: Date.now() - 86400000 } }; k.wrong = ['9 + 4', '8 + 5']
      St.set(SC.keyOf('bbbbbb'), k)
      const ids = SumSum.aoshu ? null : null
      window.__y = y
    }""")
    pg.goto(BASE + '/kousuan')
    pg.wait_for_selector('#preview', timeout=15000)
    close_dialogs(pg)
    pg.wait_for_timeout(800)
    prev = pg.inner_text('#preview')
    check('会员：昨天点错的口算题今天的卷上又出了', '9 + 4 =' in prev and '8 + 5 =' in prev, prev[:200])
    pg.goto(BASE + '/aoshu')
    pg.wait_for_selector('#preview', timeout=15000)
    close_dialogs(pg)
    topics = pg.evaluate("() => SumSum.aoshu.OUTLINE.map(o => o.id).filter(id => SumSum.aoshu.topics[id])")
    cur = pg.evaluate("() => { const c = SumSum.sheets.current(); return c && c.info.items.map(i => i.unit) }")
    other = [t for t in topics if t not in (cur or [])][3]
    pg.evaluate("""(other) => {
      const SC = SumSum.sheetsCore, St = SumSum.store
      const d = new Date(Date.now() - 86400000)
      const y = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
      const a = SC.newRecord({ id: 'cccccc', module: 'aoshu', title: '奥数', date: y, units: [{ key: other }],
        items: [{ key: '1', unit: other }, { key: '2', unit: other }] }, Date.now() - 86400000)
      a.rating = { [other]: { level: 'ok', at: Date.now() - 86400000 } }; a.wrong = ['2']
      St.set(SC.keyOf('cccccc'), a)
    }""", other)
    pg.goto(BASE + '/aoshu')
    pg.wait_for_selector('#preview', timeout=15000)
    pg.wait_for_timeout(800)
    units = pg.evaluate("() => { const c = SumSum.sheets.current(); return c && c.info.items.map(i => i.unit) }")
    check('会员：昨天错过的奥数课，今天单课卷末尾带一道那课的新题（总题量不变）', units and units[-1] == other and len(units) == len(cur), (other, cur, units))
    if __import__('os').environ.get('GATE_SHOTS'):
        pg.locator('[data-kind="practice"]').first.screenshot(path='/tmp/wprod/aoshu-review.png')
    check('奥数复习题不在练习页上标课名', pg.evaluate("() => !document.querySelector('[data-kind=\"practice\"] .sol-topic')"))
    pg.evaluate("() => { ['bbbbbb', 'cccccc'].forEach(id => localStorage.removeItem(SumSum.sheetsCore.keyOf(id))) }")

    # 在本机记一张打过分、点了 2 道错题的口算纸（体验期留下的错题）
    pg.evaluate("""() => {
      const SC = SumSum.sheetsCore, St = SumSum.store
      const rec = SC.newRecord({ id: 'aaaaaa', module: 'kousuan', title: '口算', date: '2026-11-20', units: [], items: [] }, Date.now())
      rec.rating = 'ok'; rec.wrong = ['3+9', '8+5']; rec.ratedAt = Date.now()
      St.set(SC.keyOf('aaaaaa'), rec)
    }""")

    # ---------- 体验结束（免费版）----------
    d1("UPDATE users SET full_until = %d WHERE email = '%s'" % (int(time.time() * 1000) - 86400000, email))
    pg.goto(BASE + '/kousuan')
    pg.wait_for_selector('#btn-mark', timeout=15000)
    close_dialogs(pg)
    pg.wait_for_timeout(800)
    check('免费版：口算纸角没有二维码', pg.locator('.sheet-qr').count() == 0)
    pg.click('#btn-mark')
    pg.wait_for_selector('.rate-gate', timeout=5000)
    gate = pg.inner_text('.rate-gate')
    check('免费版：点「打分」弹「打分是会员功能」', '打分是会员功能' in gate, gate)
    check('免费版：弹框写出以前记过 2 道错题', '已经记了 2 道错题' in gate, gate)
    check('免费版：弹框能去会员页', pg.locator('.rate-gate a[href="/huiyuan"]').count() == 1)
    if __import__('os').environ.get('GATE_SHOTS'):
        pg.screenshot(path='/tmp/wprod/gate.png')
    pg.click('.rate-gate [data-rg-close]')
    check('弹框能关掉', pg.locator('.rate-gate').count() == 0)

    pg.goto(BASE + '/mark?module=kousuan')
    pg.wait_for_selector('.mcard-gate', timeout=15000)
    if __import__('os').environ.get('GATE_SHOTS'):
        pg.set_viewport_size({'width': 390, 'height': 760}); pg.screenshot(path='/tmp/wprod/gate-mark.png'); pg.set_viewport_size({'width': 1440, 'height': 900})
    check('免费版：手机打分页直接写「打分是会员功能」', '打分是会员功能' in pg.inner_text('.mcard-gate'))

    pg.goto(BASE + '/')
    pg.wait_for_selector('#today-cards', timeout=15000)
    pg.wait_for_timeout(500)
    body = pg.inner_text('main')
    check('免费版：今天页会员栏写「付费或填邀请码开通」、列出打分和错题复习', '会员 · 付费或填邀请码开通' in body and '打分和错题复习' in body, body[:300])
    check('免费版：今天页不催打分', '还有纸没打分' not in body)

    # 识字：昨天出过一张没打分的每日卷 → 今天自动换新卷；错字集里的字不插进来
    pg.goto(BASE + '/shizi')
    pg.wait_for_selector('#daily-status', timeout=15000)
    close_dialogs(pg)
    first = pg.evaluate("() => { const ps = JSON.parse(localStorage.getItem('sumsum:shizi:daily:v1') || 'null'); return ps && ps.papers && ps.papers[ps.papers.length - 1] }")
    check('免费版：识字每日一卷能出、写「按字表顺序出新字」', first and '按字表顺序出新字' in pg.inner_text('#daily-status'), pg.inner_text('#daily-status'))
    pg.evaluate("""() => {
      const k = 'sumsum:shizi:daily:v1'
      const ps = JSON.parse(localStorage.getItem(k))
      const last = ps.papers[ps.papers.length - 1]
      last.d = '2026-11-01'
      SumSum.store.set(k, ps)
    }""")
    pg.goto(BASE + '/shizi')
    pg.wait_for_selector('#daily-status', timeout=15000)
    second = pg.evaluate("() => { const ps = JSON.parse(localStorage.getItem('sumsum:shizi:daily:v1')); return ps.papers.slice(-2) }")
    check('免费版：识字过了当天自动翻篇出新卷（不用打分）', len(second) == 2 and second[0].get('settled') and second[0].get('skipped') == 'free' and not second[1].get('settled'), second)
    check('免费版：识字新卷不插错字', second[-1].get('wrong', '') == '', second[-1])

    # 拼音：按课程顺序一天往后走一项
    pg.goto(BASE + '/pinyin')
    pg.wait_for_selector('.py-title', timeout=15000)
    close_dialogs(pg)
    t1 = pg.inner_text('.py-title')
    check('免费版：拼音今日卷能出，提示会员能打分', '会员' in pg.inner_text('#py-rate'), pg.inner_text('#py-rate'))
    focus1 = pg.evaluate("() => { const ks = Object.keys(localStorage).filter(k => k.startsWith('sumsum:pinyin:sheet')); const s = ks.map(k => JSON.parse(localStorage.getItem(k))).filter(x => x && x.mode === 'daily'); return s.length && s[s.length - 1].focus }")
    pg.evaluate("""() => {
      Object.keys(localStorage).filter(k => k.startsWith('sumsum:pinyin:sheet')).forEach(k => {
        const s = JSON.parse(localStorage.getItem(k))
        if (!s || s.mode !== 'daily') return
        localStorage.removeItem(k)
        s.date = '2026-11-01'
        SumSum.store.set(k.replace(/:\\d{4}-\\d{2}-\\d{2}:/, ':2026-11-01:'), s)
      })
    }""")
    pg.goto(BASE + '/pinyin')
    pg.wait_for_selector('.py-title', timeout=15000)
    order = pg.evaluate("() => SumSum.pinyinData.order")
    focus2 = pg.evaluate("() => { const ks = Object.keys(localStorage).filter(k => k.startsWith('sumsum:pinyin:sheet')); const s = ks.map(k => JSON.parse(localStorage.getItem(k))).filter(x => x && x.mode === 'daily').sort((a, b) => a.date.localeCompare(b.date)); return s.length && s[s.length - 1].focus }")
    check('免费版：拼音每天按课程顺序往后走一项', focus1 in order and focus2 == order[(order.index(focus1) + 1) % len(order)], (t1, focus1, focus2))

    pg.goto(BASE + '/huiyuan')
    pg.wait_for_selector('.hy-table', timeout=15000)
    check('会员页对照表：打分和错题复习免费版没有', '打分和错题复习' in pg.inner_text('.hy-table'))
    check('全程没有脚本报错', not errs, errs)
    br.close()

print('')
print('%d / %d 通过' % (sum(results), len(results)))
sys.exit(0 if all(results) else 1)
