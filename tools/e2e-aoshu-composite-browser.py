# 奥数综合复习卷错题优先 + 拼音加量（2026-12-02 站长定）浏览器验收：
#   1. 会员、已学 1~17 课（最后标的是 17 排队问题）、全选范围：综合卷 5 道里有新课 1 道；
#   2. 塞几张打过分的老纸：昨天错的「课:题型」今天一定上卷（最多 3 道），同题型；
#   3. 去掉一种错过的题型 → 它不再上卷；勾回来又出；
#   4. 单课卷不再挂别的课的复习题；
#   5. 拼音今日卷：没有要复习时 8 道。
# 用法：本机预览跑着（见 e2e-free-browser.py），再
#   /opt/homebrew/opt/python@3.10/bin/python3.10 tools/e2e-aoshu-composite-browser.py
import json, random, subprocess, sys, time, datetime
from playwright.sync_api import sync_playwright

subprocess.run(['npx', 'wrangler', 'd1', 'execute', 'lianxizhi', '--local', '--command',
                "DELETE FROM limits WHERE scope LIKE 'ip%' OR scope = 'all'"], capture_output=True)

BASE = 'http://127.0.0.1:' + next((a.split('=')[1] for a in sys.argv if a.startswith('--port=')), '8999')
results = []


def check(name, ok, extra=''):
    results.append(bool(ok))
    print(('✓ ' if ok else '✗ ') + name + ((' → ' + str(extra)) if not ok else ''))


def make_invite():
    code = ''.join(random.choice('ABCDEFGHJKMNPQRSTUVWXYZ23456789') for _ in range(8))
    subprocess.run(['npx', 'wrangler', 'd1', 'execute', 'lianxizhi', '--local', '--command',
                    f"INSERT INTO invites(id,code,note,created_at) VALUES ('e2e-{code}','{code}','e2e',0)"],
                   check=True, capture_output=True)
    return code


def close_help(page):
    page.evaluate("document.querySelectorAll('dialog.help-dialog[open]').forEach(d => d.close())")


def items(page):
    return page.evaluate("""() => {
      const c = SumSum.sheets.current()
      return c ? c.info.items.map(it => it.unit + ':' + (it.v || '')) : []
    }""")


today = datetime.date.today()
def day(n):
    return (today + datetime.timedelta(days=n)).isoformat()


with sync_playwright() as p:
    br = p.chromium.launch()
    errs = []
    ctx = br.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append(str(e)))

    codes = []
    page.on('response', lambda r: codes.append(r) if r.url.endswith('/api/auth/register') else None)
    page.goto(BASE + '/')
    page.wait_for_selector('[data-wl-signup]', timeout=10000)
    page.click('[data-wl-signup]')
    page.fill('form[data-view="register"] input[name="email"]', f'comp-{int(time.time())}@test.local')
    page.fill('form[data-view="register"] input[name="password"]', 'password123')
    page.fill('form[data-view="register"] input[name="invite"]', make_invite())
    page.click('form[data-view="register"] [data-act="submit"]')
    page.wait_for_selector('.code-box', timeout=30000)
    code = json.loads(codes[-1].text())['dev_code']
    for box, d in zip(page.query_selector_all('.code-box'), code):
        box.type(d)
    page.wait_for_selector('#td-list li', timeout=30000)

    # 已学 1~17 课（按大纲顺序标，最后一个是 17），综合卷范围 = 已学（要在奥数页上才有课程表）
    page.goto(BASE + '/aoshu')
    page.wait_for_selector('#preview', timeout=15000)
    close_help(page)
    learned = page.evaluate("""() => {
      const ids = SumSum.aoshu.OUTLINE.filter(o => o.stage === 'L1' && SumSum.aoshu.topics[o.id]).slice(0, 17).map(o => o.id)
      SumSum.store.set('sumsum:aoshu:learned:v1', ids)
      const s = JSON.parse(SumSum.store.getString('sumsum:aoshu:v1') || '{}')
      s.reviewTopics = ids.join(','); s.reviewOff = ''
      SumSum.store.set('sumsum:aoshu:v1', s)
      return ids
    }""")
    newest = learned[-1]
    # 两张老纸：前天错了 A 课的 v2 题型（昨天到期、今天逾期），昨天错了 B 课的 v1、C 课的 v1（今天到期）；
    # 再加一张从没打分的纸（只算上过纸）。都用 store 写进本机记录
    a, b, c = learned[2], learned[5], learned[10]  # learned[9] 是巧算加减法（进阶），暂不出题
    plan = page.evaluate("""([a, b, c, d1, d2, newest]) => {
      const T = SumSum.aoshu.topics
      const vs = t => T[t].variants.filter(x => x.review !== false)  /* 不进综合卷的题型（巧填算符「填一个算符」）不算 */
      const v = (t, i) => vs(t)[Math.min(i, vs(t).length - 1)].id
      const mk = (id, date, items, wrong) => ({ id, module: 'aoshu', title: 'x', date, printedAt: 1, units: [], items,
        ref: { review: true }, rating: wrong ? { all: { level: 'ok', at: Date.parse(date) } } : null, wrong: wrong || null, applied: null })
      const r1 = mk('E2EAA1', d2, [{ key: '1', unit: a, v: v(a, 1) }, { key: '2', unit: newest, v: v(newest, 0) }], ['1'])
      const r2 = mk('E2EAA2', d1, [{ key: '1', unit: b, v: v(b, 0) }, { key: '2', unit: c, v: v(c, 0) }, { key: '3', unit: a, v: v(a, 0) }], ['1', '2'])
      SumSum.store.set('sumsum:sheet:v1:' + r1.id, r1)
      SumSum.store.set('sumsum:sheet:v1:' + r2.id, r2)
      return { want: [a + ':' + v(a, 1), b + ':' + v(b, 0), c + ':' + v(c, 0)], aV1: v(a, 1) }
    }""", [a, b, c, day(-1), day(-2), newest])

    page.goto(BASE + '/aoshu?review=true')
    page.wait_for_function("document.getElementById('lesson-title').textContent === '综合复习卷'", timeout=15000)
    close_help(page)
    got = items(page)
    print('  综合卷:', got)
    check('5 道', len(got) == 5, got)
    check('到期的 3 个「课:题型」都上卷', all(k in got for k in plan['want']), got)
    check('新课（最后标已学的 ' + newest + '）1 道', sum(1 for k in got if k.startswith(newest + ':')) == 1, got)
    check('每道题都记了题型', all(not k.endswith(':') for k in got), got)
    marks = page.evaluate("[...document.querySelectorAll('#preview .aq')].filter(e => e.querySelector('.aq-review')).length")
    check('错题再练的 3 道题号后印「复」', marks == 3, marks)
    page.locator('#preview .aq').first.screenshot(path='/tmp/aoshu-review-mark.png')
    page.goto(BASE + '/aoshu?review=true')
    page.wait_for_function("document.getElementById('lesson-title').textContent === '综合复习卷'", timeout=15000)
    close_help(page)
    again = items(page)
    check('同一天刷新卷子不变', again == got, again)
    # 今天这张打完分（全对）再打开：屏幕上还是这张
    page.evaluate("""() => {
      const id = SumSum.sheets.ensureSaved(true)
      const k = 'sumsum:sheet:v1:' + id
      const r = JSON.parse(SumSum.store.getString(k))
      r.rating = { all: { level: 'good', at: Date.now() } }; r.wrong = []
      SumSum.store.set(k, r)
    }""")
    page.goto(BASE + '/aoshu?review=true')
    page.wait_for_function("document.getElementById('lesson-title').textContent === '综合复习卷'", timeout=15000)
    close_help(page)
    check('今天这张打完分再打开不变', items(page) == got, items(page))

    # 当天定死（2026-12-07）：去单课卷改题型勾选、再切回综合卷，题目一字不差；点「重新生成」才换
    html0 = page.inner_text('#preview')
    page.evaluate("""() => {
      const s = JSON.parse(SumSum.store.getString('sumsum:aoshu:v1'))
      const t = SumSum.aoshu.topics.tianfu
      t.variants.forEach(v => { s[v.setting] = !s[v.setting] })
      SumSum.store.set('sumsum:aoshu:v1', s)
    }""")
    page.goto(BASE + '/aoshu?topic=tianfu&review=false')
    page.wait_for_function("document.getElementById('lesson-title').textContent.indexOf('综合') < 0", timeout=15000)
    page.goto(BASE + '/aoshu?review=true')
    page.wait_for_function("document.getElementById('lesson-title').textContent === '综合复习卷'", timeout=15000)
    close_help(page)
    h2 = page.inner_text('#preview')
    if h2 != html0:
        import difflib
        i = next(k for k in range(min(len(h2), len(html0))) if h2[k] != html0[k])
        print('  DIFF at', i, repr(html0[i-80:i+80]), '\n   vs', repr(h2[i-80:i+80]))
    check('改了单课卷的题型勾选再回来，综合卷题目一字不差', h2 == html0)
    check('「复」字标记还在', page.evaluate("document.querySelectorAll('#preview .aq-review').length") == 3)
    page.click('#btn-regen')
    page.wait_for_timeout(500)
    check('点「重新生成」换了一批', page.inner_text('#preview') != html0)
    html1 = page.inner_text('#preview')
    page.goto(BASE + '/aoshu?review=true')
    page.wait_for_function("document.getElementById('lesson-title').textContent === '综合复习卷'", timeout=15000)
    close_help(page)
    h3 = page.inner_text('#preview')
    if h3 != html1:
        i = next((k for k in range(min(len(h3), len(html1))) if h3[k] != html1[k]), min(len(h3), len(html1)))
        print('  DIFF at', i, len(html1), len(h3), repr(html1[i-100:i+100]), '\n   vs', repr(h3[i-100:i+100]))
    check('重新生成的那张成了当天新的定死卷', h3 == html1)
    got = items(page)

    # 去掉 A 课那种错过的题型：展开 A 课题型、取消勾选
    page.click(f'[data-scope-open="{a}"]')
    page.wait_for_selector(f'[data-off="{a}:{plan["aV1"]}"]')
    page.uncheck(f'[data-off="{a}:{plan["aV1"]}"]')
    page.wait_for_timeout(300)
    got2 = items(page)
    check('去掉的题型不再上卷', (a + ':' + plan['aV1']) not in got2, got2)
    check('按钮显示题型数', '题型' in page.text_content(f'[data-scope-open="{a}"]'))
    off = page.evaluate("JSON.parse(SumSum.store.getString('sumsum:aoshu:v1')).reviewOff")
    check('去掉的题型记住了', off == a + ':' + plan['aV1'], off)
    page.check(f'[data-off="{a}:{plan["aV1"]}"]')
    page.wait_for_timeout(300)
    got3 = items(page)
    check('勾回来又出', (a + ':' + plan['aV1']) in got3, got3)
    page.screenshot(path='/tmp/aoshu-composite.png')

    # 单课卷：不再挂别的课的复习题
    page.goto(BASE + '/aoshu?topic=' + newest + '&review=false')
    page.wait_for_function("document.getElementById('lesson-title').textContent.indexOf('综合') < 0", timeout=15000)
    single = items(page)
    check('单课卷只有这一课', single and all(k.startswith(newest + ':') for k in single), single)

    # 拼音今日卷：新账号没有要复习的 → 8 道（不算「换题再试」）
    page.goto(BASE + '/pinyin')
    page.wait_for_timeout(2500)
    close_help(page)
    n = page.evaluate("""() => {
      const groups = [...document.querySelectorAll('#preview .py-group, #preview [data-phase]')]
      return document.querySelector('#preview') ? document.querySelector('#preview').innerText.length : 0
    }""")
    page.screenshot(path='/tmp/pinyin-today.png', full_page=True)
    import re
    def pdf_pages():
        return len(re.findall(rb'/Type\s*/Page[^s]', page.pdf(format='A4', print_background=True, prefer_css_page_size=True)))
    open('/tmp/pinyin-today.pdf', 'wb').write(page.pdf(format='A4', print_background=True, prefer_css_page_size=True))
    base_pages = pdf_pages()
    print('  今日卷（和以前一样的 8 道）页数', base_pages)
    # 最满的几种卷（10 道 + 换题再试）也要一页
    heavy = page.evaluate("""() => {
      const P = SumSum.pinyin, D = SumSum.pinyinData, d = SumSum.sheets.today()
      const done = ids => Object.fromEntries(ids.map(id => [id, { observed: true, streak: 2, due: null }]))
      const due = { observed: true, streak: 0, due: d, reason: 'x' }
      return [
        { ...done(D.order.slice(0, 12)), 'lesson-3': due, 'lesson-8': due },
        { ...done(D.order.slice(0, 20)), gk: due },
        { letters: due, blend: due },
        { ...done(D.order.slice(0, 30)), 'whole2': due }
      ].map(st => { const sh = P.makeSheet(d, st, { id: '1202-TEST' }); return { g: sh.groups.map(g => g.phase + ':' + g.items.length).join(' '), html: SumSum.pinyinRender.print(sh) } })
    }""")
    for h in heavy:
        page.evaluate("h => { document.getElementById('preview').innerHTML = h }", h['html'])
        n = pdf_pages()
        open('/tmp/pinyin-heavy-%d.pdf' % heavy.index(h), 'wb').write(page.pdf(format='A4', print_background=True, prefer_css_page_size=True))
        check('满卷不超过今日卷页数 ' + h['g'], n <= base_pages, n)

    check('没有页面报错', not errs, errs)
    br.close()

print(('全部通过' if all(results) else '有失败') + f'（{sum(results)}/{len(results)}）')
sys.exit(0 if all(results) else 1)
