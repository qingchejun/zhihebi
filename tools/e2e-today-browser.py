# 今天页「日常清单 + 一键打印」（2026-12-23）浏览器验收：清单、份数、重新生成、答案、打印页数和顺序、登记纸记录、
#   板块自己的设置没被写回、免费版、多孩子各一份、识字旧卷没打分的提示。
# 用法：先起本机预览（npx wrangler pages dev . --port 8999 --binding SESSION_SECRET=dev-secret --binding DEV_SHOW_CODE=1；会注册一个本机测试账号），
#   再 uv run --with playwright --with pypdf python tools/e2e-today-browser.py [网址] [截图目录]
import io
import json
import sys
import time
from playwright.sync_api import sync_playwright
from pypdf import PdfReader

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8999'
SHOTS = sys.argv[2] if len(sys.argv) > 2 else ''
results = []
# 按老用户测：新注册的默认清单只开两样、还有新手引导，另有 tools/e2e-newcomer-browser.py
OLD_USER = "Object.defineProperty(window, '__SUMSUM_NEW', { get: () => false, set: () => {} })"


def check(name, ok, extra=''):
    results.append(bool(ok))
    print(('✓ ' if ok else '✗ ') + name + ('' if ok or extra == '' else '  ' + str(extra)), flush=True)


def register(ctx):
    pg = ctx.new_page()
    got = []
    pg.on('response', lambda r: got.append(r) if r.url.endswith('/api/auth/register') else None)
    pg.goto(BASE + '/')
    pg.click('[data-wl-signup]')
    pg.fill('form[data-view="register"] input[name="email"]', 'today-%d@test.local' % int(time.time() * 1000))
    pg.fill('form[data-view="register"] input[name="password"]', 'password123')
    if pg.query_selector('form[data-view="register"] [data-ts]'):
        pg.wait_for_function("() => { const i = document.querySelector('[data-ts] input[name=cf-turnstile-response]'); return i && i.value }", timeout=30000)
    pg.click('form[data-view="register"] [data-act="submit"]')
    pg.wait_for_selector('.code-box', timeout=30000)
    for box, digit in zip(pg.query_selector_all('.code-box'), json.loads(got[-1].text())['dev_code']):
        box.type(digit)
    pg.wait_for_selector('#td-list li', timeout=30000)
    pg.close()


READY = "() => document.getElementById('td-total').textContent !== '正在出题' && !!document.querySelector('#td-list li')"
TEXT = """k => { const h = document.querySelector('#p-' + k + ' .td-host'); if (!h) return null
  const b = h.shadowRoot.getElementById('preview').cloneNode(true); b.querySelectorAll('.sheet-qr').forEach(q => q.remove()); return b.textContent.replace(/\\s+/g, ' ') }"""
OUT = """() => Array.from(document.querySelectorAll('#td-out .td-host')).map(h => { const b = h.shadowRoot.getElementById('preview'); const t = b.textContent
  return { sheets: b.querySelectorAll('.sheet').length, qr: b.querySelectorAll('.sheet-qr').length, copy: Number((t.match(/第 (\\d) 份/) || [])[1] || 0), pyans: Array.from(b.querySelectorAll('.py-parent b')).some(x => x.textContent === '答案') } })"""
KEYS = "() => Object.keys(localStorage).filter(k => k.startsWith('sumsum:')).sort()"


def ready(pg):
    pg.wait_for_function(READY, timeout=60000)
    pg.wait_for_timeout(200)


def names(pg):
    return pg.eval_on_selector_all('#td-list .td-name', 'a => a.map(x => x.textContent)')


def step(pg, k, d, times=1):
    for _ in range(times):
        pg.click('[data-k="%s"][data-step="%d"]' % (k, d))
    ready(pg)


def pdf_pages(pg):
    return len(PdfReader(io.BytesIO(pg.pdf(prefer_css_page_size=True))).pages)


def shot(pg, name):
    if SHOTS:
        pg.screenshot(path='%s/%s.png' % (SHOTS, name))


with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome')
    ctx = br.new_context(viewport={'width': 1440, 'height': 900})
    ctx.add_init_script(OLD_USER)
    ctx.add_init_script("window.print = () => { window.__printed = (window.__printed || 0) + 1 }")
    errs = []
    register(ctx)

    def open_today(c=ctx):
        pg = c.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(BASE + '/')
        pg.wait_for_selector('#td-list li')
        ready(pg)
        return pg

    pg = open_today()
    t0 = time.time()
    pg.reload()
    ready(pg)
    print('  默认四样出齐用了 %.1f 秒' % (time.time() - t0))
    check('默认清单', names(pg) == ['拼音', '奥数第 1 课', '口算', '迷宫'], names(pg))
    shot(pg, '1-默认')
    keys0 = pg.evaluate(KEYS)
    check('没把板块的设置写进本机', not [k for k in keys0 if k in ('sumsum:settings:v1', 'sumsum:migong:v1', 'sumsum:aoshu:v1')], keys0)
    ks = pg.evaluate(TEXT, 'kousuan')
    rows = pg.evaluate("""() => { const r = document.querySelector('#p-kousuan .td-host').shadowRoot; const g = r.querySelector('.sheet-grid'); return [r.querySelectorAll('.sheet-grid > :not(.group-rule)').length, getComputedStyle(g).gridTemplateColumns.split(' ').length] }""")
    check('口算 20 题、每行 2 题', rows == [20, 2], rows)

    # 刷新还是同一张；重新生成只换这一份
    before = {k: pg.evaluate(TEXT, k) for k in ['pinyin', 'aoshu', 'kousuan', 'migong']}
    svg = "() => document.querySelector('#p-migong .td-host').shadowRoot.querySelector('.sheet svg').outerHTML"
    maze = pg.evaluate(svg)
    pg.reload()
    ready(pg)
    after = {k: pg.evaluate(TEXT, k) for k in before}
    check('刷新后还是同一张', before == after and maze == pg.evaluate(svg), [k for k in before if before[k] != after[k]])
    for k in ['kousuan', 'aoshu', 'pinyin', 'migong']:
        pg.click('[data-regen="%s"]' % k)
        ready(pg)
        now = {x: pg.evaluate(TEXT, x) for x in before}
        if k == 'migong':
            check('重新生成 migong', pg.evaluate(svg) != maze)
        else:
            check('重新生成 %s：只换这一份' % k, [x for x in before if now[x] != after[x]] == [k], [x for x in before if now[x] != after[x]])
        after = now
    maze = pg.evaluate(svg)
    pg.reload()
    ready(pg)
    check('重新生成后刷新，还是新的那张', {k: pg.evaluate(TEXT, k) for k in before} == after and pg.evaluate(svg) == maze)

    # 份数、顺序、页数
    step(pg, 'pinyin', 1)
    step(pg, 'kousuan', 1, 2)
    step(pg, 'migong', -1)
    check('0 份：变灰、不出纸', '今天不打' in pg.inner_text('#td-list') and pg.query_selector('#p-migong') is None)
    total = pg.inner_text('#td-total')
    pages = pdf_pages(pg)
    check('页数和 PDF 对得上', ('共 %d 页' % pages) in total, [total, pages])
    out = pg.evaluate(OUT)
    check('按人排：第 1 份三样、第 2 份两样、第 3 份一样、答案在后', [o['copy'] for o in out][:6] == [0, 0, 1, 0, 2, 3] and len(out) == 8, out)
    check('二维码只在第 1 份', [o['qr'] for o in out][:6] == [1, 1, 1, 0, 0, 0] and not any(o['qr'] for o in out[6:]), out)
    check('拼音答案只有第 1 份带', out[0]['pyans'] and not out[3]['pyans'], out)
    recs = pg.evaluate("() => SumSum.sheetsCore.records(SumSum.store).map(r => r.module).sort()")
    check('打印后记下三张练习纸，0 份的没记', recs == ['aoshu', 'kousuan', 'pinyin'], recs)
    check('标「今天已打印」', pg.inner_text('#td-list').count('今天已打印') == 3, pg.inner_text('#td-list'))
    shot(pg, '2-多份打印后')
    pg.click('#td-print')
    pg.wait_for_function('() => window.__printed === 1')
    check('点「打印」直接打', True)

    # 日常清单：全选、关答案、排先后
    pg.click('#td-edit')
    check('识字不显示印答案', pg.query_selector('[data-ans="shizi"]') is None)
    for k in ['shizi', 'shudu', 'huochai', 'zuoyou', 'mima', 'zhizhi']:
        pg.check('[data-pick="%s"]' % k)
    pg.uncheck('[data-ans="kousuan"]')
    pg.click('[data-k="kousuan"][data-mv="-1"]')
    shot(pg, '3-调整清单')
    pg.click('#td-save')
    ready(pg)
    step(pg, 'migong', 1)
    check('十样都出来了', len(names(pg)) == 10 and pg.eval_on_selector_all('#td-papers .td-wait', 'a => a.length') == 0, pg.inner_text('#td-list'))
    check('口算挪到奥数前面', names(pg)[:3] == ['拼音', '口算', '奥数第 1 课'], names(pg))
    total = pg.inner_text('#td-total')
    pages = pdf_pages(pg)
    check('十样全选，页数和 PDF 对得上', ('共 %d 页' % pages) in total, [total, pages])
    if SHOTS:
        open(SHOTS + '/十样.pdf', 'wb').write(pg.pdf(prefer_css_page_size=True))
    shot(pg, '4-十样')

    # 识字：重新生成换新字；份数调 0 收回没打印的卷
    pg.reload()
    ready(pg)
    check('清单刷新后还在', len(names(pg)) == 10 and names(pg)[1] == '口算', names(pg))

    # 识字旧卷没打分：把今天这张改成昨天打印的
    pg.evaluate("""() => { const S = SumSum, k = Object.keys(localStorage).filter(x => x.includes('shizi:daily'))[0]
      const y = new Date(Date.now() - 864e5), z = n => String(n).padStart(2, '0'), d = y.getFullYear() + '-' + z(y.getMonth() + 1) + '-' + z(y.getDate())
      const t = new Date(), td = t.getFullYear() + '-' + z(t.getMonth() + 1) + '-' + z(t.getDate())
      Object.keys(localStorage).filter(x => x.includes('shizi:daily') || x.startsWith('sumsum:sheet:')).forEach(x => { const v = localStorage.getItem(x); if (x.includes('shizi:daily') || JSON.parse(v).module === 'shizi') localStorage.setItem(x, v.split(td).join(d)) }) }""")
    pg.reload()
    ready(pg)
    li = pg.inner_text('#td-list li:has([data-go="shizi"])')
    check('识字旧卷没打分：写明、给去打分和重新生成', '打印过还没打分' in li and '去打分' in li and '重新生成' in li, li)
    old = pg.evaluate(TEXT, 'shizi')
    pg.click('[data-regen="shizi"]')
    ready(pg)
    li = pg.inner_text('#td-list li:has([data-go="shizi"])')
    check('重新生成后出今天的新卷', '打印过还没打分' not in li and pg.evaluate(TEXT, 'shizi') != old, li)
    paper = pg.evaluate(TEXT, 'shizi')
    pg.click('[data-regen="shizi"]')
    ready(pg)
    check('今天的识字卷也能重新生成', pg.evaluate(TEXT, 'shizi') != paper)
    cnt = "() => JSON.stringify(SumSum.store.get(SumSum.store.keys().filter(k => k.includes('shizi:daily'))[0]))"
    n1 = pg.evaluate(cnt)
    step(pg, 'shizi', -1)
    check('识字调成 0：没打印的卷收回去', pg.evaluate(cnt) != n1)

    # 口算：两天前错的 3 道今天要复习；重新生成后换成新题，不再是原题
    # 点两次：上面那张错题卷就是「重新生成 1 次」出的，只点一次会用回同一个种子，出的是原卷
    keys = pg.evaluate("""() => { const S = SumSum, r = S.sheetsCore.records(S.store).filter(x => x.module === 'kousuan')[0]
      const d = new Date(Date.now() - 2 * 864e5), z = n => String(n).padStart(2, '0'), day = d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate())
      const wrong = r.items.slice(0, 3).map(i => i.key), rating = {}
      r.units.forEach(u => { rating[u.key] = { level: 'mid', at: +d } })
      S.store.set(S.sheetsCore.keyOf(r.id), Object.assign({}, r, { date: day, printedAt: +d, wrong, rating }))
      const v = S.store.get('sumsum:today:day:v1'); delete v.roll.kousuan; S.store.set('sumsum:today:day:v1', v)
      return wrong }""")
    pg.reload()
    ready(pg)
    cur = "() => document.querySelector('#td-frames iframe[name=\"zhb-embed:kousuan\"]').contentWindow.SumSum.sheets.current().info.items.map(i => i.key)"
    a = pg.evaluate(cur)
    check('口算：到期的 3 道错题在今天的卷上', len(keys) == 3 and all(k in a for k in keys), [keys, a])
    for _ in range(2):
        pg.click('[data-regen="kousuan"]')
        ready(pg)
    b = pg.evaluate(cur)
    # 其余的题是随机抽的，可能碰巧又抽到一道
    check('口算重新生成：错题换成了别的题，还是 20 道', sum(k in b for k in keys) <= 1 and len(b) == 20, [keys, b])

    # 板块页自己打开时不受影响
    b = ctx.new_page()
    b.goto(BASE + '/migong')
    b.wait_for_selector('#preview .sheet')
    check('迷宫页自己的份数还是默认 2', b.input_value('#f-copies') == '2', b.input_value('#f-copies'))
    b.close()

    # 第二天恢复 1 份
    pg.evaluate("() => { const k = 'sumsum:today:day:v1', v = JSON.parse(localStorage.getItem(k)); v.d = '2026-01-01'; localStorage.setItem(k, JSON.stringify(v)) }")
    pg.reload()
    ready(pg)
    nums = pg.eval_on_selector_all('#td-list output', 'a => a.map(x => x.textContent)')
    check('换一天份数都回到 1', nums == ['1'] * 10, nums)

    # 多孩子：各一份清单
    pg.evaluate("() => { const S = SumSum.store; S.set('sumsum:profile:v1', { kids: [{ id: 'kid1', grade: 1, term: 'a', math: 'bsd', name: '甲' }, { id: 'kid2', grade: 2, term: 'a', math: 'bsd', name: '乙' }], seq: 2 }); S.stampNow(['sumsum:profile:v1']) }")
    pg.reload()
    ready(pg)
    tabs = pg.query_selector_all('#today-kids button')
    check('两个孩子有页签', len(tabs) == 2)
    with pg.expect_navigation():
        tabs[1].click()
    pg.wait_for_selector('#td-list li')
    ready(pg)
    check('第二个孩子是自己的清单', len(names(pg)) == 4, names(pg))
    shot(pg, '5-第二个孩子')

    # 手机宽度
    pg.set_viewport_size({'width': 390, 'height': 844})
    pg.wait_for_timeout(300)
    check('手机上不横向溢出', pg.evaluate('() => document.documentElement.scrollWidth <= 391'), pg.evaluate('() => document.documentElement.scrollWidth'))
    shot(pg, '6-手机')

    # 免费版：把网页里的版本改成 free
    fr = br.new_context(viewport={'width': 1440, 'height': 900}, storage_state={'cookies': ctx.cookies(), 'origins': []})
    fr.add_init_script(OLD_USER)

    def as_free(route):
        r = route.fetch()
        route.fulfill(response=r, body=r.text().replace('__SUMSUM_PLAN="full"', '__SUMSUM_PLAN="free"').replace("__SUMSUM_PLAN='full'", "__SUMSUM_PLAN='free'"))
    fr.route(lambda u: u.rstrip('/') == BASE, as_free)
    pg = open_today(fr)
    check('免费版：清单里没有奥数', all('奥数' not in x for x in names(pg)) and len(names(pg)) >= 3 and pg.query_selector('#td-vip'), names(pg))
    pg.click('#td-edit')
    check('免费版：奥数综合选不了', pg.is_disabled('[data-pick="aoshu"]'))
    shot(pg, '7-免费版')

    check('没有脚本报错', not errs, errs[:5])
    br.close()

print('\n%d / %d 通过' % (sum(results), len(results)))
sys.exit(0 if all(results) else 1)
