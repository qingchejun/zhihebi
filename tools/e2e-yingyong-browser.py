# 二年级应用题（2026-12-26，js/yingyong.js + /fuxi 的「二年级应用题」）浏览器验收：
#   按档案选课本；一页 5 道不超 A4、答案页有算式和答句；换单元、只练一种、两套一起；
#   打分按题型进错题本 → 错题练习卷只出那种 → 下一张先出错过的；切回复习卷、语文不受影响。
# 用法同 tools/e2e-cuoti-browser.py（本地预览 :8999；YY_SHOTS=目录 时存截图）
import json, os, subprocess, time
exec(open(os.path.join(os.path.dirname(__file__), 'e2e-cuoti-browser.py')).read().split("SEED = ")[0])
OUT = os.environ.get('YY_SHOTS')

with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome')
    errs = []
    pg = br.new_context(viewport={'width': 1440, 'height': 900}, timezone_id='Asia/Shanghai').new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    register(pg, 'yy%d@local.test' % STAMP)
    pg.wait_for_timeout(1200)

    def kid(grade, term, math):
        pg.evaluate("""([g, t, m]) => { SumSum.store.set('sumsum:profile:v1', { v: 1, cur: 0, kids: [{ grade: g, term: t, math: m, enroll: 2025 }] }); SumSum.store.set('sumsum:fuxi:v1', {}) }""", [grade, term, math])

    def shot(name, sel=None):
        if OUT:
            pg.add_style_tag(content='.work-head{position:static!important}') if sel else None
            (pg.locator(sel).first if sel else pg).screenshot(path=os.path.join(OUT, name + '.png'))

    def fits():
        return pg.evaluate("() => [...document.querySelectorAll('#preview .fx-sheet')].every(s => s.offsetHeight <= 1124)")

    def items():
        return pg.evaluate("() => SumSum.sheets.current().info.items.map(i => ({ unit: i.unit, stem: i.stem }))")

    goto(pg, '/kousuan', '#preview')
    kid(2, 'a', 'bsd')
    goto(pg, '/fuxi?kind=word', '#preview .fx-yy')
    txt = pg.inner_text('#preview')
    check('按档案出北师大二上', '二年级数学上册 · 应用题' in txt and '北师大版二年级上册' in txt, txt[:120])
    check('不写满分', '满分' not in txt)
    check('题目页一页 5 道，带答句和提示的答案页', pg.locator('#preview .fx-yy').count() == 5 and pg.locator('#preview .sheet-ans .fx-ans-yy').count() == 5 and '答：' in txt)
    check('一张题一张答案', pg.locator('#preview .fx-sheet').count() == 2, pg.locator('#preview .fx-sheet').count())
    check('不超过 A4', fits())
    check('二维码在第一页', pg.locator('#preview .fx-sheet >> nth=0').locator('.sheet-qr').count() == 1)
    shot('页面-二上'); shot('题目-北师大二上-基础', '#preview .fx-sheet >> nth=0'); shot('答案-北师大二上-基础', '#preview .fx-sheet >> nth=1')
    before = items()
    pg.click('#btn-regen'); pg.wait_for_timeout(300)
    check('换一张换了题', items() != before)
    pg.select_option('#fx-upto', '1'); pg.wait_for_timeout(300)
    check('第一单元只出加减', all(i['unit'] in ('yy-sum', 'yy-cmp') for i in items()), items())

    # 二下 · 除法的应用
    pg.select_option('#fx-book', 'bsd2b'); pg.select_option('#fx-upto', '3'); pg.wait_for_timeout(300)
    it = items()
    check('除法的应用：有余数、租船至少 3 道', sum(i['unit'] in ('yy-rem', 'yy-round') for i in it) >= 3, it)
    shot('题目-北师大二下-有余数', '#preview .fx-sheet >> nth=0')
    pg.select_option('#fx-type', 'yy-round'); pg.wait_for_timeout(300)
    check('只练一种', all(i['unit'] == 'yy-round' for i in items()))
    pg.click('[data-fx-level="both"]'); pg.wait_for_timeout(300)
    check('两套一起：2 张题 2 张答案', pg.locator('#preview .fx-sheet').count() == 4 and fits(), pg.locator('#preview .fx-sheet').count())
    pg.click('[data-fx-level="up"]'); pg.select_option('#fx-type', ''); pg.wait_for_timeout(300)
    shot('题目-北师大二下-提高', '#preview .fx-sheet >> nth=0'); shot('答案-北师大二下-提高', '#preview .fx-sheet >> nth=1')
    over = []
    for b, n in (('bsd2a', 12), ('bsd2b', 11), ('rj2a', 8), ('rj2b', 7)):
        pg.select_option('#fx-book', b); pg.select_option('#fx-upto', str(n))
        for lv in ('base', 'up'):
            pg.click('[data-fx-level="%s"]' % lv)
            over += pg.evaluate("""(b) => { const out = []; for (let k = 0; k < 40; k++) { document.getElementById('btn-regen').click()
              const s = [...document.querySelectorAll('#preview .fx-sheet')]
              if (s.length !== 2 || s.some(x => x.offsetHeight > 1124)) out.push([b, k, s.length]) } return out }""", b)
    check('四本课本基础、提高各换 40 张，都是一页题一页答案', not over, over)

    # 打分 → 错题本 → 错题练习卷 → 下一张先出
    pg.click('[data-fx-level="base"]'); pg.select_option('#fx-book', 'bsd2b'); pg.select_option('#fx-upto', '3'); pg.wait_for_timeout(300)
    pg.evaluate("() => SumSum.sheets.ensureSaved(true)")
    sid = pg.evaluate("() => SumSum.sheets.current().id")
    rec = pg.evaluate("(id) => SumSum.store.get(SumSum.sheetsCore.keyOf(id))", sid)
    bad = [i for i in rec['items'] if i['unit'] == 'yy-round' or i['unit'] == 'yy-rem'][0]
    goto(pg, '/mark?id=' + sid, '[data-rate-submit]')
    pg.click('[data-rate-item="%s"]' % bad['key'])
    pg.click('[data-rate-submit]')
    pg.wait_for_selector('.rate-done', timeout=5000)
    goto(pg, '/cuoti', '#cuoti-body')
    fx = pg.inner_text('#fuxi')
    check('错题本按题型列出，带原题', '应用题：' in fx and bad['stem'][:12] in fx, fx[:300])
    shot('错题本', '#fuxi')
    href = pg.get_attribute('#fuxi a.btn-primary', 'href')
    goto(pg, href, '#preview .fx-yy')
    check('错题练习卷只出错过的那种', all(i['unit'] == bad['unit'] for i in items()) and '错题练习' in pg.inner_text('#preview'), items())
    goto(pg, '/fuxi?cuoti=1&tags=fill,' + bad['unit'], '#preview .fx-yy')
    check('复习卷题型和应用题一起错：两张都出', '填一填' in pg.inner_text('#preview') and pg.locator('#preview .fx-yy').count() == 5)
    goto(pg, '/fuxi?kind=word', '#preview .fx-yy')
    # 打分当天不算到期：直接把记录挪到两天前再看
    pg.evaluate("""(id) => { const SC = SumSum.sheetsCore, k = SC.keyOf(id), r = SumSum.store.get(k); const at = Date.now() - 2 * 864e5; const d = new Date(at)
      r.date = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); Object.values(r.rating).forEach(x => { x.at = at }); SumSum.store.set(k, r) }""", sid)
    hit = 0
    for k in range(6):
        pg.click('#btn-regen'); hit += any(i['unit'] == bad['unit'] for i in items())
    check('错过的题型每张都有', hit == 6 and '错过的题型先出' in pg.inner_text('#notice'), (hit, pg.inner_text('#notice')))

    # 别的卷不受影响
    pg.click('[data-fx-kind="final"]'); pg.wait_for_timeout(300)
    t = pg.inner_text('#preview')
    check('切回期末卷：满分 100、没有「练什么」', '满分 100 分' in t and not pg.is_visible('#fx-type-row'), t[:80])
    pg.click('[data-fx-kind="word"]'); pg.wait_for_timeout(200); pg.click('[data-fx-subj="yw"]'); pg.wait_for_timeout(300)
    check('切到语文：出语文复习卷', '语文' in pg.inner_text('#fx-tag') and pg.locator('#preview .fx-yy').count() == 0)
    pg.click('[data-fx-kind="word"]'); pg.wait_for_timeout(200)
    check('语文下点应用题：回到数学', pg.locator('#preview .fx-yy').count() == 5 and pg.get_attribute('[data-fx-subj="math"]', 'aria-pressed') == 'true')
    kid(2, 'b', 'rj')
    goto(pg, '/fuxi?kind=word', '#preview .fx-yy')
    check('档案换成人教二下就用人教二下', '人教版二年级下册' in pg.inner_text('#preview'))
    # 口算：有余数的除法列竖式
    kid(2, 'b', 'bsd')
    pg.evaluate("() => { const s = SumSum.store.get('sumsum:settings:v1') || {}; s.vertical = true; s.answerPage = true; SumSum.store.set('sumsum:settings:v1', s); SumSum.store.set('sumsum:kousuan:mode:v1', { kind: 'book', book: 'bsd2b', unit: 2 }) }")
    goto(pg, '/kousuan', '#preview .vd')
    vd = pg.evaluate("""() => [...document.querySelectorAll('#preview .sheet-ans .vd')].map(v => {
      const n = s => [...v.querySelectorAll(s)].map(x => x.textContent).join('')
      const w = Number(v.style.getPropertyValue('--w')), g = [...v.querySelectorAll('.vd-w')].map(x => x.textContent)
      return { a: +n('.vd-top'), d: +[...v.children].filter(x => x.className === 'vt-c')[2].textContent, q: +g.slice(0, w).join(''), p: +g.slice(w, 2 * w).join(''), r: +g.slice(2 * w).join('') }
    })""")
    check('除法竖式：商、积、余数都对', len(vd) >= 5 and all(v['q'] * v['d'] == v['p'] and v['p'] + v['r'] == v['a'] and 0 < v['r'] < v['d'] for v in vd), vd[:4])
    check('题目页的商、积、余数是空的', pg.evaluate("() => [...document.querySelectorAll('#preview .sheet:not(.sheet-ans) .vd-w')].every(x => !x.textContent)"))
    check('口算页不超 A4', pg.evaluate("() => [...document.querySelectorAll('#preview .sheet')].every(s => s.offsetHeight <= 1124)"), pg.evaluate("() => [...document.querySelectorAll('#preview .sheet')].map(s => s.offsetHeight)"))
    check('竖式字够大（孩子要写进去）', pg.evaluate("() => [...document.querySelectorAll('#preview .q-v .q-expr')].every(x => parseFloat(getComputedStyle(x).fontSize) >= 24)"))
    check('20 题还是一页（加答案两页）', pg.locator('#preview .sheet').count() == 2, pg.locator('#preview .sheet').count())
    check('口算页有应用题入口', pg.locator('#preset-row a[href="/fuxi?kind=word"]').count() == 1)
    shot('除法竖式-题目', '#preview .sheet >> nth=0'); shot('除法竖式-答案', '#preview .sheet-ans')
    goto(pg, '/fuxi?kind=word', '#preview .fx-yy')
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(400)
    check('手机不横向溢出', pg.evaluate("() => document.documentElement.scrollWidth - innerWidth") <= 0)
    shot('手机')
    check('没有脚本报错', not errs, errs)
    br.close()

print('%d/%d' % (sum(results), len(results)))
raise SystemExit(0 if all(results) else 1)
