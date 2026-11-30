# 语文复习卷（2026-11-29）浏览器验收：语文页签出统编一上期中卷（考到第四单元）、基础 / 提高 / 两套一起、满分 100、
# 每页不超过 A4、一个二维码；拼音四线格、田字格、注音短文、连一连都画出来；扫码打分后按题型进错题本「语文」页签，
# 错题练习卷只出那几种语文题型；语文期末卷按钮灰着；数学卷不受影响。
# 用法同 tools/e2e-cuoti-browser.py
import json, os, subprocess, time
exec(open(os.path.join(os.path.dirname(__file__), 'e2e-cuoti-browser.py')).read().split("SEED = ")[0])

A4 = "() => [...document.querySelectorAll('#preview .fx-sheet')].every(s => s.offsetHeight <= 1124)"

with sync_playwright() as p:
    br = p.chromium.launch()
    errs = []
    ctx = br.new_context(viewport={'width': 1440, 'height': 900}, timezone_id='Asia/Shanghai')
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    email = 'fuxiyw%d@local.test' % STAMP
    register(pg, email)
    pg.wait_for_timeout(2000)
    goto(pg, '/fuxi', '#preview .fx-sheet')
    pg.click('[data-fx-subj="yw"]')
    pg.wait_for_timeout(600)
    txt = pg.inner_text('#preview')
    check('语文期中卷（一）基础、统编版、考到第四单元', '一年级语文上册 · 期中复习卷（一）基础' in txt and '统编版一年级上册' in txt and '第四单元' in txt, txt[:150])
    check('满分 100 分', '满分 100 分' in txt)
    check('大题齐全', all(k in txt for k in ['按顺序写声母', '拼一拼，写音节', '给音节标上声调', '选出正确的读音', '看拼音，写字词', '数一数，填一填',
                                         '加一笔，变新字', '比一比，再组词', '读一读，连一连', '填量词', '背一背，填一填', '读短文，做一做']))
    check('四线格、田字格、注音短文、连一连都画出来', pg.locator('#preview .fx-sxg').count() >= 24 and pg.locator('#preview .fx-tzg').count() == 16 and
          pg.locator('#preview .fx-passage .fx-zy').count() > 30 and pg.locator('#preview .fx-lian-row span').count() == 12)
    check('每页不超过 A4', pg.evaluate(A4))
    check('二维码只有一个', pg.locator('#preview .sheet-qr').count() == 1)
    check('附答案页', '答案' in pg.inner_text('#preview .fx-sheet >> nth=-1'))
    # 2026-11-30 起语文有一上、二上两本可选；范围（期中第四单元、期末全册）照旧不能改
    check('语文课本能选一上、二上，范围不能改', pg.locator('#fx-book option').count() == 2 and not pg.locator('#fx-book').is_disabled() and pg.locator('#fx-upto').is_disabled() and pg.inner_text('#fx-book-label') == '语文课本')
    pg.click('[data-fx-kind="mid"]')
    pg.wait_for_timeout(400)
    check('语文下点「期中」：还是考到第四单元、100 分', '考到第四单元' in pg.inner_text('#preview') and '满分 100 分' in pg.inner_text('#preview') and not errs, errs)
    pg.click('[data-fx-level="up"]')
    pg.wait_for_timeout(500)
    tu = pg.inner_text('#preview')
    check('卷二提高：韵母、音节分类、成语、说一说', '期中复习卷（二）提高' in tu and '按顺序写韵母' in tu and '音节分分类' in tu and '填数字，读成语' in tu and '说一说' in tu and '满分 100 分' in tu)
    check('卷二每页不超过 A4', pg.evaluate(A4))
    pg.click('[data-fx-level="both"]')
    pg.wait_for_timeout(600)
    tb = pg.inner_text('#preview')
    titles = pg.evaluate("() => [...document.querySelectorAll('#preview .fx-passage-t')].map(x => x.textContent)")
    check('两套一起：两张卷、一个二维码、两篇短文不一样', '（一）基础' in tb and '（二）提高' in tb and pg.locator('#preview .sheet-qr').count() == 1 and len(titles) == 2 and titles[0] != titles[1], titles)
    check('两套一起每页不超过 A4', pg.evaluate(A4))
    # 语文期末（全册）
    pg.click('[data-fx-kind="final"]')
    pg.wait_for_timeout(600)
    tf = pg.inner_text('#preview')
    check('语文期末：两套、考全册、反义词、俗语、句子练习', '期末复习卷（一）基础' in tf and '期末复习卷（二）提高' in tf and '第八单元' in tf and '写出意思相反的字' in tf and '句子练习' in tf and pg.locator('#preview .fx-lian-v').count() == 1, tf[:200])
    check('语文期末每页不超过 A4、一个二维码', pg.evaluate(A4) and pg.locator('#preview .sheet-qr').count() == 1)
    pg.click('[data-fx-kind="mid"]')
    pg.wait_for_timeout(400)
    pg.reload()
    pg.wait_for_selector('#preview .fx-sheet', timeout=15000)
    check('语文、两套一起记住了', pg.get_attribute('[data-fx-subj="yw"]', 'aria-pressed') == 'true' and pg.get_attribute('[data-fx-level="both"]', 'aria-pressed') == 'true')
    pg.click('[data-fx-level="base"]')
    pg.wait_for_timeout(400)
    first = pg.inner_text('#preview .fx-sheet >> nth=0')
    pg.click('#btn-regen')
    pg.wait_for_timeout(400)
    check('换一张：题目变了', pg.inner_text('#preview .fx-sheet >> nth=0') != first)
    # 打分 → 错题本语文页签
    pg.evaluate("() => SumSum.sheets.ensureSaved(true)")
    sid = pg.evaluate("() => SumSum.sheets.current().id")
    rec = pg.evaluate("(id) => SumSum.store.get(SumSum.sheetsCore.keyOf(id))", sid)
    check('纸记录：复习卷、语文、按题型', rec['module'] == 'fuxi' and rec['ref']['subj'] == 'yw' and any(u['key'] == 'yw-pick' for u in rec['units']) and not any(it.get('ks') for it in rec['items']))
    pick_key = [it['key'] for it in rec['items'] if it['unit'] == 'yw-pick'][0]
    bei_key = [it['key'] for it in rec['items'] if it['unit'] == 'yw-bei'][0]
    goto(pg, '/mark?id=' + sid, '[data-rate-submit]')
    pg.click('[data-rate-item="%s"]' % pick_key)
    pg.click('[data-rate-item="%s"]' % bei_key)
    pg.click('[data-rate-submit]')
    pg.wait_for_selector('.rate-done', timeout=5000)
    eff = pg.inner_text('body')
    check('打分后说明：选读音、背诵填空记进错题本', '选读音' in eff and '背诵填空' in eff, eff[:300])
    goto(pg, '/cuoti#fuxiyw', '#cuoti-body')
    fx = pg.inner_text('#fuxiyw')
    check('错题本语文页签有语文复习卷一块', '语文复习卷' in fx and '选读音' in fx and '背诵填空' in fx, fx[:300])
    check('数学页签的复习卷一块没有语文题型', pg.locator('#fuxi').count() == 0)
    href = pg.get_attribute('#fuxiyw a.btn-primary', 'href')
    check('错题练习卷链接', href and 'cuoti=1' in href and 'yw-pick' in href and 'yw-bei' in href, href)
    goto(pg, href, '#preview .fx-sheet')
    pg.wait_for_timeout(400)
    t2 = pg.inner_text('#preview')
    check('错题练习卷只出选读音、背诵填空', '选出正确的读音' in t2 and '背一背，填一填' in t2 and '看拼音，写字词' not in t2 and '错题练习卷' in pg.inner_text('#notice'), t2[:200])
    # 数学卷不受影响
    goto(pg, '/fuxi?subj=math', '#preview .fx-sheet')
    tm = pg.inner_text('#preview')
    check('切回数学：数学卷照常、考到北师大期中默认的第三单元', '一年级数学上册' in tm and '直接写得数' in tm and '整理与分类' in pg.inner_text('#work-sum') and not pg.locator('[data-fx-kind="final"]').is_disabled(), pg.inner_text('#work-sum'))
    check('没有脚本报错', not errs, errs)
    br.close()
print('%d / %d 通过' % (sum(results), len(results)))
raise SystemExit(0 if all(results) else 1)
