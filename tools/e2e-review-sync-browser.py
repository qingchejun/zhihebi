# 手机打分 → 电脑出纸，两台设备走一遍（2026-12-23）。
#   1. 识字：电脑打印，手机点 3 个没认出、提交后立刻关页；电脑再打开，下一张含这 3 个字。
#   2. 奥数：勾过范围后，手机给新课打「全对」，电脑的综合卷范围自动加上它，当天定好的那张不变；亲手去掉的能一键加回。
#   3. 综合卷点「重新生成」，换一台设备登录看到的还是重新生成的那张。
#   4. 暂不出题的「巧算加减法（进阶）」：标了已学、勾在范围里也不出；单独点进去能出。
#   5. 错题本：排得上的、排队的、范围放不下的、没混进综合卷的，说法各是各的。
# 用法同 tools/e2e-cuoti-browser.py（先起本机预览）。
import json, subprocess, sys, time
from playwright.sync_api import sync_playwright

subprocess.run(['npx', 'wrangler', 'd1', 'execute', 'lianxizhi', '--local', '--command',
                "DELETE FROM limits WHERE scope LIKE 'ip%' OR scope = 'all'"], capture_output=True)
BASE = 'http://127.0.0.1:8999'
EMAIL = 'rs%d@local.test' % int(time.time())
SHOTS = len(sys.argv) > 1 and sys.argv[1]
results = []


def check(name, ok, extra=''):
    results.append(bool(ok))
    print(('✓ ' if ok else '✗ ') + name + ((' → ' + str(extra)) if not ok else ''))


def register(page):
    codes = []
    page.on('response', lambda r: codes.append(r) if r.url.endswith('/api/auth/register') else None)
    page.goto(BASE + '/')
    page.click('[data-wl-signup]')
    page.wait_for_selector('dialog.account-dialog form[data-view="register"]', timeout=5000)
    page.fill('form[data-view="register"] input[name="email"]', EMAIL)
    page.fill('form[data-view="register"] input[name="password"]', 'password123')
    page.click('form[data-view="register"] [data-act="submit"]')
    page.wait_for_selector('.code-box', timeout=30000)
    for box, digit in zip(page.query_selector_all('.code-box'), json.loads(codes[-1].text())['dev_code']):
        box.type(digit)
    page.wait_for_function('() => window.SumSum && SumSum.account && SumSum.account.state.loggedIn', timeout=20000)
    page.wait_for_timeout(1500)


def login(page):
    page.goto(BASE + '/')
    if not page.is_visible('form[data-view="login"]'):
        page.click('.sh-act a.sh-login')
    page.fill('form[data-view="login"] input[name="email"]', EMAIL)
    page.fill('form[data-view="login"] input[name="password"]', 'password123')
    page.click('form[data-view="login"] [data-act="submit"]')
    page.wait_for_function('() => window.SumSum && SumSum.account && SumSum.account.state.loggedIn', timeout=30000)
    page.wait_for_timeout(1500)


def goto(page, path):
    page.goto(BASE + path)
    page.wait_for_selector('html[data-sumsum-ready="1"]', timeout=15000)
    for _ in range(3):  # 等第一次同步完；拉到新的会自动刷新，刷新后再等一次
        try:
            page.evaluate("async () => { await SumSum.accountUI.initialSync }")
        except Exception:
            pass
        page.wait_for_timeout(500)
        page.wait_for_selector('html[data-sumsum-ready="1"]', timeout=15000)
    page.evaluate("document.querySelectorAll('dialog[open]').forEach(d => d.close())")


def printed(page):
    page.evaluate("window.dispatchEvent(new Event('beforeprint'))")
    page.wait_for_timeout(700)
    return page.evaluate('SumSum.sheets.current().id')


def get(page, key):
    return page.evaluate('k => SumSum.store.get(k)', key)


def qs(page):
    return page.evaluate("(SumSum.store.get('sumsum:aoshu:composite-day:v1') || {}).questions.map(q => q.topicId + '#' + q.key)")


with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome')
    errs = []

    def ctx(**kw):
        c = br.new_context(**kw)
        c.on('page', lambda pg: pg.on('pageerror', lambda e: errs.append(str(e))))
        return c

    desk = ctx(viewport={'width': 1440, 'height': 900})
    mob = ctx(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    d = desk.new_page()
    register(d)
    m0 = mob.new_page()
    login(m0)

    # 1. 识字
    goto(d, '/shizi')
    sid = printed(d)
    before = d.evaluate('SumSum.shiziMark.paperAt(SumSum.shiziMark.paperCount() - 1)')
    wrong = list(before['chars'])[3:6]
    m = mob.new_page()
    m.goto(BASE + '/mark?id=' + sid)
    card = '[data-card="%s"] ' % sid
    m.wait_for_selector(card + '[data-rate-item]', timeout=20000)
    for ch in wrong:
        m.click(card + '[data-rate-item="%s"]' % ch)
    m.click(card + '[data-rate-submit]')
    m.close()  # 不等，立刻关
    time.sleep(1.5)
    goto(d, '/shizi')
    after = d.evaluate('SumSum.shiziMark.paperAt(SumSum.shiziMark.paperCount() - 1)')
    check('手机提交后立刻关页，电脑也收到了', after['chars'] != before['chars'] and not after['settled'], after)
    check('电脑出的下一张含刚错的 3 个字', all(c in after['chars'] for c in wrong), [wrong, after])

    # 2. 奥数：先定范围、出当天的综合卷
    d.evaluate("""() => {
      SumSum.store.set('sumsum:aoshu:learned:v1', ['daxiao', 'dijige', 'qiaosuan', 'qiaosuanjj'])
      SumSum.store.set('sumsum:aoshu:v1', Object.assign({}, SumSum.store.get('sumsum:aoshu:v1') || {}, { reviewTopics: 'daxiao,dijige,qiaosuan,qiaosuanjj', count: 10 }))
    }""")
    d.wait_for_timeout(2600)
    goto(d, '/aoshu?review=true')
    q1 = qs(d)
    check('暂不出题的课：学过、勾着也不出', len(q1) == 10 and not any(q.startswith('qiaosuanjj#') for q in q1), q1)
    check('勾着的记录还留着', 'qiaosuanjj' in get(d, 'sumsum:aoshu:v1')['reviewTopics'])
    id1 = d.evaluate('SumSum.sheets.current().id')
    goto(d, '/aoshu?topic=qiaosuanjj&review=false')
    check('单独点进这课照样能出练习', d.evaluate("SumSum.sheets.current().info.units.map(u => u.key).join()") == 'qiaosuanjj')
    goto(d, '/aoshu?topic=coushi&review=false')
    sid = printed(d)
    m = mob.new_page()
    m.goto(BASE + '/mark?id=' + sid)
    card = '[data-card="%s"] ' % sid
    m.wait_for_selector(card + '[data-rate-all]', timeout=20000)
    m.click(card + '[data-rate-all]')
    m.click(card + '[data-rate-submit]')
    m.wait_for_function("() => { const t = document.getElementById('cloud-toast'); return t && !t.hidden && t.textContent.includes('已存好') }", timeout=10000)
    check('手机上写「已存好，可以关了」', True)
    if SHOTS: m.screenshot(path=SHOTS + '/mark-saved.png')
    m.close()
    goto(d, '/aoshu?review=true')
    check('新学的课自动进综合卷范围', 'coushi' in get(d, 'sumsum:aoshu:v1')['reviewTopics'].split(','), get(d, 'sumsum:aoshu:v1')['reviewTopics'])
    check('当天定好的那张和纸号都不变', qs(d) == q1 and d.evaluate('SumSum.sheets.current().id') == id1)
    d.click('#scope-list [data-scope="coushi"]')
    d.wait_for_timeout(300)
    check('亲手去掉：范围里没了、提示有 1 课没混进来', 'coushi' not in get(d, 'sumsum:aoshu:v1')['reviewTopics'] and '有 1 课' in d.inner_text('#scope-miss'), d.inner_text('#scope-miss'))
    if SHOTS: d.locator('#review-scope').screenshot(path=SHOTS + '/scope.png')
    d.click('#scope-miss button')
    d.wait_for_timeout(300)
    check('点一下加进来，提示消失', 'coushi' in get(d, 'sumsum:aoshu:v1')['reviewTopics'] and d.is_hidden('#scope-miss'))
    d.click('.tp-dot[data-learn="jiajian"]')
    d.wait_for_timeout(300)
    check('目录里标已学也自动加；再点取消跟着拿出', 'jiajian' in get(d, 'sumsum:aoshu:v1')['reviewTopics'])
    d.click('.tp-dot[data-learn="jiajian"]')
    d.wait_for_timeout(300)
    check('取消已学', 'jiajian' not in get(d, 'sumsum:aoshu:v1')['reviewTopics'])

    # 3. 重新生成后换设备
    q2 = qs(d)
    d.click('#btn-regen')
    d.wait_for_timeout(2800)
    q3 = qs(d)
    check('重新生成换了一张', q3 != q2)
    goto(d, '/aoshu?review=true')
    check('再打开还是重新生成的那张', qs(d) == q3)
    other = ctx(viewport={'width': 1440, 'height': 900})
    o = other.new_page()
    login(o)
    goto(o, '/aoshu?review=true')
    check('别的设备上也是那张', qs(o) == q3, [q3, qs(o)])

    # 5. 错题本
    d.evaluate("""() => {
      const SC = SumSum.sheetsCore, St = SumSum.store
      const at = n => Date.now() - n * 86400000
      const ymd = n => { const x = new Date(at(n)); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0') }
      const put = (id, module, n, items, wrong) => {
        const r = SC.newRecord({ id, module, title: id, date: ymd(n), units: [], items }, at(n))
        r.rating = { all: { level: 'ok', at: at(n) } }; r.wrong = wrong; St.set(SC.keyOf(id), r)
      }
      const ks = ['9 + 4', '8 + 5', '7 + 6', '9 + 5', '8 + 6', '9 + 6', '8 + 7', '9 + 7', '6 + 5', '7 + 4', '9 + 2', '9 + 3']
      ks.forEach((k, i) => put('kkkkk' + 'abcdefghjkmn'[i], 'kousuan', 12 - i, [{ key: k, cat: 'carry' }], [k]))
      put('kkkkkz', 'kousuan', 3, [{ key: '7 × 8', cat: 'mul' }], ['7 × 8'])
      St.set('sumsum:aoshu:v1', Object.assign({}, St.get('sumsum:aoshu:v1'), { reviewTopics: 'daxiao', count: 5 }))
      put('aaaaaa', 'aoshu', 1, [{ key: '1', unit: 'daxiao' }, { key: '2', unit: 'dijige' }, { key: '3', unit: 'qiaosuanjj' }], ['1', '2', '3'])
    }""")
    d.wait_for_timeout(500)
    goto(d, '/cuoti#kousuan')
    ks = d.inner_text('#kousuan')
    want = lambda q: d.evaluate("q => { const r = [...document.querySelectorAll('.ct-row')].find(x => x.querySelector('.ct-q').textContent.includes(q)); return r ? r.querySelector('.ct-due').textContent : '' }", q)
    check('口算：积压时 8 道写今天会出', ks.count('今天的纸会出') == 8, ks.count('今天的纸会出'))
    check('口算：排不上的写排队中', ks.count('排队中') == 4, ks.count('排队中'))
    check('口算：范围放不下的写明白', '出不了' in want('7 × 8'), want('7 × 8'))
    check('奥数：在综合卷里的写会出', want('数的大小比较') == '今天的综合卷会出', want('数的大小比较'))
    check('奥数：没混进综合卷的写明白', '没混进综合卷' in want('第几个和摆数'), want('第几个和摆数'))
    check('奥数：暂不出题的写明白', want('巧算加减法（进阶）') == '这课先不出题', want('巧算加减法（进阶）'))
    href = d.get_attribute('#aoshu .ct-head a', 'href')
    check('奥数错题卷不带暂不出题的课', 'qiaosuanjj' not in href, href)
    if SHOTS: d.screenshot(path=SHOTS + '/cuoti.png', full_page=True)
    says = d.evaluate("[...document.querySelectorAll('#kousuan .ct-row')].filter(r => r.querySelector('.ct-due').textContent === '今天的纸会出').map(r => r.querySelector('.ct-q').textContent.split(' = ')[0])")
    goto(d, '/' + href.lstrip('/'))
    check('错题卷只混错过的课', d.evaluate("[...new Set(SumSum.sheets.current().info.units.map(u => u.key))].sort().join()") == 'daxiao,dijige')
    check('印错题卷不改家长勾的综合卷范围', get(d, 'sumsum:aoshu:v1')['reviewTopics'] == 'daxiao', get(d, 'sumsum:aoshu:v1')['reviewTopics'])
    d.reload()
    d.wait_for_selector('html[data-sumsum-ready="1"]')
    check('刷新还是这张错题卷', (d.evaluate('SumSum.sheets.current().info.ref') or {}).get('cuoti') is True)
    goto(d, '/aoshu?topic=coushi&reviewTopics=coushi')
    check('旧网址里带的范围不盖掉存着的', get(d, 'sumsum:aoshu:v1')['reviewTopics'] == 'daxiao', get(d, 'sumsum:aoshu:v1')['reviewTopics'])
    goto(d, '/kousuan')
    d.evaluate("() => { const e = document.getElementById('f-count'); if (e && e.value !== '20') { e.value = '20'; e.dispatchEvent(new Event('change')) } }")
    d.wait_for_timeout(500)
    keys = d.evaluate('SumSum.sheets.current().info.items.map(i => i.key)')
    check('错题本说会出的，口算纸上真的都有', len(says) == 8 and all(k in keys for k in says), [says, keys])

    check('没有脚本错误', not errs, errs)
    br.close()
print('%d / %d' % (sum(results), len(results)))
sys.exit(0 if all(results) else 1)
