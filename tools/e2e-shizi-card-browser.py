# 识字页改版（2026-12-23）浏览器验收：识字 / 复习两个页签、学卡片、旧网址、免费版。
#   先起本机预览（npx wrangler pages dev . --port 8999 --binding SESSION_SECRET=dev-secret --binding DEV_SHOW_CODE=1），再
#   /opt/homebrew/opt/python@3.10/bin/python3.10 tools/e2e-shizi-card-browser.py
# 三段互不相干，默认同时跑；只跑一段：后面写 desktop / mobile / paper / sweep-rj1a（四册和 hongen 各一个）。截图在 /tmp/shizi-*.png
import json, subprocess, sys, time
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:8999'
results = []
KEEP = ['sumsum:shizi:wrong:v3', 'sumsum:shizi:daily:v1', 'sumsum:shizi:v1']


def check(name, ok, extra=''):
    results.append(bool(ok))
    print(('✓ ' if ok else '✗ ') + name + ((' → ' + str(extra)[:400]) if not ok else ''))


def d1(sql):
    subprocess.run(['npx', 'wrangler', 'd1', 'execute', 'lianxizhi', '--local', '--command', sql], check=True, capture_output=True)


def close_dialogs(page):
    page.evaluate("document.querySelectorAll('dialog[open]').forEach(d => d.close())")


def go(page, path):
    page.goto(BASE + path)
    page.wait_for_selector('.help-credits' if path == '/help' else 'html[data-sumsum-ready="1"]', timeout=10000)
    close_dialogs(page)


def view(page):
    return page.get_attribute('html', 'data-view')


def data(page):
    return page.evaluate('ks => ks.map(k => localStorage.getItem(k))', KEEP)


def reg(page, email):
    got = page.evaluate("""async e => {
      const post = (u, b) => fetch('/api/auth/' + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.json())
      const r = await post('register', { email: e, password: 'a'.repeat(64) })
      return post('verify', { email: e, code: r.dev_code })
    }""", email)
    assert got.get('ok'), got


def seed(page):
    # 有档案（一上）、有错字：日 月 在课本里，萝 只有某恩识字有；另有一个已经过关的
    page.evaluate("""() => {
      const St = SumSum.store
      St.set('sumsum:profile:v1', { v: 1, cur: 0, kids: [{ grade: 1, term: 'a', math: 'rj' }] })
      const e = { add: '2026-12-01', n: 1, k: 0, due: '2026-12-02', first: '2026-12-01' }
      St.set('sumsum:shizi:wrong:v3', { 日: e, 月: Object.assign({}, e, { n: 2, k: 1 }), 萝: e, 山: Object.assign({}, e, { out: '2026-12-05' }) })
    }""")


# 走遍一册的卡，量背面有没有超出卡片、按钮在不在屏幕里（不发录音请求）
BOOKS = {'rj1a': 280, 'rj1b': 413, 'rj2a': 477, 'rj2b': 463, 'hongen': 1620}
SWEEP = """() => {
  window.fetch = () => new Promise(() => {}); HTMLMediaElement.prototype.play = () => Promise.resolve()
  const q = s => document.querySelector(s), bad = [], seen = new Set()
  const N = document.querySelectorAll('#learn-panel [data-group]:not([data-group=wrong])').length
  let n = 0
  for (let i = 1; i <= N; i++) {
    q('#learn-panel [data-group="' + i + '"]').click()
    for (let g = 0; g < 60 && q('#learn [data-act="flip"]'); g++) {
      const ch = q('.lc-front').textContent
      q('#learn .lc-acts [data-act="flip"]').click(); seen.add(ch); n = seen.size
      const c = q('.lc-card'), a = q('.lc-acts').getBoundingClientRect()
      if (c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1) bad.push(ch + ' ' + c.scrollHeight + '/' + c.clientHeight + ' ' + c.scrollWidth + '/' + c.clientWidth)
      if (a.bottom > innerHeight || a.right > innerWidth) bad.push(ch + ' 按钮出屏')
      q('#learn [data-act="yes"]').click()
    }
    const d = q('.lc-card'); if (d.scrollHeight > d.clientHeight + 1) bad.push('学完页 ' + i)
  }
  return { n, bad, scroll: document.scrollingElement.scrollHeight > innerHeight + 1 || document.scrollingElement.scrollWidth > innerWidth }
}"""

# 停在第一张两个读音的卡上，截图看最挤的样子
TWO = """() => {
  const q = s => document.querySelector(s)
  for (const b of [...document.querySelectorAll('#learn-panel [data-group]:not([data-group=wrong])')].map(x => x.dataset.group)) {
    q('#learn-panel [data-group="' + b + '"]').click()
    while (q('#learn [data-act="flip"]')) {
      q('#learn .lc-acts [data-act="flip"]').click()
      if (q('.lc-two')) return
      q('#learn [data-act="yes"]').click()
    }
  }
}"""


def desktop(br, ctx, pg, errs, email):
    # ---------- 电脑：默认复习 ----------
    go(pg, '/shizi')
    pg.wait_for_selector('#preview .sheet')
    check('电脑打开进复习，出今日卷', view(pg) == 'review' and pg.is_visible('#preview .sheet') and not pg.is_visible('#learn'))
    check('卷子只有今日卷 / 错字卷', pg.locator('#mode-tabs .stage-tab').all_inner_texts() == ['今日卷', '错字卷 · 2'], pg.locator('#mode-tabs .stage-tab').all_inner_texts())
    check('页头不再另写标题，但读屏软件还读得到', pg.evaluate("document.querySelector('h1').getBoundingClientRect().width") <= 1 and pg.inner_text('h1') == '识字')
    check('更多设置收着', not pg.is_visible('#f-perpage'))
    pg.screenshot(path='/tmp/shizi-review-1360.png')
    pg.click('#sec-more summary')
    pg.screenshot(path='/tmp/shizi-review-more.png')
    check('点开更多设置，几样都在', all(pg.is_visible(s) for s in ['#order-field', '#f-perpage', '#f-title', '#btn-clear-wrong', '#pages-hint']))
    pg.click('#mode-tabs [data-mode="wrong"]')
    check('错字卷：课本里的 2 个字，能打印', pg.locator('#preview .shizi-cell').count() == 2 and pg.inner_text('#btn-print') == '打印错字卷' and not pg.is_disabled('#btn-print'))
    pg.click('#btn-history')
    check('错过的字：四个数和按课情况都在', pg.is_visible('.hist-cards') and pg.is_visible('.lesson-table') and not pg.is_visible('#btn-print'))
    pg.screenshot(path='/tmp/shizi-history.png')
    pg.click('.hist-back')
    check('返回卷子回到今日卷', pg.is_visible('#preview .sheet') and pg.inner_text('#btn-print') == '打印今日卷')

    # ---------- 旧网址 ----------
    for q, want in [('?mode=week', 'daily'), ('?mode=week&unit=3', 'daily'), ('?mode=wrong', 'wrong'), ('?mode=history', 'history')]:
        go(pg, '/shizi' + q)
        ok = view(pg) == 'review' and (pg.is_visible('.hist') if want == 'history' else pg.locator('#mode-tabs .active').get_attribute('data-mode') == want)
        check('旧网址 %s → %s' % (q, want), ok, pg.url)
    check('旧网址里的单元不改存着的设置', pg.evaluate("SumSum.store.get('sumsum:shizi:v1').unit") == 1)

    pg.evaluate("SumSum.store.set('sumsum:shizi:v1', Object.assign(SumSum.store.get('sumsum:shizi:v1'), { week: 7 }))")
    go(pg, '/shizi?font=kai')
    check('带卷子参数打开，存过的周次不丢', pg.evaluate("SumSum.store.get('sumsum:shizi:v1').week") == 7)

    # ---------- 电脑：识字 + 键盘 ----------
    go(pg, '/shizi')
    before = data(pg)
    pg.click('#btn-learn-wrong')
    check('「去学没认出的字」→ 错字组排最前', view(pg) == 'learn' and '没认出的 3 个字' in pg.inner_text('.lc-where') and pg.locator('#learn-panel .row-btn').first.get_attribute('data-group') == 'wrong')
    check('网址写着识字页签，刷新还在这里', 'tab=learn' in pg.url)
    check('识字时顶栏没有打印、打分', not pg.is_visible('#btn-print') and not pg.is_visible('#btn-mark'))
    pg.screenshot(path='/tmp/shizi-learn-1360.png')
    first = pg.inner_text('.lc-front')
    with pg.expect_response(lambda r: '/img/shizi/audio/' in r.url and r.ok):
        pg.keyboard.press('ArrowRight')
        check('没翻面时按 → 不算', pg.inner_text('.lc-front') == first)
        pg.keyboard.press(' ')
    pg.wait_for_selector('.lc-say.on', timeout=5000)
    check('空格翻面，自动读', True)
    pg.screenshot(path='/tmp/shizi-back-1360.png')
    pg.wait_for_selector('.lc-say:not(.on)', timeout=5000)
    pg.keyboard.press(' ')
    check('翻面后空格再听一遍', pg.locator('.lc-say.on').count() == 1 and pg.is_visible('.lc-line'))
    pg.keyboard.press('ArrowLeft')
    check('← 还不认识：换下一个', pg.inner_text('.lc-front') != first and '认识 0 / 3' in pg.inner_text('.lc-count'))
    for k in [' ', 'ArrowRight'] * 2:
        pg.keyboard.press(k)
    check('不认识的排到最后又出来', pg.inner_text('.lc-front') == first)
    for k in [' ', 'ArrowRight']:
        pg.keyboard.press(k)
    check('错字组收尾：学新课', '没认出的 3 个字学完了' in pg.inner_text('.lc-done') and '学新课' in pg.inner_text('.lc-acts'))
    pg.click('[data-act="next"]')
    check('没学过的从第一课开始（学校学到 = 整册）', '识字 1' in pg.inner_text('.lc-where'), pg.inner_text('.lc-where'))
    check('只展开正在学的单元', pg.locator('.lc-unit[open]').count() == 1)
    pg.click('.lc-unit:nth-of-type(5) summary')
    pg.click('.lc-acts [data-act="flip"]')
    check('翻卡片不会把自己展开的单元收回去', pg.locator('.lc-unit[open]').count() == 2)
    check('学卡片前后：错字集、每日卷、设置一个字节不变', data(pg) == before)
    pg.route('**/img/shizi/audio/**', lambda r: r.abort())
    pg.evaluate("document.querySelector('#learn-panel [data-group=\"22\"]').click()")
    pg.click('.lc-acts [data-act="flip"]')
    pg.wait_for_selector('.lc-bad:not([hidden])', timeout=5000)
    check('读音放不出来：说一声，照样能学', pg.locator('.lc-say.is-bad').count() == 1 and pg.is_enabled('[data-act="yes"]'))
    pg.unroute('**/img/shizi/audio/**')
    pg.click('.lc-say')
    pg.wait_for_selector('.lc-say:not(.is-bad)', timeout=5000)
    check('网好了点喇叭能恢复', True)
    pg.click('#view-tabs [data-view="review"]')
    check('切回复习，卷子照旧', pg.is_visible('#preview .sheet') and data(pg) == before and 'tab=' not in pg.url)

    # ---------- 以前印出来的单元检查卷 / 本周卷，照样扫码打分 ----------
    for kind, sid, chars in [('week', 'aaaaaa', '天地人'), ('week', 'cccccc', '你我他')]:
        pg.evaluate("""([kind, id, chars]) => {
          const C = SumSum.sheetsCore, d = new Date(), z = n => String(n).padStart(2, '0')
          SumSum.store.set(C.keyOf(id), C.newRecord({ id, module: 'shizi', title: '识字 · 检查卷', date: d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()),
            units: [], items: Array.from(chars).map(c => ({ key: c, label: c })), ref: { kind } }, Date.now()))
        }""", [kind, sid, chars])
        pg.goto(BASE + '/mark?id=' + sid)
        pg.click('[data-card="%s"] [data-rate-item="%s"]' % (sid, chars[0]))
        pg.click('[data-card="%s"] [data-rate-submit]' % sid)
        pg.wait_for_function("k => (SumSum.store.get('sumsum:shizi:wrong:v3') || {})[k]", arg=chars[0])
    check('旧的单元检查卷还能打分，没认出的字照样收进来', pg.evaluate("Object.keys(SumSum.store.get('sumsum:shizi:wrong:v3'))").count('天') == 1)

    # ---------- 打印：卡片不上纸；写字页照旧 ----------
    go(pg, '/shizi?tab=learn')
    pg.emulate_media(media='print')
    check('卡片不上纸', not pg.is_visible('#learn'))
    pg.emulate_media(media='screen')
    go(pg, '/xiezi')
    check('写字页：没有识字 / 复习页签，标题框照旧', pg.locator('#view-tabs').count() == 0 and pg.is_visible('#f-title') and pg.is_visible('#preview .sheet') and pg.is_visible('h1') and not pg.is_visible('#sec-more'))
    go(pg, '/help')
    check('使用说明最下面有录音署名', 'CC BY-SA 4.0' in pg.inner_text('.help-credits') and 'Audio-CMN' in pg.inner_text('.help-credits'))

    # ---------- 免费版 ----------
    d1("UPDATE users SET full_until = 1 WHERE email = '%s'" % email)
    for _ in range(10):
        go(pg, '/shizi?mode=wrong')
        if pg.evaluate('window.__SUMSUM_PLAN') == 'free':
            break
        time.sleep(1)
    check('免费版：错字卷上锁', pg.is_visible('#preview .full-lock') and pg.is_disabled('#btn-print') and pg.locator('#mode-tabs .tab-lock').count() == 1)
    pg.click('#mode-tabs [data-mode="daily"]')
    check('免费版：从上锁的错字卷切回今日卷，能打印', pg.is_visible('#preview .sheet') and pg.is_enabled('#btn-print'))
    go(pg, '/shizi?tab=learn')
    check('免费版：识字卡能学', pg.is_visible('.lc-front') and pg.input_value('#learn-panel select') == 'rj1a')
    check('免费版：接口不给会员的册', pg.evaluate("Promise.all(['rj1b', 'hongen'].map(b => fetch('/api/shizi/cards?book=' + b).then(r => r.status)))") == [403, 403])
    pg.select_option('#learn-panel select', 'rj2a')
    check('免费版：选会员的册显示锁，没有课可点', pg.is_visible('#learn .full-lock') and '统编二上' in pg.inner_text('#learn .full-lock') and pg.locator('#learn-panel .lc-unit').count() == 0)
    pg.screenshot(path='/tmp/shizi-lock-1360.png')
    pg.set_viewport_size({'width': 390, 'height': 760})
    pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/shizi-lock-390.png')
    check('免费版：手机上锁的说明一屏放下', pg.evaluate('document.scrollingElement.scrollHeight <= innerHeight + 1'), pg.evaluate('[document.scrollingElement.scrollHeight, innerHeight]'))
    check('免费版：手机上锁的说明不横向滚动', pg.evaluate('document.scrollingElement.scrollWidth <= innerWidth'))
    pg.set_viewport_size({'width': 1360, 'height': 800})
    pg.select_option('#learn-panel select', 'rj1a')
    check('免费版：换回一上接着学', pg.is_visible('.lc-front'))
    pg.evaluate("SumSum.store.set('sumsum:profile:v1', { v: 1, cur: 0, kids: [{ grade: 2, term: 'a', math: 'rj' }] })")
    go(pg, '/shizi?tab=learn')
    check('免费版：档案是二上先给一上，写明原因', '统编二上的卡片是会员功能，先学一年级上册' in pg.inner_text('#learn-panel') and pg.is_visible('.lc-front'), pg.inner_text('#learn-panel')[:200])
    go(pg, '/shizi')
    check('免费版：今日卷能出', pg.is_visible('#preview .sheet'))


def mobile(br, ctx, pg, errs, email):
    # ---------- 手机：走完整一课 ----------
    mob = br.new_context(viewport={'width': 390, 'height': 760}, has_touch=True, is_mobile=True, storage_state=ctx.storage_state())
    m = mob.new_page()
    m.set_default_timeout(10000)
    m.on('pageerror', lambda e: errs.append('手机 ' + str(e)))
    m.add_init_script("sessionStorage.setItem('sumsum-profile-later', '1')")
    m.goto(BASE + '/help')
    m.evaluate("SumSum.store.set('sumsum:shizi:wrong:v3', {})")
    m.evaluate("SumSum.store.remove('sumsum:shizi:card:at:v1')")
    papers = m.evaluate("localStorage.getItem('sumsum:shizi:daily:v1')")
    go(m, '/shizi')
    check('手机打开进识字，没有错字就直接进课', view(m) == 'learn' and '识字 1' in m.inner_text('.lc-where') and '先补这些' not in m.text_content('#learn-panel'))
    check('手机打开识字不会去出今日卷', m.evaluate("localStorage.getItem('sumsum:shizi:daily:v1')") == papers)
    m.screenshot(path='/tmp/shizi-m-front.png')
    m.tap('.lc-where')
    check('选课从底部弹出', m.is_visible('#learn-panel') and m.is_visible('.learn-shade'))
    m.screenshot(path='/tmp/shizi-m-pick.png')
    m.tap('#learn-panel [data-group="4"]')
    check('选完自动收起', not m.is_visible('#learn-panel') and '识字 4' in m.inner_text('.lc-where'))
    m.tap('.lc-acts [data-act="flip"]')
    m.screenshot(path='/tmp/shizi-m-back.png')
    m.tap('[data-act="yes"]')
    while m.locator('.lc-acts [data-act="flip"]').count():
        m.tap('.lc-acts [data-act="flip"]')
        m.tap('[data-act="yes"]')
    check('学完一课：收尾页、能去下一课', '这一课 8 个字学完了' in m.inner_text('.lc-done') and '下一课' in m.inner_text('.lc-acts'))
    m.screenshot(path='/tmp/shizi-m-done.png')
    check('记下学过、下次从下一课接着', m.evaluate("[!!SumSum.store.get('sumsum:shizi:card:v1:rj1a:4'), SumSum.store.get('sumsum:shizi:card:at:v1').i]") == [True, 5])
    check('学过的课打绿勾', m.locator('#learn-panel [data-group="4"] .lc-tick').count() == 1)
    go(m, '/shizi')
    check('再打开从下一课开始', '语文园地一' in m.inner_text('.lc-where'), m.inner_text('.lc-where'))
    m.evaluate("document.querySelector('#learn-panel [data-group=\"38\"]').click()")
    while m.locator('.lc-acts [data-act="flip"]').count():
        m.tap('.lc-acts [data-act="flip"]')
        m.tap('[data-act="yes"]')
    check('最后一课：这一册学完了，没有下一课', '这一册学完了' in m.inner_text('.lc-done') and '下一课' not in m.inner_text('.lc-acts'))
    m.tap('#view-tabs [data-view="review"]')
    m.wait_for_selector('#preview .sheet')
    check('手机复习：今日卷 / 错字卷在纸上面', m.is_visible('.mode-tabs-m') and not m.is_visible('#sec-tabs') and 'tab=review' in m.url)
    check('手机复习不横向滚动', m.evaluate('document.scrollingElement.scrollWidth <= innerWidth'))
    m.screenshot(path='/tmp/shizi-m-review.png')
    m.evaluate("SumSum.profile.reload()")
    m.wait_for_load_state()
    m.wait_for_selector('html[data-sumsum-ready="1"]')
    check('手机改了档案刷新，还停在复习', view(m) == 'review')
    go(m, '/shizi#print')
    check('手机带 #print 进复习、出确认条', view(m) == 'review' and m.is_visible('.confirm-bar'))
    go(m, '/shizi?embed=1')
    check('今天页藏着出题的进复习', view(m) == 'review')

    # ---------- 孩子不是一上：会员直接用自己那一册 ----------
    m.evaluate("SumSum.store.set('sumsum:profile:v1', { v: 1, cur: 0, kids: [{ grade: 2, term: 'a', math: 'rj' }] })")
    go(m, '/shizi')
    m.wait_for_selector('.lc-front')
    check('档案是二上：直接学二上', '统编二上' in m.inner_text('.lc-where'), m.inner_text('.lc-where'))
    m.tap('.lc-where')
    m.select_option('#learn-panel select', 'rj1b')
    m.wait_for_selector('.lc-front', state='attached')
    check('换一册：弹层先不收，接着选课', m.is_visible('#learn-panel') and '统编一下' in m.text_content('.lc-where'))
    m.tap('#learn-panel [data-group="2"]')
    m.tap('.lc-acts [data-act="flip"]')
    check('一下的卡片翻得开', m.is_visible('.lc-line') and not m.is_visible('#learn-panel'))
    m.screenshot(path='/tmp/shizi-m-rj1b.png')
    go(m, '/shizi')
    m.wait_for_selector('.lc-front')
    check('再打开接着自己选的那册、那课', '统编一下' in m.inner_text('.lc-where') and m.locator('#learn-panel [data-group="2"][aria-pressed="true"]').count() == 1, m.inner_text('.lc-where'))
    m.evaluate("SumSum.store.set('sumsum:shizi:card:v1:rj2a:3', '2026-12-01')")
    m.tap('.lc-where')
    m.select_option('#learn-panel select', 'rj2a')
    m.wait_for_selector('#learn-panel [data-group="4"][aria-pressed="true"]')
    check('换回学过的册：从学过的下一课接着', '统编二上' in m.text_content('.lc-where'))
    m.evaluate("SumSum.store.set('sumsum:profile:v1', { v: 1, cur: 0, kids: [{ grade: 2, term: 'b', math: 'rj' }] })")
    go(m, '/shizi')
    m.wait_for_selector('.lc-front')
    check('孩子升到二下：跟着换', '统编二下' in m.inner_text('.lc-where'), m.inner_text('.lc-where'))

    # 错字跨册：霜（一下）和日（一上）一起学
    m.evaluate("""() => { const e = { add: '2026-12-01', n: 1, k: 0, due: '2026-12-02', first: '2026-12-01' }
      SumSum.store.set('sumsum:shizi:wrong:v3', { 日: e, 霜: e }) }""")
    go(m, '/shizi')
    m.wait_for_selector('.lc-front')
    got = []
    for _ in range(2):
        got.append(m.inner_text('.lc-front'))
        m.tap('.lc-acts [data-act="flip"]')
        assert m.is_visible('.lc-line')
        m.tap('[data-act="yes"]')
    check('没认出的字跨册也能学', sorted(got) == sorted(['日', '霜']), got)

    # 某恩识字：复习里选了它就学它；一行 15 个字一课
    m.evaluate("SumSum.store.set('sumsum:shizi:wrong:v3', {})")
    keep = m.evaluate("localStorage.getItem('sumsum:shizi:v1')")
    m.evaluate("SumSum.store.set('sumsum:shizi:v1', Object.assign(SumSum.store.get('sumsum:shizi:v1') || {}, { book: 'hongen', lesson: 7 }))")
    go(m, '/shizi')
    m.wait_for_selector('.lc-front')
    check('复习选了某恩识字：卡片也从某恩第 1 课开始', '某恩识字 · 第 1 课' in m.inner_text('.lc-where') and m.inner_text('.lc-front') == '一', m.inner_text('.lc-where'))
    check('某恩识字 108 课', m.locator('#learn-panel [data-group]:not([data-group=wrong])').count() == 108)
    m.screenshot(path='/tmp/shizi-m-hongen.png')
    m.tap('.lc-where')
    m.screenshot(path='/tmp/shizi-m-hongen-pick.png')
    m.tap('#learn-panel [data-group="2"]')
    while m.locator('.lc-acts [data-act="flip"]').count():
        m.tap('.lc-acts [data-act="flip"]')
        m.tap('[data-act="yes"]')
    check('某恩识字学完一课记得住', m.evaluate("!!SumSum.store.get('sumsum:shizi:card:v1:hongen:2')") and '这一课 15 个字学完了' in m.inner_text('.lc-done'))
    m.evaluate("v => SumSum.store.set('sumsum:shizi:v1', JSON.parse(v))", keep)

    # 取不到：说一声，能再试
    m.evaluate("SumSum.store.set('sumsum:shizi:wrong:v3', {})")
    m.route('**/api/shizi/cards**', lambda r: r.abort())
    go(m, '/shizi')
    m.wait_for_selector('#learn [data-act="again"]')
    check('卡片没取到：写明原因、有再试按钮', '没取到' in m.inner_text('#learn'))
    m.screenshot(path='/tmp/shizi-m-fail.png')
    m.unroute('**/api/shizi/cards**')
    m.tap('#learn [data-act="again"]')
    m.wait_for_selector('.lc-front')
    check('再试一次就好了', '统编二下' in m.inner_text('.lc-where'))


# 卷面上的字用的是不是自带楷体，而且字体真的下好了
PAPER_FONT = """async sel => {
  const all = r => [...r.querySelectorAll(sel), ...[...r.querySelectorAll('.td-host')].flatMap(h => all(h.shadowRoot))]
  const els = all(document) // 词语纸的格子是空的，只看字体名
  const fam = [...new Set(els.map(e => getComputedStyle(e).fontFamily.split(',')[0].replace(/"/g, '')))]
  await document.fonts.ready
  const text = els.map(e => e.textContent.replace(/[^\u3400-\u9fff]/g, '')).join('')
  return { n: els.length, text: text.length, fam, ok: document.fonts.check('30px "Paper Kai"', text),
    loaded: [...document.fonts].filter(f => f.family.includes('Paper Kai') && f.status === 'loaded').length }
}"""


def paper(br, ctx, pg, errs, email):
    # ---------- 手机上的卷面：识字今日卷、写字的词语和古诗、今天页 ----------
    for phone in (True, False):
        c = br.new_context(viewport={'width': 390, 'height': 760} if phone else {'width': 1360, 'height': 800}, has_touch=phone, is_mobile=phone, storage_state=ctx.storage_state())
        s = c.new_page()
        s.set_default_timeout(15000)
        s.on('pageerror', lambda e: errs.append('卷面 ' + str(e)))
        s.add_init_script("sessionStorage.setItem('sumsum-profile-later', '1'); window.print = () => { window.__printed = document.fonts.status }")
        for name, path, sel in [('识字卷', '/shizi?tab=review', '#preview .shizi-cell'), ('词语纸', '/xiezi', '.ci-box'), ('古诗纸', '/xiezi', '.sh-t, .sh-line'), ('今天页', '/', '.shizi-cell')]:
            if path == '/':
                s.evaluate("SumSum.store.set('sumsum:today:list:v1', { order: ['shizi'], on: ['shizi'], ans: {} })") # 默认清单里没有识字
            s.goto(BASE + path)
            if path == '/xiezi':
                s.wait_for_selector('html[data-sumsum-ready="1"]')
                # 词语、古诗只有二年级有
                s.evaluate("""() => {
                  const i = SumSum.shizi.lessonsOf('rj2a').find(l => l.t === '课文 18').i
                  SumSum.store.set('sumsum:profile:v1', { v: 1, cur: 0, kids: [{ grade: 2, term: 'a', math: 'rj' }] })
                  SumSum.store.set('sumsum:shizi:v1', { book: 'rj2a', lesson: i, xieBook: 'rj2a', xieLesson: i })
                }""")
                # 换年级后页面会自己刷新，等它刷完再跳，不然两次跳转撞在一起
                s.wait_for_timeout(1200)
                s.wait_for_load_state()
                s.goto(BASE + path)
                s.wait_for_selector('html[data-sumsum-ready="1"]')
                s.wait_for_timeout(400)
                close_dialogs(s)
                s.evaluate("k => document.querySelector('#xie-tabs [data-xk=\"' + k + '\"]').click()", 'ci' if name == '词语纸' else 'shi')
            if path == '/':
                s.wait_for_function("() => document.getElementById('td-total').textContent !== '正在出题' && !!document.querySelector('#td-list li')", timeout=30000)
                close_dialogs(s)
            s.wait_for_selector(sel, state='attached')
            s.wait_for_timeout(600)
            r = s.evaluate(PAPER_FONT, sel)
            if phone:
                check('手机%s用自带楷体' % name, r['n'] and r['fam'] == ['Paper Kai'] and r['ok'] and (r['loaded'] or not r['text']), r)
                s.screenshot(path='/tmp/paper-%s.png' % name)
            else:
                check('电脑%s照旧用系统楷体，不下载' % name, r['n'] and r['fam'] == ['Kaiti SC'] and not r['loaded'], r)
            if name == '识字卷':
                close_dialogs(s)
                s.click('#btn-print')
                s.wait_for_function('window.__printed', timeout=9000)
                check(('手机' if phone else '电脑') + '点打印时字体已经下好', s.evaluate('window.__printed') == 'loaded')
        c.close()


def sweep(br, ctx, pg, errs, email):
    # ---------- 四册 1633 张、某恩识字 1620 张卡逐张量；每册一个进程 ----------
    book = sys.argv[1][len('sweep-'):]
    # phone=True：按触屏手机打开，要直接用网站自带的 Card Kai（不管系统有没有楷体）
    sizes = [(360, 600), (375, 667), (390, 760), (768, 1024), (1000, 640), (1360, 760), (1965, 1000)]
    for w, h, phone in [(w, h, False) for w, h in sizes] + [(w, h, True) for w, h in sizes[:4]]:
        c = br.new_context(viewport={'width': w, 'height': h}, has_touch=phone, is_mobile=phone, storage_state=ctx.storage_state())
        s = c.new_page()
        go(s, '/shizi?tab=learn')
        s.evaluate("b => { const x = document.querySelector('#learn-panel select'); x.value = b; x.dispatchEvent(new Event('change', { bubbles: true })) }", book)
        s.wait_for_selector('.lc-front', state='attached')
        if phone:
            s.wait_for_function("[...document.fonts].some(f => f.family.includes('Card Kai') && f.status === 'loaded')")
            check('%d×%d：手机用上了自带楷体' % (w, h), s.evaluate("getComputedStyle(document.querySelector('.lc-front')).fontFamily").startswith('"Card Kai"'))
        else:
            check('%d×%d：有系统楷体就不下载' % (w, h), s.evaluate("[...document.fonts].every(f => !f.family.includes('Card Kai') || f.status === 'unloaded')"))
        r = s.evaluate(SWEEP)
        check('%d×%d%s：%d 张卡都不用滚' % (w, h, '（手机字体）' if phone else '', r['n']), r['n'] == BOOKS[book] and not r['bad'] and not r['scroll'], r)
        s.evaluate(TWO)
        s.screenshot(path='/tmp/shizi-%s-%d%s-back.png' % (book, w, '-phone' if phone else ''))
        c.close()


PARTS = {'desktop': desktop, 'mobile': mobile, 'paper': paper, **{'sweep-' + b: sweep for b in BOOKS}}
if len(sys.argv) < 2:
    d1("DELETE FROM limits WHERE scope LIKE 'ip%' OR scope = 'all'")
    jobs = [subprocess.Popen([sys.executable, __file__, k], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for k in PARTS]
    outs = [j.communicate()[0] for j in jobs]
    print('\n'.join(outs))
    sys.exit(1 if any(j.returncode for j in jobs) else 0)

with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome', args=['--autoplay-policy=no-user-gesture-required'])
    errs = []
    email = 'card-%s-%d@test.local' % (sys.argv[1], int(time.time()))
    ctx = br.new_context(viewport={'width': 1360, 'height': 800})
    pg = ctx.new_page()
    pg.set_default_timeout(10000)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('dialog', lambda d: d.accept())
    pg.goto(BASE + '/help')
    reg(pg, email)
    go(pg, '/help')
    seed(pg)
    PARTS[sys.argv[1]](br, ctx, pg, errs, email)
    check('没有脚本报错', not errs, errs)
    br.close()

print('%s：%d / %d 通过' % (sys.argv[1], sum(results), len(results)))
sys.exit(0 if all(results) else 1)
