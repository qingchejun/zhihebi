# 写字页「词语」（看拼音写词语，2026-11-30）浏览器验收。
#   本地预览（:8999）在跑、会员账号 preview@local.test / preview123 存在时运行：
#   /opt/homebrew/opt/python@3.10/bin/python3.10 tools/e2e-ciyu-browser.py
# 登录时挡掉同步（/api/data），测试数据不进账号的云端记录。
# 验：二年级上册的孩子 → 写字页点「词语」出这一课的词；课和写字共用；混着出 24 个、换一批会变；附答案页；一年级给说明。
import sys, datetime
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:8999'
EMAIL, PASSWORD = 'preview@local.test', 'preview123'
ok_n = 0
bad = []


def check(name, cond, info=''):
    global ok_n
    if cond:
        ok_n += 1
        print('✓ ' + name)
    else:
        bad.append(name)
        print('✗ ' + name + ('  ' + str(info) if info != '' else ''))


def words(pg):
    return pg.eval_on_selector_all('.sheet-ci:not(.sheet-ans) .ci-py', 'xs => xs.map(x => x.textContent)')


with sync_playwright() as p:
    br = p.chromium.launch()
    errs = []
    c = br.new_context(viewport={'width': 1440, 'height': 900})
    c.clock.install(time=datetime.datetime(2027, 10, 20, 10))
    c.route('**/api/data**', lambda r: r.abort())
    pg = c.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/')
    if not pg.is_visible('form[data-view="login"]'):
        pg.click('.sh-act a')
    pg.fill('form[data-view="login"] input[name="email"]', EMAIL)
    pg.fill('form[data-view="login"] input[name="password"]', PASSWORD)
    pg.click('form[data-view="login"] [data-act="submit"]')
    pg.wait_for_timeout(3000)
    pg.goto(BASE + '/xiezi')
    pg.wait_for_timeout(800)
    pg.evaluate("""() => {
      localStorage.removeItem('zhb-kid')
      SumSum.store.set('sumsum:profile:v1', { v: 1, cur: 0, kids: [{ grade: 2, term: 'a', math: 'bsd', enroll: 2026, at: '2a' }] })
      const i = SumSum.shizi.lessonsOf('rj2a').find(l => l.t === '课文 10').i
      SumSum.store.set('sumsum:shizi:v1', { book: 'rj2a', lesson: i, xieBook: 'rj2a', xieLesson: i })
    }""")
    pg.goto(BASE + '/xiezi')
    pg.wait_for_timeout(1200)
    check('写字页有「写字」「词语」页签，默认写字', pg.is_visible('#xie-tabs [data-xk="ci"]') and 'active' in (pg.get_attribute('#xie-tabs [data-xk="zi"]', 'class') or ''))
    check('写字纸照常是课文 10', pg.inner_text('#xie-now') .startswith('课文 10') and pg.locator('.sheet-xie').count() > 0, pg.inner_text('#xie-now'))

    pg.click('#xie-tabs [data-xk="ci"]')
    pg.wait_for_timeout(800)
    w = words(pg)
    check('点「词语」：出课文 10 的 14 个词', pg.locator('.sheet-ci').count() == 1 and len(w) == 14, w)
    check('拼音对（第一个 dì fang）', w and w[0] == 'dì fang', w[:2])
    check('格子空着、字数对（「五光十色」4 格）', pg.evaluate("[...document.querySelectorAll('.ci-word')].some(e => e.querySelector('.ci-py').textContent === 'wǔ guāng shí sè' && e.querySelectorAll('.ci-box').length === 4 && !e.textContent.includes('五'))"))
    check('课本行写「词语表」', '二年级上册词语表' in pg.inner_text('#xie-book-name'), pg.inner_text('#xie-book-name'))
    check('格子、描红那一行收起', not pg.is_visible('#xie-look'))
    check('打印按钮叫「打印词语纸」', pg.inner_text('#btn-print') .strip().endswith('打印词语纸'), pg.inner_text('#btn-print'))
    pg.screenshot(path='/tmp/ci-one.png', full_page=True)

    pg.click('#btn-xie-next')
    pg.wait_for_timeout(600)
    check('下一课 → 课文 11（坐井观天）', pg.inner_text('#xie-now').startswith('课文 11') and words(pg)[0] == 'zuò jǐng guān tiān', words(pg)[:1])
    pg.click('#xie-tabs [data-xk="zi"]')
    pg.wait_for_timeout(600)
    check('回到写字：课跟着走到课文 11', pg.inner_text('#xie-now').startswith('课文 11'), pg.inner_text('#xie-now'))
    pg.click('#xie-tabs [data-xk="ci"]')
    pg.wait_for_timeout(600)

    pg.click('#f-cirange + .seg-ctl [data-v="mix"]')
    pg.wait_for_timeout(600)
    a = words(pg)
    check('学过的混着出：24 个词', len(a) == 24, len(a))
    check('「换一批词」出现', pg.is_visible('#btn-ci-swap'))
    pg.click('#btn-ci-swap')
    pg.wait_for_timeout(600)
    b = words(pg)
    check('换一批：词变了、还是 24 个', len(b) == 24 and a != b)
    pg.check('#f-cians')
    pg.wait_for_timeout(600)
    ans = pg.locator('.sheet-ci.sheet-ans')
    check('附答案页：多一页、格子里有字', ans.count() == 1 and len(ans.first.inner_text()) > 40)
    pg.screenshot(path='/tmp/ci-mix.png', full_page=True)

    pg.reload()
    pg.wait_for_timeout(1200)
    check('刷新后还在词语页签、记着混着出和答案页', 'active' in (pg.get_attribute('#xie-tabs [data-xk="ci"]', 'class') or '') and pg.locator('.sheet-ci.sheet-ans').count() == 1)

    # 一年级：没有词语表
    pg.evaluate("""() => SumSum.store.set('sumsum:profile:v1', { v: 1, cur: 0, kids: [{ grade: 1, term: 'b', math: 'bsd', enroll: 2027, at: '1b' }] })""")
    pg.goto(BASE + '/xiezi')
    pg.wait_for_timeout(1200)
    check('一年级点词语：说明从二年级开始有', '从二年级开始有' in pg.inner_text('#preview'), pg.inner_text('#preview')[:60])
    check('全程没有脚本报错', not errs, errs[:3])
    c.close()
    br.close()

print('\n%d / %d 通过' % (ok_n, ok_n + len(bad)))
sys.exit(1 if bad else 0)
