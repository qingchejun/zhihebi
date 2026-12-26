# 识字卷面日期比日历早、考过的旧卷不能再被今天页当成今天的（2026-12-23 站长遇到的）。
#   1. 写着今天日期的卷前天就考过了 → 今天页出一张新的。
#   2. 已经误打出来的那张：打分页列在「没打分」里，不显示「全对」；打完分两边都不再催。
# 用法同 tools/e2e-today-browser.py（先起本机预览）。
import json
import subprocess
import sys
import time
from playwright.sync_api import sync_playwright

# 本机预览同一 IP 注册有频率限制，先清掉（只动本机数据库）
subprocess.run(['npx', 'wrangler', 'd1', 'execute', 'lianxizhi', '--local', '--command',
                "DELETE FROM limits WHERE scope LIKE 'ip%' OR scope = 'all'"], capture_output=True)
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
OLD = '荷将年炖咛蒸京繁防点饲旦望呢务赏完很挥蘑'
SEED = """([old, reprint]) => {
  const S = SumSum.store, C = SumSum.sheetsCore, D = 86400000, now = Date.now()
  const day = n => { const x = new Date(now + n * D), p = v => String(v).padStart(2, '0'); return x.getFullYear() + '-' + p(x.getMonth() + 1) + '-' + p(x.getDate()) }
  const keys = ['sumsum:shizi:daily:v1', 'sumsum:today:day:v1', 'sumsum:today:list:v1']
  C.records(S).filter(r => r.module === 'shizi').forEach(r => { S.set(C.keyOf(r.id), { ...r, skipped: true }); keys.push(C.keyOf(r.id)) })
  S.set(keys[0], { papers: [{ d: day(0), chars: old, wrong: '', settled: true }, { d: day(1), chars: '然裙递赛高腻妹聊邦毒扔津严溜后', wrong: '', settled: true, on: day(-1) }] })
  S.set(keys[1], { d: day(0), n: {}, roll: {}, printed: reprint ? { shizi: true } : {} })
  S.set(keys[2], { order: ['shizi'], on: ['shizi'], ans: {} }) /* 清单里只留识字 */
  const rec = (id, n, more) => { S.set(C.keyOf(id), { id, module: 'shizi', title: '识字 · 每日一卷', date: day(n), printedAt: now + n * D - 1000, units: [], items: Array.from(old).map(c => ({ key: c, label: c })), ref: { kind: 'daily', d: day(0) }, rating: null, wrong: null, applied: null, ...more }); keys.push(C.keyOf(id)) }
  rec('szaaaa', -2, { done: true, doneAt: now - 2 * D, wrong: ['咛', '蒸'] })
  if (reprint) rec(reprint, 0, {})
  S.stampNow(keys)
}"""
FACE = "() => { const h = document.querySelector('#p-shizi .td-host'); return h ? Array.from(h.shadowRoot.querySelectorAll('.shizi-cell')).map(c => c.dataset.ch).join('') : '' }"


def today(pg):
    pg.goto(BASE + '/')
    pg.wait_for_function(READY, timeout=60000)
    pg.wait_for_timeout(300)


def shot(pg, name):
    if SHOTS:
        pg.screenshot(path='%s/%s.png' % (SHOTS, name))


with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome')
    ctx = br.new_context(viewport={'width': 1440, 'height': 900})
    ctx.add_init_script(OLD_USER)
    register(ctx)
    pg = ctx.new_page()
    pg.set_default_timeout(10000)
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    today(pg)
    pg.evaluate(SEED, [OLD, False])
    pg.wait_for_timeout(2500)
    today(pg)
    face = pg.evaluate(FACE)
    check('今天页：不再拿出考过的旧卷，出新的', face and face != OLD, face)
    check('识字没写「今天已打印 / 已打分」', '今天已' not in pg.inner_text('#td-list li:has-text("识字")'))

    # 先用临时纸号打开一次，拿到页面自己算的纸号，再按真的纸号记这张纸
    pg.evaluate(SEED, [OLD, 'szbbbb'])
    pg.wait_for_timeout(2500)
    today(pg)
    rid = next(f for f in pg.frames if f.name == 'zhb-embed:shizi').evaluate('() => SumSum.sheets.current().id')
    pg.evaluate(SEED, [OLD, rid])
    pg.wait_for_timeout(2500)
    today(pg)
    check('今天已经误打出来的：还是它，不再多出一张', pg.evaluate(FACE) == OLD, pg.evaluate(FACE))
    check('今天页催打分：识字 1 张', '识字 1 张' in pg.inner_text('body'))
    shot(pg, '1-今天页')
    pg.goto(BASE + '/mark?module=shizi')
    pg.wait_for_selector('.mcard', timeout=15000)
    pg.wait_for_timeout(1500)
    txt = pg.inner_text('#mark-page')
    check('打分页也说还有 1 张，不是「都打好分了」', '没打分的纸 · 1 张' in txt and '都打好分了' not in txt, txt[:200])
    check('没有假的「全对」', pg.query_selector('.hrow-st.is-ok') is None)
    shot(pg, '2-打分页')
    pg.click('[data-sheet="%s"][data-rate-item="蒸"]' % rid)
    pg.click('[data-sheet="%s"][data-rate-submit]' % rid)
    pg.wait_for_timeout(2500)
    check('提交后记成错 1 题', '错 1 题' in pg.inner_text('[data-card="%s"]' % rid), pg.inner_text('[data-card="%s"]' % rid))
    check('以前那次的分没被改', pg.evaluate("() => SumSum.store.get(SumSum.sheetsCore.keyOf('szaaaa')).wrong.join('')") == '咛蒸')
    today(pg)
    check('回到今天页：不再催识字，显示今天已打分', '识字 1 张' not in pg.inner_text('body') and '今天已打分' in pg.inner_text('#td-list li:has-text("识字")'))
    check('没有脚本报错', not errs, errs[:5])
    br.close()

print('\n%d / %d 通过' % (sum(results), len(results)))
sys.exit(0 if all(results) else 1)
