#!/usr/bin/env python3
"""
游戏页的「玩法攻略」（2026-11-29 站长定）。用法：python3 tools/guides.py

五个游戏页纸下面的介绍区里，「常见问题」前面放一节攻略：讲题目怎么解（不是网站怎么用，那是使用说明）。
顶上一排难度标签，和右边面板的难度一一对应；js/guide.js 让它跟着面板的难度切换，家长也能自己点别的难度看。
所有难度的文字都写在网页里（搜索引擎能读到），屏幕上一次显示一档。

写法（站长定）：不啰嗦，但要讲清楚；小朋友自己也能看懂——短句、常用字、每招配一个带真数字的例子。
只教题目真用得上的招，和出题器的验收标准一致：
  数独：排除法（宫 / 行 / 列）+ 唯一余数法（2026-11-29 二次优化；出题红线保证唯一余数法每步都有，
        实测每一步也都至少有一处能用排除法；区块排除、数对等进阶招这里的题用不上，不教）。
        屏幕上「提示」按钮的讲法（js/shudu-core.js nextStep）和这里同一套、同一个先后；
  密码：全错划掉、名额已满、位置都不对、名额落在它身上、只剩这一个位置、剩下的数刚好够
        （js/mima-core.js solve 的全部招数，说法和答案页一致）；
  数织：满行、全空、挤一挤、交叉（js/zhizhi-core.js solve）；
  火柴：哪些数字拿走 / 添上 / 挪一根能变样，按 js/huochai-core.js 的七段表算出来的；
  迷宫：只有一条通路（js/migong-core.js）。
页面里只留 <!-- guide --> … <!-- /guide --> 标记，内容由本脚本生成；改攻略只改这里，再跑一遍（会顺手跑 stamp-assets）。

例子都要核过（2026-11-29）：数独小图在本文件里按规则核；火柴的变身图、例题和密码例子由
tools/guide-data.js 用游戏自己的代码算出来并核对。对不上就报错。
python3 tools/guides.py --check：只核对、不写文件（页面和生成结果不一致也报错），提交钩子在跑。
"""
import html, json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
E = html.escape


# ---------- 小图 ----------

def grid(n, bh, bw, cells, target, shade, key=()):
    """数独小盘：cells {(r,c): 数}；target 问号格；
    shade 'row' / 'rowcolbox' 把问号格的行（列、宫）涂浅色（唯一余数法的图），
          或 'scan'：把 key 里那些格子所在的行、列涂浅色（排除法的图，和屏幕上点数字的高亮一样）；
    key 要强调的格子（排除法里那几个同样的数）"""
    tr, tc = target
    scan_r = {r for r, c in key}
    scan_c = {c for r, c in key}
    out = ['<div class="gd-sudoku" style="--n:%d">' % n]
    for r in range(n):
        for c in range(n):
            cls = []
            if c % bw == 0 and c: cls.append('bl')
            if r % bh == 0 and r: cls.append('bt')
            inbox = r // bh == tr // bh and c // bw == tc // bw
            if (r, c) == target: cls.append('q')
            elif shade == 'scan':
                if r in scan_r or c in scan_c: cls.append('hl')
            elif r == tr or (shade == 'rowcolbox' and (c == tc or inbox)): cls.append('hl')
            if (r, c) in key: cls.append('k')
            v = '?' if (r, c) == target else str(cells.get((r, c), ''))
            out.append('<span class="%s">%s</span>' % (' '.join(cls), v))
    out.append('</div>')
    return ''.join(out)


SUDOKU_FIGS = []  # (n, bh, bw, cells, target, 答案, 招数) —— 末尾 verify_sudoku 逐个核


def sfig(n, bh, bw, cells, target, ans, how, cap):
    SUDOKU_FIGS.append((n, bh, bw, cells, target, ans, how))
    if how == 'naked':
        inner = grid(n, bh, bw, cells, target, 'rowcolbox')
    elif how == 'row1':
        inner = grid(n, bh, bw, cells, target, 'row')
    else:  # 宫排除：涂出 ans 所在的行、列
        inner = grid(n, bh, bw, cells, target, 'scan', key=tuple(p for p, v in cells.items() if v == ans))
    return figure(inner, cap)


def verify_sudoku():
    """每张数独小图：盘面不违规；问号格的答案按图上说的那一招确实推得出来"""
    for n, bh, bw, cells, (tr, tc), ans, how in SUDOKU_FIGS:
        def box(r, c): return (r // bh, c // bw)
        items = list(cells.items())
        for i, ((r1, c1), v1) in enumerate(items):
            for (r2, c2), v2 in items[i + 1:]:
                if v1 == v2 and (r1 == r2 or c1 == c2 or box(r1, c1) == box(r2, c2)):
                    raise SystemExit('数独小图有重复的数：%s' % ((r1, c1, r2, c2, v1),))
        assert (tr, tc) not in cells
        def sees(r, c, v):
            return any(x == v and (pr == r or pc == c or box(pr, pc) == box(r, c)) for (pr, pc), x in cells.items())
        if sees(tr, tc, ans): raise SystemExit('数独小图：问号格放不了 %d' % ans)
        if how == 'naked':
            left = [v for v in range(1, n + 1) if not sees(tr, tc, v)]
            if left != [ans]: raise SystemExit('数独小图（唯一余数）：问号格还能填 %s' % left)
        elif how == 'row1':
            row = [(tr, c) for c in range(n) if (tr, c) not in cells]
            if row != [(tr, tc)] or sorted([v for (r, c), v in cells.items() if r == tr] + [ans]) != list(range(1, n + 1)):
                raise SystemExit('数独小图（只剩一个空）不成立')
        else:
            spots = [(r, c) for r in range(n) for c in range(n)
                     if box(r, c) == box(tr, tc) and (r, c) not in cells
                     and not any(x == ans and (pr == r or pc == c) for (pr, pc), x in cells.items())]
            if spots != [(tr, tc)]: raise SystemExit('数独小图（宫排除）：这个宫里 %d 还能放 %s' % (ans, spots))


def strip(label, cells):
    """数织一行：'■' 涂黑、'×' 打叉、'?' 还没想好、'·' 空"""
    m = {'■': 'b', '×': 'x', '?': 'u', '·': 'e'}
    body = ''.join('<span class="%s">%s</span>' % (m[ch], '×' if ch == '×' else '') for ch in cells)
    return '<div class="gd-row"><em>%s</em><div class="gd-strip">%s</div></div>' % (E(label), body)


def figure(inner, cap):
    return '<figure class="gd-fig">%s<figcaption>%s</figcaption></figure>' % (inner, E(cap))


# ---------- 内容 ----------
# 每档：tab（标签字）、value（面板里的选项值）、look（先看哪里）、tips（小窍门，2–3 条）、fig（小图，可无）、stuck（卡住了怎么办）

SHUDU = {
    'page': 'shudu.html', 'for': 'f-shape', 'title': '数独技巧：怎么找到该填的数',
    # 讲解视频（2026-12-06 站长定）：奥数「数独」这一课的视频，在这里免费看；js/shudu-video.js 把链接换成播放器
    'video': ('shudufa', '/aoshu?topic=shudufa', '看讲解视频：数独三招'),
    'lead': '这里的每一道数独，只用两招就能做完：排除法和唯一余数法。每一步都至少有一格能推出来，不用猜，也不用擦来擦去。',
    'levels': [
        {'tab': '四宫格', 'value': 's4',
         'look': '每一行、每一列、每个宫（粗线围起来的小方块），都要放进 1、2、3、4，每个数只放一次。先找只剩一个空格的行、列或宫。',
         'tips': ['只剩一个空格，缺几就填几。第一张图这一行有 1、3、4，问号就是 2。',
                  '排除法：想知道 3 放在哪，把已经有 3 的行和列都涂上颜色。哪个宫里还没有 3、又只剩一格没被涂到，3 就在那一格。看第二张图。',
                  '填好一个数，再看看它所在的行、列、宫，常常又只差一个了。'],
         'fig': '<div class="gd-figrow">'
                + sfig(4, 2, 2, {(0, 0): 1, (0, 2): 3, (0, 3): 4, (2, 1): 3, (3, 0): 4}, (0, 1), 2, 'row1', '这一行有 1、3、4，问号是 2')
                + sfig(4, 2, 2, {(1, 3): 3, (2, 0): 3, (3, 1): 1}, (0, 1), 3, 'box', '涂色的行、列都有 3，左上的宫只剩问号，它是 3')
                + '</div>',
         'stuck': '从 1 到 4，每个数挨着扫一遍：它在哪个宫、哪一行、哪一列还没有？在屏幕上玩时，点一下作答面板上的数字，有它的行和列都会变色；在还没有这个数的宫里，没变色的空格就是它能去的地方。'},
        {'tab': '六宫格', 'value': 's6',
         'look': '每行、每列、每个宫（粗线围起来的 2 行 3 列）都要放齐 1 到 6。先找只剩一个空格的地方，再用排除法。',
         'tips': ['排除法：想找 5 放哪，把有 5 的行、列都涂上颜色。哪个宫里还没有 5、又只剩一格没被涂到，5 就在那一格。看第一张图。',
                  '唯一余数法：盯住一个空格，把它这一行、这一列、这个宫里的数合起来看。第二张图的问号：行里有 1、2，列里有 4、6，宫里有 3，1 到 6 只差 5，它就是 5。',
                  '用手指点着这一格，嘴里念「不能是 1，不能是 2……」，念到只剩一个数，就填上。'],
         'fig': '<div class="gd-figrow">'
                + sfig(6, 2, 3, {(1, 4): 5, (3, 0): 5, (0, 1): 2, (1, 1): 4}, (0, 2), 5, 'box', '涂色的行、列都有 5，左上的宫只剩问号，它是 5')
                + sfig(6, 2, 3, {(2, 0): 1, (2, 4): 2, (0, 2): 4, (5, 2): 6, (3, 1): 3}, (2, 2), 5, 'naked', '行里 1、2，列里 4、6，宫里 3，问号是 5')
                + '</div>',
         'stuck': '从 1 到 6，每个数挨着扫一遍：它在哪个宫、哪一行、哪一列还没有？在屏幕上玩时，点一下作答面板上的数字，有它的行和列都会变色；在还没有这个数的宫里，没变色的空格就是它能去的地方。'},
        {'tab': '九宫格', 'value': 's9',
         'look': '每行、每列、每个宫（粗线围起来的 3×3 方块）都要放齐 1 到 9。先数一数盘上哪个数出现得最多，就从它下手，按下面的顺序找。',
         'tips': ['宫排除：挑一个还没有这个数的宫，把有这个数的行、列都涂上颜色，宫里只剩一格没涂到，就填它。看第一张图。',
                  '行排除、列排除：宫里找不到，就换成一行或一列，用同样的办法找这个数能放哪。',
                  '唯一余数法：还找不到，就挑空格最少的地方，盯住一个空格，它的行、列、宫里凑齐了 8 个数，剩下那个就是它。看第二张图。',
                  '前面都找不到，就在纸上用铅笔在格子角上小小地写「还可能是几」，看到一个划掉一个。'],
         'fig': '<div class="gd-figrow">'
                + sfig(9, 3, 3, {(1, 4): 5, (2, 7): 5, (6, 1): 5, (0, 2): 3, (1, 0): 8, (2, 2): 6}, (0, 0), 5, 'box', '涂色的行、列都有 5，左上的宫只剩问号，它是 5')
                + sfig(9, 3, 3, {(4, 0): 1, (4, 1): 2, (4, 7): 3, (0, 4): 4, (2, 4): 5, (8, 4): 6, (3, 3): 7, (5, 5): 8}, (4, 4), 9, 'naked', '1 到 8 都出现了，问号是 9')
                + '</div>',
         'stuck': '从 1 到 9，每个数挨着扫一遍：它在哪个宫、哪一行、哪一列还没有？在屏幕上玩时，点一下作答面板上的数字，有它的行和列都会变色；在还没有这个数的宫里，没变色的空格就是它能去的地方。'},
    ],
}

# 火柴、密码的图和例子：交给 tools/guide-data.js 用游戏代码算、画、核
HC_EXAMPLES = {'L1': '9+4=5', 'L2': '1+8=3', 'L3': '2+7=6', 'L5': '7+1-4=10', 'L4': '6-5=10'}
MIMA_EXAMPLES = {
    'L1': {'code': '645', 'rows': [['642', 2, 0], ['231', 0, 0], ['142', 1, 0], ['213', 0, 0]]},
    'L2': {'code': '739', 'rows': [['937', 1, 2], ['365', 0, 1], ['369', 1, 1], ['532', 1, 0]]},
    'L3': {'code': '735', 'rows': [['375', 1, 2], ['796', 1, 0], ['715', 2, 0], ['184', 0, 0]]},
    'L4': {'code': '7143', 'rows': [['9603', 1, 0], ['7104', 2, 1], ['8604', 0, 1]]},
}
D = json.loads(subprocess.run(['node', str(ROOT / 'tools' / 'guide-data.js'),
                               json.dumps({'huochai': HC_EXAMPLES, 'mima': MIMA_EXAMPLES})],
                              check=True, capture_output=True, text=True).stdout)
HC = D['huochai']


def hc_example(level, cap):
    ex = HC['examples'][level]
    if ex['to'] not in cap:
        raise SystemExit('火柴例题 %s 的说明里没写改对后的 %s' % (level, ex['to']))
    return '<figure class="gd-fig"><div class="gd-hc-eq">%s</div><figcaption>%s</figcaption></figure>' % (ex['svg'], E(cap))


def hc_changes(kind, cap):
    return '<figure class="gd-fig">%s<figcaption>%s</figcaption></figure>' % (HC['fig'][kind], E(cap))


def mima_example(level, cap):
    return '<figure class="gd-fig gd-fig-mima"><figcaption>%s</figcaption>%s</figure>' % (E(cap), D['mima'][level]['html'])


def digits(kind):
    return '、'.join(str(d) for d in HC['digits'][kind])


HUOCHAI = {
    'page': 'huochai.html', 'for': 'f-level', 'title': '火柴棒等式技巧：先看哪根火柴能动',
    'lead': '火柴拼的算式是错的，按题目说的动一根火柴，让它变对。关键是知道哪些数字动一根能变成别的数。图里打 × 的是拿走的那根，垫着灰底的是添上的那根，和答案页一样。',
    'levels': [
        {'tab': '入门 · 拿走一根', 'value': 'L1',
         'look': '先把算式算一算，看哪边不对。先看加号：加号拿走竖着的那根就变成减号，最省事。再看数字。',
         'tips': ['拿走一根还能变成数字的，只有这几个：' + HC['text']['take'] + '。看第一张图。',
                  '每改一个，就把新的算式算一遍，对了才算。'],
         'fig': '<div class="gd-figrow">'
                + hc_changes('take', '拿走一根能变成什么')
                + hc_example('L1', '例子：9+4=5 不对。拿走加号竖着的那根，变成 9−4=5，对了')
                + '</div>',
         'stuck': '先找题里有没有 ' + digits('take') + ' 或加号。要拿走的那根，一定在它们身上。'},
        {'tab': '简单 · 添上一根', 'value': 'L2',
         'look': '先把算式算一算，看哪边不对。先看减号：减号添上一根竖的就变成加号。再看数字。',
         'tips': ['添上一根能变成数字的：' + HC['text']['add'] + '。看第一张图。',
                  '添好以后算一遍：左边算出来，要等于右边。'],
         'fig': '<div class="gd-figrow">'
                + hc_changes('add', '添上一根能变成什么')
                + hc_example('L2', '例子：1+8=3 不对。给 3 添上左上那根，变成 9，1+8=9，对了')
                + '</div>',
         'stuck': '把题里的 ' + digits('add') + ' 和减号都圈出来，一个一个试。'},
        {'tab': '中等 · 挪一挪', 'value': 'L3',
         'look': '挪一根：从一个地方拿走一根，放到另一个地方，火柴的总数不变。先想「哪个数变一变，算式就对了」。',
         'tips': ['一个数字自己挪一根也能变：' + HC['text']['move'] + '。看第一张图。',
                  '也可以从一个地方拿走一根，添到另一个地方：比如 8 拿走一根变 9，这根放到 5 上，5 就变成 6。加号拿走竖的那根变成减号，这根也能放到数字上。',
                  '改完把整道算式算一遍。'],
         'fig': '<div class="gd-figrow">'
                + hc_changes('move', '自己挪一根能变成什么')
                + hc_example('L3', '例子：2+7=6 不对。把 6 左下那根挪到右上，变成 9，2+7=9，对了')
                + '</div>',
         'stuck': '先想要变成哪个数，再找那根火柴能从哪儿来：拿走一根能变的是 ' + digits('take') + '，添一根能变的是 ' + digits('add') + '。'},
        {'tab': '进阶 · 三个数', 'value': 'L5',
         'look': '三个数、两个符号，还是挪一根火柴。先从左往右算一算，看差多少。差得多，先看两个符号：加号拿走竖的那根变减号，这根放到减号上，减号就变加号，一下子差出好几。',
         'tips': ['加减互换：一个加号、一个减号的题，先试试把加号的竖火柴挪到减号上，两个符号对调。',
                  '符号不行再看数字：和「挪一挪」一样，数字自己挪一根，或者从一个数字拿走、添到另一个上。',
                  '改完从左往右把整道算式算一遍。'],
         'fig': hc_example('L5', '例子：7+1−4=10 不对。把加号竖着的那根挪到减号上，变成 7−1+4=10，对了'),
         'stuck': '先只动符号试一遍，再动数字。能自己变的是 ' + digits('move') + '；能拿走一根的是 ' + digits('take') + '；能添一根的是 ' + digits('add') + '。'},
        {'tab': '挑战 · 两位数', 'value': 'L4',
         'look': '数到了 20 以内，还是挪一根火柴。两位数有十位和个位，两个数字都可能动。先算一算，左边和右边差多少。',
         'tips': ['十位的 1 添一根就变成 7，数一下子大很多；差得少，先看个位。',
                  '和「挪一挪」一样：可以在一个数字里挪，也可以从一个数字拿走、添到另一个上，加号、减号也能互相变。',
                  '改完一定把整道算式算一遍。'],
         'fig': hc_example('L4', '例子：6−5=10 不对。6 拿走左下那根变成 5，这根竖着放到减号上，减号变加号：5+5=10，对了'),
         'stuck': '能自己变的是 ' + digits('move') + '；能拿走一根的是 ' + digits('take') + '；能添一根的是 ' + digits('add') + '。把题里这些数字圈出来，一个一个试。'},
    ],
}

MIMA = {
    'page': 'mima.html', 'for': 'f-level', 'title': '密码推理技巧：先划掉，再定位',
    'lead': '每一行是一次猜测，后面的点子（或一句话）告诉你猜对了几个。下面这几招，就是答案页上每一步用的招，名字也一样。只用它们就能推出密码，不用猜。',
    'levels': [
        {'tab': '入门 · 单色点', 'value': 'L1',
         'look': '要找的是一个 3 位密码，每一位的数字都不一样。先找后面印着「—」的行，这叫「全错」：这一行的数字都不在密码里，在数字条上全部划掉。',
         'tips': ['名额已满：一行有几个 ●，就有几个数字猜对了，叫「名额」。这行没被划掉的数字刚好这么多个，它们就都在密码里，而且就站在原来那一位。',
                  '剩下的数刚好够：数字条上没被划掉的数字，正好和密码一样多，那它们全都在密码里。',
                  '只剩这一个位置：一个数字确定在密码里，别的位置都被占了，它就站剩下那一位。'],
         'fig': mima_example('L1', '例子：照着下面一步一步推'),
         'stuck': '先只管划数字，不急着填。划掉的越多，剩下的越好找。'},
        {'tab': '简单 · 双色点', 'value': 'L2',
         'look': '还是先找没有点的行，全部划掉。再数名额：一行有几个点（● 和 ○ 都算），就有几个数字在密码里。',
         'tips': ['● 黑点：数字对，位置也对。○ 白点：数字对，但不在这一位。',
                  '位置都不对：一行只有 ○、没有 ●，这一行的每个数字都不站自己这一位。在它下面打个小叉提醒自己。',
                  '只剩这一个位置：一个数字确定在密码里，别的位置都不行了，它就站剩下那一位。这一档最常用这一招。'],
         'fig': mima_example('L2', '例子：照着下面一步一步推'),
         'stuck': '把确定在密码里的数字圈起来，再想它们各自能站哪一位。'},
        {'tab': '中等 · 读题破译', 'value': 'L3',
         'look': '线索变成了一句话，意思和点子一样。这一档没有数字条，先在纸边写上 0 到 9，划掉的就在这里划。',
         'tips': ['「这些号码都不在密码里」就是全错：这一行全划掉。',
                  '「只有 1 个号码正确，位置也对」就是一个 ●；「有 2 个号码正确，位置都不对」就是两个 ○。',
                  '推的办法和前两档一样：全错划掉、名额已满、位置都不对、只剩这一个位置。读得慢，就在句子旁边画上点子。'],
         'fig': mima_example('L3', '例子：照着下面一步一步推'),
         'stuck': '先找「都不在密码里」的那一行，从它开始。'},
        {'tab': '挑战 · 大侦探', 'value': 'L4',
         'look': '密码变成 4 位，0 到 9 都可能用到，数字都不一样。先找全错的行，划掉。',
         'tips': ['「有 3 个号码正确，只有 2 个位置正确」：这一行有 3 个数字在密码里，其中 2 个站对了位置，1 个没站对。',
                  '数名额：一行说有几个号码正确，就有几个名额。名额满了，这行别的数字全划掉。',
                  '答案页有一步一步的推理，做完可以对一对，看看自己想得一样不一样。'],
         'fig': mima_example('L4', '例子：照着下面一步一步推'),
         'stuck': '在纸边写上 0 到 9，划掉的、确定的都标出来，一眼就知道还剩哪些。'},
    ],
}

MIGONG = {
    'page': 'migong.html', 'for': 'f-level', 'title': '走迷宫技巧：走错了也不怕',
    'lead': '这里的每个迷宫，从「起」到「终」都只有一条路。走错了不要紧，退回来换一条就行。',
    'levels': [
        {'tab': '入门 · 8×8', 'value': 'L1',
         'look': '先找到「起」和「终」。用手指从起点出发，沿着空白的路走，黑线是墙，不能穿过去。',
         'tips': ['走进死路（前面和两边都是墙），就退回上一个路口，换一条走。',
                  '手指先把路找好，再用笔画，纸就不会擦得乱七八糟。'],
         'stuck': '从「终」倒着往回走，有时候更快。'},
        {'tab': '简单 · 12×12', 'value': 'L2',
         'look': '路口变多了。每走到一个路口，记住自己是从哪条路来的。',
         'tips': ['在路口用铅笔点一个小点。走不通了，就回到最近的小点，换一条没走过的路。',
                  '死路用铅笔轻轻涂掉，下次就不会再走进去。',
                  '从终点倒着走一段，再从起点走一段，找它们能接上的地方。'],
         'stuck': '先别急着画，用手指多探几条路。'},
        {'tab': '中等 · 16×16', 'value': 'L3',
         'look': '迷宫变大了。路会绕来绕去，不一定一直朝着终点走，绕远一点很正常。',
         'tips': ['两头一起找：起点走一段，终点倒着走一段，看哪里能碰上。',
                  '走过的路用铅笔轻轻画，走错了擦掉也容易。',
                  '路口点小点、死路涂掉，这两个办法还是最好用。'],
         'stuck': '休息一下再看。换个方向走，往往就通了。'},
        {'tab': '挑战 · 20×20', 'value': 'L4',
         'look': '最大的迷宫，路很长。别急，一段一段走。',
         'tips': ['分两段找：先找从起点走到迷宫中间的路，再找从中间走到终点的路。',
                  '两头一起找，碰头了就连起来。',
                  '每过一个路口就点个小点，走错了只要退回最近的小点。'],
         'stuck': '答案页有红线答案，只看一小段，接着自己走。'},
    ],
}

ZHIZHI = {
    'page': 'zhizhi.html', 'for': 'f-level', 'title': '数织技巧：先涂一定对的格子',
    'lead': '每一行、每一列前面的数字，告诉你这一行有几块黑格。只涂一定对的格子，一定不涂的打个小叉，图就会慢慢出来。',
    'levels': [
        {'tab': '入门 · 5×5', 'value': 'L1',
         'look': '先看数字 5 和 0。写着 5，这一行 5 格全涂黑；写着 0，一格都不涂，全打叉。',
         'tips': ['数字是「几个黑格连在一起」。「2 1」就是先 2 个连着的黑格，隔开至少 1 格空，再 1 个黑格。',
                  '加起来正好排满一行，也能直接涂：5 格的行写着「3 1」，3 个黑格、1 个空、1 个黑格，正好 5 格。',
                  '确定不涂的格子打个小叉，别和还没想好的格子弄混。'],
         'fig': figure(strip('3 1', '■■■×■'), '5 格写着「3 1」：正好排满'),
         'stuck': '换着看横的和竖的。竖着的那一列，可能已经告诉你答案了。'},
        {'tab': '简单 · 8×8', 'value': 'L2',
         'look': '先把能排满的行和列涂好：数字加上中间的空，正好等于 8 的。',
         'tips': ['挤一挤：8 格的行写着 6。把 6 个黑格靠最左放一次，再靠最右放一次，两次都涂到的中间 4 格，一定是黑的。',
                  '横竖交叉：涂好一格，它也在一列里。看看那一列的数字，常常又能多涂几格。',
                  '一行的黑格都够数了，剩下的格子全打叉。'],
         'fig': figure(strip('靠左', '■■■■■■··') + strip('靠右', '··■■■■■■') + strip('一定涂', '··■■■■··'), '8 格写着「6」：挤一挤，中间 4 格一定涂'),
         'stuck': '找数字最大的那一行，先挤一挤。'},
        {'tab': '中等 · 10×10', 'value': 'L3',
         'look': '还是从大数字开始挤一挤。比如 10 格的行写着 7，第 4 到第 7 格一定涂。',
         'tips': ['好几个数字也能挤。10 格的行写着「4 3」：靠左放、靠右放各摆一遍，同一块黑格两次都盖住的格子才涂。这里是第 3、4 格和第 8 格。',
                  '打了叉的格子也是线索：竖着那一列少了一格能放的地方，可能就能多涂几格。',
                  '画面快出来时，可以猜猜像什么，但还是要按数字检查，别凭感觉涂。'],
         'fig': figure(strip('靠左', '■■■■·■■■··') + strip('靠右', '··■■■■·■■■') + strip('一定涂', '··■■···■··'), '10 格写着「4 3」：同一块两次都盖住的才涂'),
         'stuck': '答案页有起步提示，只看第一条，看完自己接着推。'},
        {'tab': '挑战 · 12×12', 'value': 'L4',
         'look': '格子多了，办法不变：先挤大数字，再横竖交叉。',
         'tips': ['一行一行轮着看：横着推完一遍，再竖着推一遍，来回几轮，空格越来越少。',
                  '边上的格子是好线索：一行最左边那格已经是黑的，第一个数字是 3，就从这格往右连涂 3 格，后面打一个叉。',
                  '推不动的行先放一放，去推别的行，回来时常常就能推了。'],
         'fig': figure(strip('原来', '■???????????') + strip('推出', '■■■×????????'), '第一个数字是 3，最左边已经是黑的'),
         'stuck': '答案页有起步提示，只看第一条，看完自己接着推。'},
    ],
}

ZUOYOU = {
    'page': 'zuoyou.html', 'for': 'f-level', 'title': '分清左右的小窍门：先找拿笔的手',
    'lead': '分不清左右的时候，先动一动拿笔、拿筷子的那只手，那就是右手（左撇子的小朋友反过来）。记住了这只手，别的左右都从它推出来。',
    'levels': [
        {'tab': '入门 · 我的左右', 'value': 'L1',
         'look': '图上的小朋友背对着你，和你朝同一个方向。他的左手就在你的左边，他的右手就在你的右边。',
         'tips': ['先举起你自己拿笔的手，那是右手。图上小朋友同一边的那只手，也是他的右手。',
                  '问脚也一样：你的右脚在哪边，他的右脚就在哪边。'],
         'stuck': '把纸放在桌上，自己站到纸前面，和小朋友朝同一个方向，再比一比。'},
        {'tab': '简单 · 排排队', 'value': 'L2',
         'look': '这一档的左边、右边，都按你看纸的方向说。拿笔的手那边是右边。',
         'tips': ['「从右数第 2 个」：先把手指放在最右边那一个上，数「1」，再往左挪一个，数「2」。',
                  '「挨着」就是紧紧靠在旁边的那一个，中间没有隔着别的东西。',
                  '数「左边有几个」时，不要把它自己数进去。'],
         'stuck': '用手指一个一个点着数，嘴里数出声来。'},
        {'tab': '中等 · 走格子', 'value': 'L3',
         'look': '先用手指按住星星，再照着题目一步一步走，每走一格数一下。',
         'tips': ['向右走，就是往你拿笔的那只手那边走；向上走，就是往纸的上面走。',
                  '走完第一句再走第二句，别一下子跳过去。',
                  '走到的格子是空的，多半是走错了方向，回到星星重新走一遍。'],
         'stuck': '用铅笔轻轻画出走过的路，再检查每一步的方向对不对。'},
        {'tab': '挑战 · 面对面', 'value': 'L4',
         'look': '图上的小朋友面对着你，就像照镜子时对面的人。他的右手在你的左边，正好反过来。',
         'tips': ['想一想：如果你转过身，和他朝同一个方向，你的右手在哪边，他的右手就在哪边。',
                  '记一句话：面对面的时候，他的右手在你的左边，他的左手在你的右边。',
                  '和爸爸妈妈面对面站着，一起举起右手，看看两只右手是不是在斜对面。'],
         'stuck': '真的站起来，转个身比一比，比在脑子里想容易多了。'},
    ],
}

GAMES = [SHUDU, HUOCHAI, MIMA, MIGONG, ZHIZHI, ZUOYOU]


def block(g):
    tabs = ''.join('<button type="button" role="tab" data-guide-tab="%s">%s</button>' % (E(l['value']), E(l['tab'])) for l in g['levels'])
    panels = []
    for l in g['levels']:
        tips = ''.join('<li>%s</li>' % E(t) for t in l['tips'])
        panels.append(
            '<div class="guide-panel" role="tabpanel" data-guide-panel="%s">'
            '<h3>先看哪里</h3><p>%s</p>'
            '<h3>小窍门</h3><ol>%s</ol>%s'
            '<h3>卡住了怎么办</h3><p>%s</p></div>'
            % (E(l['value']), E(l['look']), tips, l.get('fig', ''), E(l['stuck'])))
    return ('<section class="guide" data-guide data-guide-for="%s" aria-labelledby="guide-h">\n'
            '  <h2 id="guide-h">%s</h2>\n'
            '  <p>%s</p>\n%s'
            '  <div class="guide-tabs" role="tablist" aria-label="按难度看">%s</div>\n'
            '  %s\n'
            '</section>' % (g['for'], E(g['title']), E(g['lead']), video(g), tabs, '\n  '.join(panels)))


def video(g):
    if 'video' not in g:
        return ''
    vid, href, text = g['video']
    return '  <div class="guide-video" data-guide-video="%s"><a href="%s">%s</a></div>\n' % (E(vid), E(href), E(text))


MARK = re.compile(r'(<!-- guide -->).*?(<!-- /guide -->)', re.S)
SCRIPT = '<script src="js/guide.js"></script>'


def build(text, g):
    if '<!-- guide -->' not in text:
        # 第一次：放在「常见问题」前面
        anchor = '<h2>常见问题</h2>'
        if text.count(anchor) != 1:
            raise SystemExit('%s 里找不到唯一的「常见问题」' % g['page'])
        text = text.replace(anchor, '<!-- guide -->\n<!-- /guide -->\n          ' + anchor)
    text = MARK.sub(lambda m: m.group(1) + '\n' + block(g) + '\n' + m.group(2), text)
    if 'js/guide.js' not in text:
        text = text.replace('</body>', SCRIPT + '\n</body>', 1)
    return text


def guide_part(text):
    m = MARK.search(text)
    return m.group(0) if m else ''


verify_sudoku()
check = '--check' in sys.argv
stale = []
for g in GAMES:
    path = ROOT / g['page']
    text = path.read_text(encoding='utf-8')
    new = build(text, g)
    if check:
        if guide_part(new) != guide_part(text):
            stale.append(g['page'])
        continue
    path.write_text(new, encoding='utf-8')
    print('✓', g['page'])

if check:
    if stale:
        raise SystemExit('玩法攻略没重新生成：%s —— 跑一遍 python3 tools/guides.py' % '、'.join(stale))
    print('✓ 玩法攻略的例子都核过、页面是最新的')
else:
    subprocess.run(['node', str(ROOT / 'tools' / 'stamp-assets.js')], check=True)
