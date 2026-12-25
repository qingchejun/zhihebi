# 逐句生成配音（edge-tts 晓晓）+ 逐字时间戳。在本文件所在文件夹运行：python3 tts.py
# - 多音字：送去配音前按 POLY 表替换成同音字（只影响读音，不影响字幕）
# - 每句同时保存 audio/sXX_bYY.json：[{t: 秒, d: 秒, w: 词}]，画面按关键词对齐配音
import sys, json, asyncio, os, subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)))
try:
    import edge_tts
except ImportError:
    print('正在安装 edge-tts …')
    r = subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', '--user', 'edge-tts'])
    if r.returncode:
        subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', '--user', '--break-system-packages', 'edge-tts'], check=True)
    import site, importlib; importlib.reload(site)
    import edge_tts

# 云端环境走代理时，edge-tts 写死了 certifi 证书；有 SSL_CERT_FILE 就改用它
import ssl
if os.environ.get('SSL_CERT_FILE'):
    import edge_tts.communicate as _c
    _c._SSL_CTX = _c.SSL_CTX = ssl.create_default_context(cafile=os.environ['SSL_CERT_FILE'])  # 新版 edge-tts 改名 SSL_CTX，两个都设

VOICE, RATE = 'zh-CN-XiaoxiaoNeural', '+0%'
# 多音字表：晓晓容易读错的词 → 同音字写法（按需补充）
POLY = [
    # 2026-12-07 四课补充版（数列 / 图形 / 等量代换 / 排队）
    ('数列', '树列'), ('一排数', '一排树'), ('数藏', '树藏'), ('这回，数不', '这回，树不'), ('上面的数', '上面的树'), ('位置的数', '位置的树'),
    ('往右数', '往右蜀'), ('往左数', '往左蜀'), ('的人数', '的人树'), ('两边数', '两边蜀'), ('先数两边', '先蜀两边'), ('两头数', '两头蜀'), ('从谁数到谁', '从谁蜀到谁'),
    ('倒过来数', '倒过来蜀'), ('方向数', '方向蜀'), ('从左数', '从左蜀'), ('从右数', '从右蜀'), ('一数减', '一蜀减'),
    # 2026-12-04 课程重排、整批重配时补的（计划文档「多音字」表 + polylint 拦下的）；放最前面，先于下面的通用规则
    ('从短到长', '从短到常'), ('直接数段数', '直接蜀段树'), ('一共长多少', '一共常多少'), ('两根长条', '两根常条'), ('都量到了', '都良到了'),
    ('数完', '蜀完'), ('差了一格', '岔了一格'), ('一页一页数', '一页一页蜀'), ('数页数、数夹子', '蜀页树、蜀夹子'),
    ('镜子里的数', '镜子里的树'), ('一串数', '一串树'), ('每个数', '每个树'), ('当对称轴', '荡对称轴'), ('慢慢数', '慢慢蜀'),
    ('学过的数列', '学过的树列'), ('数位', '树位'), ('差距', '插距'), ('想留一点差', '想留一点插'), ('要留差', '要留插'), ('原来差', '原来岔'), ('只差', '只岔'),
    ('排队数人数', '排队蜀人树'), ('下一个数', '下一个树'), ('盯住一个数', '盯住一个树'), ('有一个数', '有一个树'), ('只能一个数', '只能一个树'), ('哪个数', '哪个树'),
    ('数独', '树独'), ('数是几', '树是几'), ('数大的', '树大的'), ('数越大', '树越大'), ('别的数', '别的树'), ('已知数', '已知树'), ('填数', '填树'), ('有的数', '有的树'), ('小数', '小树'),
    # 「行」作行列的行读 háng：晓晓把「叫一行」读成 yìxíng（B15 cmp.py：离「一形」24、离「一航」54）
    ('一行', '一航'), ('每行', '每航'), ('四行', '四航'), ('六行', '六航'), ('看行', '看航'), ('余数', '余树'), ('长方块', '常方块'),
    ('数一数', '蜀一蜀'), ('一个一个数', '一个一个蜀'), ('一根一根数', '一根一根蜀'), ('一组一组地数', '一组一组地蜀'),
    ('数到', '蜀到'), ('数数', '蜀蜀'), ('再数', '再蜀'), ('数出', '蜀出'),
    ('数两次', '蜀两次'), ('数着数着', '蜀着蜀着'), ('各长一岁', '各涨一岁'), ('长一岁', '涨一岁'), ('往后数', '往后蜀'), ('往前数', '往前蜀'), ('从前数', '从前蜀'), ('从后数', '从后蜀'), ('被数了', '被蜀了'), ('都数了', '都蜀了'), ('点着数', '点着蜀'), ('一段一段数', '一段一段蜀'), ('数不清', '蜀不清'), ('数了两次', '蜀了两次'), ('数错', '蜀错'), ('一块一块数', '一块一块蜀'), ('块数', '块树'), ('不重', '不虫'),
    # 「差个一」读 chà
    ('差个一', '岔个一'),
    # 「差不变」的差是减法的差，读 chā（20 课）；插只有 chā 一个读音
    ('相差', '相岔'), ('差不变', '插不变'), ('差一个', '岔一个'), ('差两个', '岔两个'), ('还差', '还岔'), ('数清楚', '蜀清楚'), ('当老鹰', '铛老鹰'), ('当鸡妈妈', '铛鸡妈妈'), ('当小鸡', '铛小鸡'), ('好朋友数', '好朋友树'), ('同尾数', '同尾树'), ('数和它', '树和它'),
    # 「行」作量词读 háng：一行、每行、三行……
    ('一行', '一杭'), ('两行', '两杭'), ('三行', '三杭'), ('四行', '四杭'), ('五行', '五杭'), ('每行', '每杭'), ('几行', '几杭'),
    # B01 比长短：动词「数」读 shǔ；「不能当一格算」的当读 dàng
    ('数圈数', '蜀圈树'), ('数圈看', '蜀圈看'), ('数格子', '蜀格子'), ('分开数', '分开蜀'), ('先数', '先蜀'), ('可数', '可蜀'), ('不能当', '不能荡'),
    # 名词「圈数、格数、段数」读 shù（用户在 B01 v1 听出「圈数」读成 shǔ）；「量一量」两个量都读 liáng
    ('圈数', '圈树'), ('格数', '格树'), ('段数', '段树'), ('量一量', '良一良'),
    # 比长短的「长」读 cháng（B01 v1「粗树上的长」读成了 zhǎng）：常 只读 cháng
    ('上的长', '上的常'), ('多的长', '多的常'), ('粗的长', '粗的常'), ('根长', '根常'), ('要长', '要常'), ('条长', '条常'), ('最长', '最常'), ('一样长', '一样常'), ('更长', '更常'), ('哪根长', '哪根常'), ('比长短', '比常短'),
    # B05 轴对称：重合读 chóng
    ('重合', '虫合'),
    # B04 几时几分：动词「数」读 shǔ（要排在「个数，」前面，「五个五个数，」才不会被换成名词）
    ('五个五个数', '五个五个蜀'), ('一小格一小格接着数', '一小格一小格接着蜀'), ('接着数', '接着蜀'), ('顺着数', '顺着蜀'), ('倒着数', '倒着蜀'), ('数小格', '蜀小格'),
    # B03 认识钟表：长针、长短针、长长的读 cháng；「十二个数」「正对着数」是名词，读 shù
    ('长长的', '常常的'), ('长针', '常针'), ('长短针', '常短针'), ('长的分', '常的分'), ('长的是', '常的是'), ('个数，', '个树，'), ('对着数', '对着树'),
    # B07 叠放顺序：「当成」读 dàng
    ('当成', '荡成'),
    # 「圈」一律读 quān（晓晓会把「圈不了」「圈到」「圈一圈」读成 juān）；悛只有 quān 一个读音，19 课实测与「圆圈」的圈一致
    # 拼音 g k h：长颈鹿、长竖读 cháng
    ('长颈', '常颈'), ('长竖', '常竖'),
    # 拼音 er：耳边长小芽读 zhǎng
    ('耳边长小芽', '耳边掌小芽'),
    # B11 认识线：动词「数」读 shǔ；「不能长」「长短」读 cháng
    ('数端点', '蜀端点'), ('编号数', '编号蜀'), ('数平行线', '蜀平行线'), ('数角', '蜀角'), ('得长短', '得常短'), ('不能长', '不能常'), ('不看长短', '不看常短'),
    # B13 认识三角形：「数一样长的边」的数读 shǔ（「一样长」已先换成「一样常」）
    ('数一样', '蜀一样'), ('棒长短', '棒常短'),
    # 名词「数」读 shù（用户在 B13 听出「只能看数」「边上没有数了」读成了 shǔ）
    ('只能看数', '只能看树'), ('没有数了', '没有树了'),
    # 一下 18 经过多长时间：「多长时间」读 cháng
    ('多长时间', '多常时间'),
    ('圈', '悛'),
]
def fix(text):
    for a, b in POLY:
        text = text.replace(a, b)
    return text

beats = json.load(open('beats.json'))
# 多音字拦截（polylint.py）：「数 长 量 差 当」没定读音的不许配音
import polylint
_bad = polylint.check(beats)
if _bad:
    for si, bi, c, ctx in _bad:
        print(f'场景{si} 第{bi}句：「{c}」没定读音 …{ctx}…')
    sys.exit(f'{len(_bad)} 处多音字没处理，见 polylint.py 开头的说明')
os.makedirs('audio', exist_ok=True)

async def one(si, bi, b):
    out = f'audio/s{si:02d}_b{bi:02d}'
    if os.path.exists(out + '.mp3') and os.path.exists(out + '.json'):
        return
    text = b.get('tts') or fix(b['say'])
    kw = dict(rate=b.get('rate', RATE), pitch=b.get('pitch', '+0Hz'))  # 每句可单独设语速、音调
    try:
        com = edge_tts.Communicate(text, VOICE, boundary='WordBoundary', **kw)
    except TypeError:  # 旧版 edge-tts 默认就给 WordBoundary
        com = edge_tts.Communicate(text, VOICE, **kw)
    words = []
    with open(out + '.mp3', 'wb') as f:
        async for ch in com.stream():
            if ch['type'] == 'audio':
                f.write(ch['data'])
            elif ch['type'] == 'WordBoundary':
                words.append({'t': round(ch['offset'] / 1e7, 3), 'd': round(ch['duration'] / 1e7, 3), 'w': ch['text']})
    json.dump(words, open(out + '.json', 'w'), ensure_ascii=False)

async def main():
    sem = asyncio.Semaphore(6)
    async def run(si, bi, b):
        async with sem:
            for k in range(3):
                try:
                    return await one(si, bi, b)
                except Exception as e:
                    if k == 2: raise
                    await asyncio.sleep(2)
    await asyncio.gather(*[run(si, bi, b) for si, sc in enumerate(beats) for bi, b in enumerate(sc)])
asyncio.run(main())
n = sum(len(sc) for sc in beats)
print(f'完成：{n} 句配音（含逐字时间）已生成在 audio 文件夹。回到 Claude 说一声就行。')
