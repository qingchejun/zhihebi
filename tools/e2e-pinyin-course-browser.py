# 拼音新课（2026-12-25）：会员从头走一遍——课程目录、两张纸、换一张、打分、第二天、没学过、错题本、今天页、免费版。
# 不用登录服务：登录状态用假的 __SUMSUM_ME，接口全拦掉。先在仓库根目录起一个静态服务器（/pinyin → pinyin.html）：BASE=http://localhost:8999
import json, os, re, sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://localhost:8999')
SHOT = os.environ.get('SHOT', '/tmp')
ok_n, bad = 0, []


def check(name, cond, info=''):
    global ok_n
    if cond: ok_n += 1; print('✓ ' + name)
    else: bad.append(name); print('✗ ' + name + '  ' + str(info)[:300])


def open_ctx(br, plan, day='2026-12-25'):
    ctx = br.new_context(viewport={'width': 1440, 'height': 1000}, service_workers='block')
    ctx.route('**/api/**', lambda r: r.fulfill(status=200, content_type='application/json', body=json.dumps({'ok': True, 'email': 'a@b.c', 'plan': plan, 'items': [], 'data': []})))
    ctx.add_init_script("window.__SUMSUM_PLAN='%s';window.__SUMSUM_ME={ok:true,email:'a@b.c',plan:'%s'};" % (plan, plan))
    ctx.clock.install(time=day + 'T10:00:00')
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    return ctx, pg, errs


def go(pg, path):
    pg.goto(BASE + path)
    pg.wait_for_function("document.documentElement.getAttribute('data-sumsum-ready') === '1'", timeout=20000)


FIT = """() => Array.from(document.querySelectorAll('#preview .pys')).map(s => { const b = s.querySelector('.pys-body'); return b.scrollHeight - b.clientHeight }).filter(x => x > 1)"""

with sync_playwright() as p:
    br = p.chromium.launch()
    ctx, pg, errs = open_ctx(br, 'full')
    go(pg, '/pinyin?view=lessons')
    rows = pg.locator('#py-nav .tp-name')
    check('左边目录：31 课，和奥数一样；直接打开接着学的第 1 课', rows.count() == 31 and pg.locator('#py-nav .tp.cur .no').inner_text() == '01' and '第一次学' in pg.inner_text('#preview .sheet-title >> nth=0'), rows.count())
    check('  有视频的课带摄像头图标', pg.locator('#py-nav .cam').count() == 5, pg.locator('#py-nav .cam').count())  # 4 课 + 图例
    pg.click('#py-nav .tp-name >> nth=2'); pg.wait_for_url('**ke=3**'); pg.wait_for_function("document.documentElement.getAttribute('data-sumsum-ready') === '1'")
    check('  点第 3 课：标题、纸、视频都是 d t n l', 'd t n l' in pg.inner_text('#py-head').replace('\xa0', ' ') and pg.get_attribute('#py-video', 'data-v') == 'py02b' and pg.locator('#preview .is-trace').count() == 4, pg.inner_text('#py-head'))
    pg.click('#py-nav [data-part="1"]'); check('  主题能展开', pg.is_visible('#py-g1 .tp >> nth=0'))
    pg.screenshot(path=SHOT + '/py-catalog.png')
    for k in range(1, 14):
        go(pg, '/pinyin?ke=%d&paper=first' % k)
        check('第 %d 课第一次学：两页、不溢出' % k, pg.locator('#preview .pys').count() == 2 and not pg.evaluate(FIT), pg.evaluate(FIT))
    for k in range(1, 14):
        go(pg, '/pinyin?ke=%d&paper=known' % k)
        check('第 %d 课：题目一页、给家长一页，都没溢出，有二维码' % k, pg.locator('#preview .pys').count() == 2 and not pg.evaluate(FIT) and pg.locator('#preview .sheet-qr').count() == 1, pg.evaluate(FIT))
        pg.emulate_media(media='print')
        n = len(re.findall(rb'/Type\s*/Page[^s]', pg.pdf(prefer_css_page_size=True)))
        check('  打印正好两页', n == 2, n)
        pg.emulate_media(media='screen')
    pg.screenshot(path=SHOT + '/py-known7.png')
    before = pg.inner_text('#preview .pys-body >> nth=0')
    pg.click('[data-act="another"]')
    check('换一张新题', pg.inner_text('#preview .pys-body >> nth=0') != before)
    n0 = pg.evaluate("Object.keys(localStorage).filter(k => k.startsWith('sumsum:pinyin:sheet') && localStorage.getItem(k) !== 'null').length")
    check('只翻过去的「第一次学」都收掉了，打印过的 13 张留着', n0 == 13, n0)
    go(pg, '/pinyin?lesson=k05&focus=gk')
    check('老课程的网址转到新课', '第 4 课' in pg.inner_text('#preview .sheet-title >> nth=0'))

    # 换很多次题，纸都装得下（字少的课、词长的课最容易溢出）
    bad_fit = pg.evaluate("""async () => {
      const C = SumSum.pinyinCourse, box = document.getElementById('preview'), old = box.innerHTML, bad = []
      await document.fonts.ready
      for (const l of C.LESSONS.filter(l => l.pages)) for (const kind of ['first', 'known']) for (let i = 0; i < 12; i++) {
        box.innerHTML = SumSum.pinyinPaper.sheets(C.lessonSheet('2026-12-25', l.n, kind, 0, { id: '1225-AAAA', seed: 'fit' + i })).join('')
        box.querySelectorAll('.pys-body').forEach((b, j) => { const d = b.scrollHeight - b.clientHeight; if (d > 1) bad.push([l.n, kind, i, j, d]) })
      }
      box.innerHTML = old
      return bad }""")
    check('第 1～13 课每张换 12 次题都不溢出', not bad_fit, bad_fit)

    # 讲解视频
    go(pg, '/pinyin?ke=1&paper=first&t=31')
    check('第 1 课右栏有讲解视频和章节', pg.locator('#py-video video').count() == 1 and pg.locator('#py-video .video-ch-btn[data-t]').count() == 9 and '4 分 46 秒' in pg.inner_text('#py-video'))
    pg.screenshot(path=SHOT + '/py-video.png')
    pg.click('#py-video [data-big="1"]')
    check('  能放大、Esc 收起', pg.locator('#video-box.is-big').count() == 1); pg.keyboard.press('Escape'); check('  收起了', pg.locator('#video-box.is-big').count() == 0)
    go(pg, '/pinyin?ke=6&paper=first')
    check('没有视频的课不显示视频', pg.locator('#py-video').count() == 0)
    for k, v in ((2, 'py02a'), (3, 'py02b'), (4, 'py03a')):
        go(pg, '/pinyin?ke=%d&paper=known' % k)
        check('第 %d 课的视频是 %s，一课一条' % (k, v), pg.locator('#py-video').get_attribute('data-v') == v and pg.locator('#py-video video').count() == 1)

    # 第 14～19 课：小测 + 一组一张
    n = pg.evaluate("SumSum.pinyinCourse.LESSONS.filter(l => l.fen).map(l => [l.n, l.groups.map(g => g.key)])")
    for k, keys in n:
        for url in ['paper=quiz'] + ['paper=group&g=' + x for x in keys]:
            go(pg, '/pinyin?ke=%d&%s' % (k, url))
            check('第 %d 课 %s：两页、不溢出' % (k, url), pg.locator('#preview .pys').count() == 2 and not pg.evaluate(FIT) and ('小测' if url == 'paper=quiz' else '练习纸') in pg.inner_text('#preview .sheet-title >> nth=0'), pg.evaluate(FIT))
            miss = [u for u in pg.evaluate("Array.from(document.querySelectorAll('[data-hear]')).map(b => '/img/pinyin/audio/' + b.dataset.hear + '.mp3')") if ctx.request.get(BASE + u).status != 200]
            if miss: check('  录音', False, miss)
    go(pg, '/pinyin?ke=15&paper=group&g=nl')
    pg.screenshot(path=SHOT + '/py-fen.png')
    before = pg.inner_text('#preview .pys-body >> nth=0')
    pg.click('[data-act="another"]')
    check('分组卷换一张', pg.inner_text('#preview .pys-body >> nth=0') != before and pg.locator('#preview .pys').count() == 2)
    now = pg.inner_text('#preview .pys-body >> nth=0')
    go(pg, '/pinyin?ke=15&paper=group&g=nl')
    check('刷新还是换过的那张', pg.inner_text('#preview .pys-body >> nth=0') == now)
    go(pg, '/pinyin?view=topics')
    check('老的专题网址打开课程，页签里没有专题', pg.locator('#py-nav .tp-name').count() == 31 and '专题' not in pg.inner_text('#py-tabs'))
    go(pg, '/pinyin?topic=nl')
    check('老的单项专题网址还能打开', pg.locator('#preview .sheet').count() >= 1)

    # 第 20～31 课
    for k in range(20, 32):
        go(pg, '/pinyin?ke=%d&paper=sheet' % k)
        pg.evaluate('document.fonts.ready')
        check('第 %d 课：两页、不溢出' % k, pg.locator('#preview .pys').count() == 2 and not pg.evaluate(FIT) and '练习纸' in pg.inner_text('#preview .sheet-title >> nth=0'), pg.evaluate(FIT))
        miss = [u for u in pg.evaluate("Array.from(document.querySelectorAll('[data-hear]')).map(b => '/img/pinyin/audio/' + b.dataset.hear + '.mp3')") if ctx.request.get(BASE + u).status != 200]
        if miss: check('  录音', False, miss)
        if k == 24: check('  每句有示范喇叭', pg.locator('[data-hear]').count() == 8, pg.locator('[data-hear]').count())
        if k == 25:
            pg.screenshot(path=SHOT + '/py-story.png')
            pg.fill('[data-sec="0"]', '75'); pg.press('[data-sec="0"]', 'Tab'); pg.fill('[data-sec="1"]', '60'); pg.press('[data-sec="1"]', 'Tab')
            check('  记了秒数，还算没打分', '还没打分' in pg.inner_text('#py-rate'))
            go(pg, '/pinyin?ke=25&paper=sheet')
            check('  刷新秒数还在', pg.input_value('[data-sec="0"]') == '75' and pg.input_value('[data-sec="1"]') == '60')
    go(pg, '/pinyin?ke=20&paper=sheet')
    pg.fill('[data-sec="0"]', '50'); pg.press('[data-sec="0"]', 'Tab')
    pg.evaluate("SumSum.rateDrawer.open()"); pg.wait_for_selector('[data-rate-all]'); pg.click('[data-rate-item] >> nth=1'); pg.click('[data-rate-submit]'); pg.wait_for_timeout(300)
    check('第 20 课能打分', '已打分' in pg.inner_text('#py-rate'))
    go(pg, '/pinyin?ke=20&paper=sheet')
    pg.fill('[data-sec="0"]', '42'); pg.press('[data-sec="0"]', 'Tab')
    check('和自己上一次比', '快了 8 秒' in pg.inner_text('.py-sec'), pg.inner_text('.py-sec'))
    pg.screenshot(path=SHOT + '/py-du.png')

    # 每日一张（上面打过第 20 课的分，不影响从第 1 课开始）
    go(pg, '/pinyin')
    check('今日：第 1 课小测', '小测' in pg.inner_text('#preview') and '第 1 课' in pg.inner_text('.py-title'), pg.inner_text('.py-title'))
    pg.screenshot(path=SHOT + '/py-today.png')
    check('听力有喇叭', pg.locator('[data-hear]').count() >= 1)
    urls = pg.evaluate("Array.from(document.querySelectorAll('[data-hear]')).map(b => '/img/pinyin/audio/' + b.dataset.hear + '.mp3')")
    check('喇叭的声音文件都在', all(ctx.request.get(BASE + u).status == 200 for u in urls), urls)
    pg.click('#pinyin-view [data-kid] >> nth=0')
    check('孩子视图', pg.is_visible('#py-kid') and pg.locator('.py-kid-items li').count() >= 1)
    pg.click('[data-action="adult-view"]')
    pg.click('[data-act="first"]')
    check('点「没学过」换成第一次学', '第一次学' in pg.inner_text('#preview .sheet-title >> nth=0'))
    go(pg, '/pinyin')
    check('刷新还是这张', '第一次学' in pg.inner_text('#preview .sheet-title >> nth=0'))

    # 打分：用页面自己的打分抽屉
    pg.evaluate("SumSum.rateDrawer.open()")
    pg.wait_for_selector('[data-rate-all]')
    pg.click('[data-rate-item] >> nth=1')
    pg.screenshot(path=SHOT + '/py-rate.png')
    pg.click('[data-rate-submit]')
    pg.wait_for_timeout(300)
    check('打完分写着错在哪', '错在哪' in pg.inner_text('#pinyin-view'), pg.inner_text('#pinyin-view')[:200])
    pg.goto(BASE + '/cuoti')
    pg.wait_for_timeout(1500)
    pg.click('#cuoti-tabs [data-tab="yuwen"]')
    book = pg.evaluate("document.body.innerText")
    check('错题本按课和类别列', '第 1 课 · 认字母' in book, [book[-600:], errs])
    pg.goto(BASE + '/')
    pg.wait_for_timeout(500)
    ctx.clock.run_for(8000)
    pg.wait_for_function("document.querySelectorAll('.td-host').length > 0", timeout=30000)
    pg.wait_for_timeout(1500)
    shadow = pg.evaluate("Array.from(document.querySelectorAll('.td-host')).map(h => h.shadowRoot.querySelectorAll('.pys').length + ':' + h.shadowRoot.querySelectorAll('.pys-ans').length)")
    check('今天页：拼音题目和答案各一页', '1:0' in shadow and '1:1' in shadow, shadow)
    pg.screenshot(path=SHOT + '/py-home.png')
    check('没有脚本报错', not errs, errs)

    # 第二天：同一份存储，换个日子
    store = ctx.storage_state()
    ctx2 = br.new_context(storage_state=store, viewport={'width': 1440, 'height': 1000}, service_workers='block')
    ctx2.route('**/api/**', lambda r: r.fulfill(status=200, content_type='application/json', body='{"ok":true,"email":"a@b.c","plan":"full","items":[],"data":[]}'))
    ctx2.add_init_script("window.__SUMSUM_PLAN='full';window.__SUMSUM_ME={ok:true,email:'a@b.c',plan:'full'};")
    ctx2.clock.install(time='2026-12-26T10:00:00')
    pg = ctx2.new_page()
    go(pg, '/pinyin')
    t = pg.inner_text('#preview .pys-body >> nth=0')
    check('第二天：换新题，带上昨天错的', '昨天和前几天错的' in t and '今天这课' in t, t[:200])
    check('  没溢出', not pg.evaluate(FIT))
    pg.goto(BASE + '/yuwen-zhishi?k=5')
    pg.wait_for_selector('#preview .pfc-cell[data-card]')
    check('闪卡 13 课', pg.locator('#pfc-k option').count() == 14 and pg.locator('.pfc-list .is-lesson').count() >= 2)

    # 免费版
    ctx3, pg, errs3 = open_ctx(br, 'free')
    go(pg, '/pinyin?ke=3&paper=known')
    check('免费版：第 3 课能用', pg.locator('#preview .pys').count() == 2)
    go(pg, '/pinyin?ke=4&paper=known')
    check('免费版：第 4 课锁住', pg.locator('#preview .pys').count() == 0 and '会员' in pg.inner_text('#preview'))
    go(pg, '/pinyin?ke=15&paper=quiz')
    check('免费版：第 15 课锁住', pg.locator('#preview .pys').count() == 0 and '会员' in pg.inner_text('#preview'))
    go(pg, '/pinyin')
    check('免费版今日卷', pg.locator('#preview .pys').count() == 2 and '已经学过' in pg.inner_text('#preview'))
    check('免费版没有脚本报错', not errs3, errs3)
    br.close()
print(ok_n, '项通过，', len(bad), '项没过', bad)
sys.exit(1 if bad else 0)
