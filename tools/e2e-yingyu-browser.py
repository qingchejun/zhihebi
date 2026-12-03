# 英语单词（/yingyu，2026-12-03 只给管理员）浏览器验收：
#   1. 会员（不是管理员）打开 /yingyu → 404；侧栏没有「英语 · 单词」；
#   2. 设成管理员后：侧栏出现「英语 · 单词」，/yingyu 打开是开始页（新词 4 个）；
#   3. 走完一天：4 张新词卡（有图的图能加载、声音文件 200）→ 4 道小测（第一道故意点错，末尾再考一遍）→ 结束页；
#   4. 记录：答对的 3 个第 1 档、答错的那个第 0 档明天考；刷新还是结束页；
#   全程没有脚本报错；跑完删掉测试账号。
# 用法：先起本机预览（npx wrangler pages dev . --port 8999 --binding SESSION_SECRET=dev-secret --binding DEV_SHOW_CODE=1），再
#   /opt/homebrew/opt/python@3.10/bin/python3.10 tools/e2e-yingyu-browser.py [--shots]
import json, random, subprocess, sys, time
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:' + next((a.split('=')[1] for a in __import__('sys').argv if a.startswith('--port=')), '8999')
SHOTS = '--shots' in sys.argv  # 存截图到 /tmp/yy-*.png
STAMP = int(time.time())
results = []


def d1(sql):
    r = subprocess.run(['npx', 'wrangler', 'd1', 'execute', 'lianxizhi', '--local', '--command', sql, '--json'], capture_output=True, text=True)
    try:
        return json.loads(r.stdout)[0]['results']
    except Exception:
        return []


def check(name, ok, extra=''):
    results.append(bool(ok))
    print(('✓ ' if ok else '✗ ') + name + ((' → ' + str(extra)) if not ok else ''))


def shot(page, name):
    if SHOTS:
        page.screenshot(path=f'/tmp/yy-{name}.png')


def register(page, email):
    code = ''.join(random.choice('ABCDEFGHJKMNPQRSTUVWXYZ23456789') for _ in range(8))
    d1(f"INSERT INTO invites(id,code,note,created_at) VALUES ('e2e-{code}','{code}','e2e 英语',0)")
    codes = []
    page.on('response', lambda r: codes.append(r) if r.url.endswith('/api/auth/register') else None)
    page.goto(BASE + '/')
    page.wait_for_selector('[data-wl-signup]', timeout=10000)
    page.click('[data-wl-signup]')
    page.wait_for_selector('dialog.account-dialog form[data-view="register"]', timeout=5000)
    page.fill('form[data-view="register"] input[name="email"]', email)
    page.fill('form[data-view="register"] input[name="password"]', 'password123')
    page.fill('form[data-view="register"] input[name="invite"]', code)
    page.click('form[data-view="register"] [data-act="submit"]')
    page.wait_for_selector('.code-box', timeout=30000)
    body = json.loads(codes[-1].text())
    for box, digit in zip(page.query_selector_all('.code-box'), body['dev_code']):
        box.type(digit)
    page.wait_for_selector('#today-cards .dk-shelf', timeout=30000)
    return d1(f"SELECT id FROM users WHERE email='{email}'")[0]['id']


def day(page):
    return page.evaluate("() => SumSum.store.get('sumsum:yingyu:day:v1')")


with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome')
    ctx = br.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    bad_media = []
    page.on('response', lambda r: bad_media.append(r.url + ' ' + str(r.status)) if '/img/yingyu/' in r.url and r.status >= 400 else None)
    mail = f'yy-{STAMP}@test.local'
    uid = register(page, mail)
    try:
        r = page.goto(BASE + '/yingyu')
        check('不是管理员：/yingyu 是 404', r.status == 404, r.status)
        page.goto(BASE + '/kousuan')
        page.wait_for_timeout(800)
        check('不是管理员：侧栏没有英语单词', page.locator('.rail a[href="/yingyu"]').count() == 0)

        d1(f"UPDATE users SET admin=1 WHERE id='{uid}'")
        page.goto(BASE + '/kousuan')
        page.wait_for_selector('.rail a[href="/yingyu"]', timeout=8000)
        check('管理员：侧栏出现「英语 · 单词」', page.locator('.rail [data-admin-en] .rail-label').inner_text() == '英语')
        r = page.goto(BASE + '/yingyu')
        check('管理员：/yingyu 打开', r.status == 200)
        page.wait_for_selector('.yy-start', timeout=8000)
        check('开始页：新词 4 个', '新词 4 个' in page.inner_text('.yy-start'))
        check('侧栏「单词」是当前页', page.locator('.rail a[href="/yingyu"].active').count() == 1)
        shot(page, '1-start')
        page.click('.yy-start .yy-go')

        for k in range(4):
            page.wait_for_selector('.yy-new', timeout=5000)
            if k == 0:
                page.wait_for_function("() => { const i = document.querySelector('.yy-new img.yy-pic'); return i && i.complete }", timeout=5000)
                shot(page, '2-new')
                check('第一张新词卡是 hello（有图、图加载出来）', page.inner_text('.yy-new .yy-en') == 'hello' and
                      page.evaluate("() => { const i = document.querySelector('.yy-new img.yy-pic'); return !!i && i.complete && i.naturalWidth > 0 }"))
                page.click('.yy-zh')
                check('点「中文？」显示中文', page.inner_text('.yy-zh') == '你好')
            if k == 1:
                check('没图的词（nice）只写一遍、用大字', page.locator('.yy-new .yy-row-big .yy-en').count() == 1 and page.locator('.yy-new .yy-word-big').count() == 0)
            page.wait_for_timeout(450)  # 新画面 0.4 秒内的点击不算（防连点跳卡）
            page.click('.yy-new .yy-go')

        d0 = day(page)
        first_quiz = d0['items'][d0['pos']]['id']
        n_items = len(d0['items'])
        for k in range(5):
            page.wait_for_selector('.yy-listen', timeout=5000)
            d = day(page)
            ans = d['items'][d['pos']]['id']
            opts = page.evaluate("(a) => SumSum.yingyuCore.options(SumSum.yingyuData, SumSum.store.get('sumsum:yingyu:words:v1') || {}, a.id, a.seed)",
                                 {'id': ans, 'seed': d['date'] + ':' + str(d['pos'])})
            check(f'小测第 {k + 1} 题：四个选项、含答案', len(opts) == 4 and ans in opts, opts)
            right = opts.index(ans)
            pick = right if k > 0 else (right + 1) % 4  # 第一道故意点错
            page.locator('.yy-opt').nth(pick).click()
            if k == 0:
                shot(page, '3-wrong')
                check('点错：标出正确答案、写「是这个」', page.locator('.yy-opt.is-right').count() == 1 and '是这个' in page.inner_text('.yy-reveal'))
                check('点错：今天末尾再考一遍', len(day(page)['items']) == n_items + 1)
            page.wait_for_timeout(450)
            page.click('.yy-reveal ~ .yy-go')

        page.wait_for_selector('.yy-done', timeout=5000)
        shot(page, '4-done')
        w = page.evaluate("() => SumSum.store.get('sumsum:yingyu:words:v1')")
        lv = {k2: v['ting']['lv'] for k2, v in w.items()}
        check('答错的那个第 0 档、其余 3 个第 1 档', lv.get(first_quiz) == 0 and sorted(lv.values()) == [0, 1, 1, 1], lv)
        check('结束页：认得 3 个', '3' in page.inner_text('.yy-big'))
        page.reload()
        page.wait_for_selector('.yy-done', timeout=8000)
        check('刷新后还是结束页（今天这组冻住）', True)
        # 连点两下：新的一组（清掉今天这组、多学 2 个），在第一张新词卡上快速双击「记住了」只前进一张
        page.evaluate("""() => { const C = SumSum.yingyuCore, w = SumSum.store.get('sumsum:yingyu:words:v1') || {}
          SumSum.store.set('sumsum:yingyu:day:v1', C.buildDay(SumSum.yingyuData, {}, { perDay: 2, cap: 25 }, C.today())) }""")
        page.wait_for_timeout(1500)  # 等同步推上去，免得刷新后拉回旧的
        page.reload()
        page.wait_for_selector('.yy-start', timeout=8000)
        page.click('.yy-start .yy-go')
        page.wait_for_selector('.yy-new', timeout=5000)
        page.wait_for_timeout(450)
        page.dblclick('.yy-new .yy-go')
        page.wait_for_timeout(300)
        check('快速双击「记住了」只前进一张', day(page)['pos'] == 1, day(page)['pos'])
        # 重置进度：确认后记录清空、回到开始页（新词 4 个）
        page.once('dialog', lambda dg: dg.accept())
        page.click('#yy-reset')
        page.wait_for_selector('.yy-start', timeout=5000)
        check('重置进度：记录清空、回到开始页从第一个词学', page.evaluate("() => JSON.stringify(SumSum.store.get('sumsum:yingyu:words:v1'))") == '{}' and
              '新词 4 个' in page.inner_text('.yy-start') and day(page)['items'][0]['id'] == 'hello')
        page.wait_for_timeout(1500)
        page.reload()
        page.wait_for_selector('.yy-start', timeout=8000)
        check('重置后刷新（同步过一轮）不会把旧记录拉回来', page.evaluate("() => JSON.stringify(SumSum.store.get('sumsum:yingyu:words:v1'))") == '{}')
        check('图和声音没有 404', not bad_media, bad_media[:5])
        check('全程没有脚本报错', not errs, errs[:3])
    finally:
        d1(f"DELETE FROM data WHERE user_id='{uid}'")
        d1(f"DELETE FROM sessions WHERE uid='{uid}'")
        d1(f"DELETE FROM users WHERE id='{uid}'")
    br.close()

print(('✓ 英语单词浏览器验收全部通过' if all(results) else '---- 有 %d 条没过' % results.count(False)))
sys.exit(0 if all(results) else 1)
