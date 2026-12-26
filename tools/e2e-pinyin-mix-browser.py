# 拼音综合卷（2026-12-26）：学到哪了、圆点、学新课 / 综合题、打印过的不换、提醒、今天页同一张、免费版、纸装得下。
# 接口全拦掉，登录状态是假的。先在仓库根目录起一个静态服务器（/pinyin → pinyin.html），再
#   可以分段同时跑：PART=flow / fit3 / fit13 / fit19 / fit31 / other，不写就全跑
#   BASE=http://127.0.0.1:8997 SHOT=/tmp uv run --with playwright --with pypdf python tools/e2e-pinyin-mix-browser.py
import io, json, os, sys
from playwright.sync_api import sync_playwright
from pypdf import PdfReader

BASE = os.environ.get('BASE', 'http://127.0.0.1:8997')
SHOT = os.environ.get('SHOT', '/tmp')
PART = os.environ.get('PART', '')
bad = []


def check(name, cond, info=''):
    print(('✓ ' if cond else '✗ ') + name + ('' if cond else '  ' + str(info)[:400]), flush=True)
    if not cond: bad.append(name)


def ctx_of(br, plan='full', day='2026-12-27', state=None):
    ctx = br.new_context(viewport={'width': 1440, 'height': 1000}, service_workers='block', storage_state=state)
    ctx.route('**/api/**', lambda r: r.fulfill(status=200, content_type='application/json', body=json.dumps({'ok': True, 'email': 'a@b.c', 'plan': plan, 'items': [], 'data': []})))
    ctx.add_init_script("if(!window.name.startsWith('zhb-embed'))window.__SUMSUM_PLAN='%s';window.__SUMSUM_ME={ok:true,email:'a@b.c',plan:'%s'};window.print=()=>{window.dispatchEvent(new Event('beforeprint'));window.dispatchEvent(new Event('afterprint'))}" % (plan, plan))
    ctx.clock.install(time=day + 'T10:00:00')
    pg = ctx.new_page()
    pg.set_default_timeout(8000)
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    return ctx, pg, errs


def ready(pg):
    pg.wait_for_function("document.documentElement.getAttribute('data-sumsum-ready') === '1'", timeout=20000)


def go(pg, path):
    pg.goto(BASE + path)
    ready(pg)


TITLE = "document.querySelector('#preview .sheet-title').innerText"
NO = "document.getElementById('work-sum').innerText.match(/卷号 (\\S+)/)[1]"
FIT = "() => Array.from(document.querySelectorAll('#preview .pys-body')).map(b => b.scrollHeight - b.clientHeight).filter(x => x > 1)"

def dot(pg, n):
    if not pg.locator('#py-nav [data-learn="%d"]' % n).is_visible(): pg.click('#py-nav [data-part="0"]')
    pg.click('#py-nav [data-learn="%d"]' % n)


def flow(br):
    ctx, pg, errs = ctx_of(br)
    go(pg, '/pinyin')
    check('没记录：第 1 课，问学到哪了', '第 1 课' in pg.evaluate(TITLE) and pg.locator('#py-ask').count() == 1)
    pg.select_option('#py-upto', '13')
    check('选 13 课：换成综合题，不再问', '综合题' in pg.evaluate(TITLE) and pg.locator('#py-ask').count() == 0, pg.evaluate(TITLE))
    check('  目录 13 个绿点', pg.locator('#py-nav .tp.done').count() == 13, pg.locator('#py-nav .tp.done').count())
    check('  题目一页、给家长一页，不溢出', pg.locator('#preview .pys').count() == 2 and not pg.evaluate(FIT), pg.evaluate(FIT))
    pg.screenshot(path=SHOT + '/mix-page.png')
    pg.locator('#preview .pys >> nth=0').screenshot(path=SHOT + '/mix-13.png')
    first = pg.evaluate(NO)
    go(pg, '/pinyin')
    check('刷新还是这张', pg.evaluate(NO) == first)
    check('喇叭的录音都在', all(ctx.request.get(BASE + '/img/pinyin/audio/' + k + '.mp3').status == 200 for k in pg.evaluate("Array.from(document.querySelectorAll('[data-hear]')).map(b => b.dataset.hear)")))
    pg.click('[data-act="new"]')
    check('没打印：学新课就地换成第 14 课', '第 14 课' in pg.evaluate(TITLE), pg.evaluate(TITLE))
    go(pg, '/pinyin')
    check('  刷新还是新课', '第 14 课' in pg.evaluate(TITLE))
    pg.click('[data-act="mix"]')
    check('  能换回综合题', '综合题' in pg.evaluate(TITLE))
    dot(pg, 13)
    check('取消第 13 课：不再出它', pg.locator('#py-nav .tp.done').count() == 12 and '第 13 课' in pg.inner_text('#py-pick'), pg.inner_text('#py-pick'))
    dot(pg, 13)

    # 今天页同一张
    no = pg.inner_text('#preview .pys-body >> nth=0')
    pg.goto(BASE + '/')
    pg.wait_for_timeout(500); ctx.clock.run_for(8000)
    pg.wait_for_function("Array.from(document.querySelectorAll('.td-host')).some(h => h.shadowRoot.querySelector('.pys'))", timeout=30000)
    got = pg.evaluate("Array.from(document.querySelectorAll('.td-host')).map(h => h.shadowRoot.querySelector('.pys .pys-body')).filter(Boolean)[0].innerText")
    check('今天页是同一张卷', len(no) > 60 and no.split() == got.split(), [no, got])

    # 打印过的不换
    go(pg, '/pinyin')
    pg.evaluate("window.dispatchEvent(new Event('beforeprint'))")
    printed = pg.evaluate(NO)
    dot(pg, 13)
    check('打印过：点圆点不换卷', pg.evaluate(NO) == printed, [printed, pg.evaluate(NO)])
    dot(pg, 13)
    pg.click('[data-act="new"]'); pg.wait_for_url('**ke=14**'); ready(pg)
    check('打印过：学新课另开一张', '第 14 课' in pg.evaluate(TITLE) and pg.evaluate(NO) != printed, [pg.evaluate(TITLE), pg.evaluate(NO), printed, pg.url])
    go(pg, '/pinyin')
    check('  综合卷还是原来那张', pg.evaluate(NO) == printed)
    pg.evaluate("SumSum.rateDrawer.open()"); pg.wait_for_selector('[data-rate-all]')
    pg.click('[data-rate-item] >> nth=1'); pg.click('[data-rate-submit]'); pg.wait_for_timeout(400)
    check('综合卷能打分', '已打分' in pg.inner_text('#py-rate'), pg.inner_text('#py-rate'))
    check('没有脚本报错', not errs, errs)

    # 第二天
    ctx2, pg, errs2 = ctx_of(br, day='2026-12-28', state=ctx.storage_state())
    go(pg, '/pinyin')
    t = pg.inner_text('#preview .pys-body >> nth=0')
    check('第二天：综合题，昨天错的换题再考', '综合题' in pg.evaluate(TITLE) and ('前几天错的' in t or pg.evaluate("SumSum.pinyinStorage.read(SumSum.store.asStorage()).sheets[0].groups.some(g => g.items.some(i => i.again))")), t[:200])
    check('  给家长那页有「错了怎么办」', '错了怎么办' in pg.inner_text('#preview .pys-ans'))

    go(pg, '/pinyin')
    pg.emulate_media(media='print')
    check('打印正好两页', len(PdfReader(io.BytesIO(pg.pdf(prefer_css_page_size=True))).pages) == 2)
    check('没有脚本报错', not errs2, errs2)


def fit(br, n):
    ctx, pg, errs = ctx_of(br)
    go(pg, '/pinyin')
    # 纸装不装得下：13、19、31 课，错得多的孩子连做 40 天
    out = pg.evaluate("""async n => {
      const C = SumSum.pinyinCourse, P = SumSum.pinyin, box = document.getElementById('preview'), bad = []
      await document.fonts.load('30pt "Pinyin Kids"', 'ɑ'); await document.fonts.ready
      for (const rate of [0, 25, 60]) {
        const know = { on: Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, ''])) }, sheets = [], marks = {}
        for (let d = 0; d < 40; d++) {
          const s = C.daily(P.addDays('2027-01-01', d), sheets, marks, { know, id: '0101-A' + d })
          if (!s) continue
          sheets.push(s)
          marks[s.id] = Object.fromEntries(s.groups.flatMap(g => g.items).map(it => [it.id, { result: (it.id * 37 + d * 53 + d * d * 7) % 100 < rate ? 'miss' : 'ok' }]))
          box.innerHTML = SumSum.pinyinPaper.sheets(s).join('')
          box.querySelectorAll('.pys-body').forEach((b, j) => { const x = b.scrollHeight - b.clientHeight; if (x > 1) bad.push([n, rate, d, j ? '家长' : '题目', x]) })
          box.querySelectorAll('.pys-body li').forEach(li => { if (li.scrollWidth - li.clientWidth > 1) bad.push([n, rate, d, '格子', li.className, li.innerText, li.scrollWidth - li.clientWidth]) })
          if (rate === 60 && d === 20) box.querySelectorAll('.pys').forEach((x, j) => window['keep' + n + '_' + j] = x.outerHTML)
        }
      }
      return bad }""", n)
    check('%d 课的综合卷都装得下' % n, not out, [len(out)] + out[:12])
    for j in (0, 1):
        pg.evaluate("([n, j]) => { document.getElementById('preview').innerHTML = window['keep' + n + '_' + j] }", [n, j])
        pg.locator('#preview .pys').screenshot(path=SHOT + '/mix-%d-%d.png' % (n, j))


def other(br):
    # 免费版
    _, pg, errs3 = ctx_of(br, 'free')
    go(pg, '/pinyin')
    check('免费版：照旧第 1 课，没有圆点按钮和新入口', '第 1 课' in pg.evaluate(TITLE) and pg.locator('[data-learn], #py-ask, #py-pick').count() == 0)
    # 二年级
    c4, pg, _ = ctx_of(br)
    c4.add_init_script("localStorage.getItem('sumsum:profile:v1') || localStorage.setItem('sumsum:profile:v1', JSON.stringify({v:1,cur:0,kids:[{grade:2,term:'a',math:'rj'}]}))")
    go(pg, '/pinyin')
    check('二年级：直接综合题', '综合题' in pg.evaluate(TITLE) and pg.locator('#py-nav .tp.done').count() == 13)
    check('没有脚本报错', not errs3, errs3)


with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome')
    if PART in ('', 'flow'): flow(br)
    for n in (3, 13, 19, 31):
        if PART in ('', 'fit%d' % n): fit(br, n)
    if PART in ('', 'other'): other(br)
    br.close()
print('没过：' + '、'.join(bad) if bad else '全部通过')
sys.exit(1 if bad else 0)
