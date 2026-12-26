/**
 * 使用说明（2026-11 二次改版）：独立的帮助页 help.html，左边目录、右边内容。
 *
 *   - 在 help.html 里（有 #help-page）：把下面的文案渲染成整页，含「备份与恢复」的导出 / 导入按钮。
 *   - 在其他页面：侧栏「使用说明」是个链接，这里把它指向 help.html#<当前板块>；
 *     账号菜单「备份与恢复」跳到 help.html#backup。不再自动弹窗。
 *
 * 文案全是写死的，没有任何用户输入，可以直接进 innerHTML。
 * 备份数据逻辑在 js/backup.js，须先于本文件加载。改了哪个板块的功能，记得回来同步这里的说明。
 */
;(function (root) {
  'use strict'

  var doc = root.document

  /*
   * 2026-11-29 使用说明重写（按侧栏的学科分组）。写法：每节先一句「这是什么」，再编号步骤，
   * 会员多了什么最多一两句（细节集中在「免费和会员」「会员的练习记录」）。价格不写，只链到会员页。
   * 侧栏每个入口在这里都要有一节（SLUG），tools/check-help.js 会核对；上线家长看得见的变化时，这里和更新记录一起改。
   */
  function steps(list) { return '<ol class="help-steps">' + list.map(function (t) { return '<li>' + t + '</li>' }).join('') + '</ol>' }
  function paras(list) { return '<div class="help-list">' + list.map(function (t) { return '<p>' + t + '</p>' }).join('') + '</div>' }
  function lead(t) { return '<p class="help-lead">' + t + '</p>' }
  function member(t) { return '<p class="help-member"><b>会员</b>' + t + '</p>' }
  function go(href, name) { return '<p class="help-go"><a href="' + href + '">打开' + name + '</a></p>' }

  var BACKUP =
    '<div class="help-backup">' +
      '<p>账号已经会自动同步，一般用不到备份。想自己留一份存档，或者在没登录的电脑之间搬数据时，可以用这里导出成一个文件，再在另一边导入。</p>' +
      '<div class="help-backup-btns">' +
        '<button type="button" class="btn" data-bk="export">导出备份</button>' +
        '<button type="button" class="btn" data-bk="import">导入备份</button>' +
        '<input type="file" accept=".json,application/json" hidden />' +
      '</div>' +
      '<div class="help-backup-msg" role="status" hidden></div>' +
    '</div>'

  /* [分组, id, 标题, 内容]；分组为空的接着上一组 */
  var SECTIONS = [
    ['入门', 'start', '开始使用',
      lead('纸和笔给一、二年级的孩子出 A4 练习纸，一页大约五分钟。') +
      paras(['<b>没登录也能用</b>：口算、奥数前五课、「数独」和二年级上、三年级上前三课、数学知识点和数独、火柴、密码、迷宫、数织五个游戏，打开就能出题、打印。注册（免费）后有「今天」页和孩子档案，换电脑进度也跟着走。会员还能打分，后面的纸跟着孩子的错题出。']) +
      steps([
        '<b>填孩子档案</b>：年级、学期、数学课本。第一次打开跟课本有关的页面会问一次，各页都照它出题。',
        '<b>每天先看「今天」</b>：今天要做的纸都出好了，点右上角「打印」一次打完。平时打哪几样，自己在「调整日常清单」里选。',
        '<b>单独打一样</b>：从左边栏进板块，自己调题型和题量。中间的纸就是打出来的样子，右边是设置。想换一批题点「重新生成」，满意就点右上角的「打印」。',
        '<b>打分（会员）</b>：孩子做完，用手机扫纸角的二维码，点出做错的题。下一张纸就照着错题出。'
      ]) + '<p class="help-go" data-guide-again hidden><a href="/?guide=1">重新打开新手引导</a></p>'],
    ['', 'today', '今天',
      lead('每天先到这里：左边是今天要打的纸，右边是清单，点「打印」一次打完。') +
      paras([
        '<b>日常清单</b>：点「调整日常清单」，打开平时要打的，用箭头排先后，每天就是这几样。有几个孩子，每个孩子各有一份清单。奥数综合要开通会员。',
        '<b>份数</b>：点加减改今天打几份，最多 6 份，明天恢复成 1 份。调到 0 就是今天不打，进度不动。',
        '<b>重新生成</b>：只换这一份的题，知识点不变，该复习的照样复习。识字里该复习的字会留着，其余换新。',
        '<b>印答案</b>：在「调整日常清单」里每一样单独勾。答案只印一份，放在最后；拼音听写要念的词也在答案那页。',
        '<b>难度和题量</b>：跟着各板块里的设置走，点纸右上角的「去某某页调设置」可以改。口算在这里固定每页 20 题、每行 2 题。',
        '<b>奥数</b>：出的是学过的课的综合卷，要打某一课到奥数页去打。一课都没学过时先出第 1 课。',
        '清单上面会按情况提醒你：还有纸没打分、口算可以升一级、奥数下一课是哪课、快期中期末了可以打复习卷、「学校学到」三周没改了。'
      ]) + go('/', '今天')],
    ['', 'profile', '孩子档案',
      lead('档案里记着孩子的年级、学期和课本。口算、数学知识点、识字、写字、复习卷都照它出题，设一次就行。') +
      paras([
        '<b>在哪改</b>：左下角点自己的邮箱，选「孩子档案」；各页面课本名字旁边的「改」也能打开。',
        '<b>里面有什么</b>：上面是孩子哪年入学、现在几年级、哪个学期，各科共用。下面数学、语文各一块：数学选人教版或北师大版；语文全国都是统编版，不用选。',
        '<b>不用每年改</b>：入学年份和年级填一个，另一个自动算。每年 9 月 1 日自动升一个年级、换上册，2 月 15 日换下册，各页面的课本跟着换，换的那天「今天」页会提醒你重新选学到哪。学校开学早或晚，手动点一下学期就行，到下一次换学期又按日期走。留级、跳级直接改年级。',
        '<b>学到哪</b>：每科一个，档案里和各页面上都能改，改一处处处都变（口算改了，数学知识点也跟着变）。隔几天跟着学校进度改一下，题才不会超纲或太简单。',
        '<b>几个孩子</b>（会员）：档案最上面点「+ 加孩子」，一个账号最多 3 个。每个孩子有自己的年级课本、纸、打分、错题本、游戏进度，互不影响。有两个以上孩子时，「今天」页顶上和左下角账号菜单都能切换，纸角二维码旁边印着孩子的小名；手机扫码打分会自动记到那张纸的孩子名下，不用先切。每个设备各记各的「现在是谁」，电脑选了二宝，手机不跟着变。不要了的孩子在档案里删除（大宝删不了），删掉的纸和错题找不回来。会员到期后只能用大宝，别的孩子的记录留着，续费后接着用。',
        '没登录时档案存在这台电脑上，登录后跟着账号走。'
      ])],
    ['', 'print', '打印',
      paras([
        '纸张选 <b>A4</b>，缩放选「默认」或 100%。闪卡要选「实际大小」，别选「适合页面」。',
        '在打印窗口的「更多设置」里<b>关掉「页眉和页脚」</b>，纸上就不会印出网址和日期。Safari 在「显示详细信息」里关。',
        '<b>家里没有打印机</b>：存成 PDF 拿去打印店。Chrome、Edge 在「目标打印机」里选「另存为 PDF」；Safari 点打印窗口左下角的「PDF」，选「存储为 PDF」。黑白打印就够。',
        '<b>用手机打印</b>：用 Safari 或手机浏览器打开纸和笔，点「打印」，可以直接连打印机，也可以存成 PDF。微信里打不开打印，先点右上角「···」，选「在浏览器打开」。',
        '<b>答案页</b>：口算勾「附答案页」；奥数在「打印哪几部分」里选讲解页、解析页；复习卷和游戏勾「附答案页」。',
        '<b>几个孩子一起做</b>：在「今天」页把份数加上去；单独打的话，口算、奥数、复习卷和游戏在设置里把「打印份数」调到几份，最多 6 份。题目按人分好，一人一整套，答案页只印一份放在最后。打印窗口里的份数保持 1，在那里改，答案也会跟着印好几份。二维码只印在第 1 份上，扫码打分记的是自己孩子那份。',
        '口算、数独、识字和几个游戏的设置会写进网址：把网址发给别人，打开就是同一张纸。'
      ])],

    ['练习记录', 'mark', '打分',
      lead('打了分，后面的纸才知道孩子哪里不会。注册送的 7 天会员体验也能用；免费版点「打分」会弹出开通说明。') +
      steps([
        '<b>能打分的纸</b>：口算、奥数、识字、拼音、复习卷和错题卷。会员打印的纸角上有二维码（拼音在右上角）。游戏不打分。',
        '<b>打开打分</b>：手机扫二维码（微信扫一扫或相机都行，手机要登录同一个账号）；或者在电脑上点页面顶上的「打分」，数字是还有几张没打。两边打的是同一份。',
        '<b>点出错的</b>：全对就选「全对」；有错就点出做错的题（识字点没认出的字，拼音点卡住的），再点「提交」才算数。',
        '<b>点错了</b>：打分页下面的历史里能「改一下」。识字只能改今天最后打的那一张，因为下一张卷是照着它出的。'
      ]) +
      paras(['提交后等到出现「已存好，可以关了」再关页面，电脑上才看得到这次打分。', '打完以后，错的题第二天再出，做对了隔 3 天再查一次，再对就过关。所有错题都记在错题本里。'])],
    ['', 'cuoti', '错题本',
      lead('打分时点出的错题都记在这里，每道错了几次、过关没有。') +
      paras([
        '数学、语文各一个页签。数学里分口算、奥数、复习卷三块，语文里分识字、拼音、复习卷三块。',
        '<b>印错题卷</b>：口算错题卷每道还跟着「兄弟题」（错了 3 + 9，再出 9 + 3、12 − 9、12 − 3），看孩子是不是真会了；奥数按错过的课换数字出新题；复习卷的错题按题型出练习卷；识字能印错字整页。错题卷也能扫码打分。',
        '口算还会算出最近两周哪类题错得最多，新的纸会多出一些这类题（最多三成，总题数不变）。',
        '每道后面写着什么时候再出。口算每张 20 道里最多放 5 道错题；到期的超过 10 道时放到 8 道，其中 3 道留给等得最久的，消下去再回到 5 道。写「排队中」的，过几天会轮到。写「现在的出题范围出不了」的，印一张错题卷就能练到。',
        '奥数一课里有好几种题型，每种都做对了，这一课才算过关。',
        '点错了，或者孩子其实会、只是粗心：点「不算错」，这道直接过关。',
        '过关的题 30 天后还会再抽查一次，对了才算真会。'
      ]) + go('/cuoti', '错题本')],
    ['', 'fuxi', '复习卷',
      lead('数学、语文的期中、期末复习卷，题型照各地真卷整理，满分 100 分。现在有一年级上册（数学北师大版、人教版，语文统编版）和二年级上册（数学北师大版、人教版，语文统编版）。') +
      steps([
        '先选数学或语文，再选期中或期末。期中各校考的范围不一样，按学校实际考到的单元选。',
        '每种有两套：<b>卷一 · 基础</b>照学校真卷的难度，看会不会；<b>卷二 · 提高</b>题型一样、要多想一步，看牢不牢。可以一起打印。',
        '每次「换一张」题目都不一样，可以附答案页。数学、语文都照孩子档案里的年级和课本出，也能在左边换课本。',
        '二年级数学卷里有「量一量」，线段按真实长度印：打印时选「实际大小」，别选「适合页面」，不然量出来不准。二年级语文卷的阅读用课文原文，写话用课本里的写话题目。',
        '会员做完扫码打分：口算题回到口算的错题复习，别的题按题型记进错题本，能印「错题练习卷」。'
      ]) +
      paras(['<b>二年级应用题</b>：在「出什么卷」里点「应用题」。北师大版、人教版的上下册都有，选学校学到哪个单元，一页 5 道，只出教过的。「练什么」里能单挑一种，比如只练「几倍」「有余数的除法」。答案页有算式、答句，还有一句怎么讲给孩子听。会员点出错题后，下一张先出错过的那种。']) +
      paras(['快考试那几周，「今天」页会提醒一句。']) + go('/fuxi', '复习卷')],
    ['', 'weekly', '每周报告',
      paras([
        '每周一早上 8 点会收到一封邮件：上周练了几张、口算对了多少、哪些题和字新过关了、还要练什么、这周的纸会怎么变。',
        '只发给上周打过分的账号。不想收，点邮件最后的链接就能退订。'
      ])],

    ['数学', 'kousuan', '口算',
      lead('加减乘除口算题，一张 A4，适合每天 5 分钟。') +
      steps([
        '<b>选出题方式</b>（右边最上面）：「按教材」照孩子档案的课本出，再选「学校学到」第几单元，这个单元的题约占六成，之前学过的约占四成；「按难度」跟年级无关，加减、乘法、除法各 1 到 5 级；「我的难度」可以自己挑题型、定范围，存成好几套。',
        '<b>调题量和排版</b>：题目数量、每行几列、纵向或横向都能改。每 10 题一组，中间有虚线，方便分段计时。',
        '<b>横式还是竖式</b>：选「竖式」后，两个数的加减和有余数的除法列成竖式，表内乘除、连加连减照旧横着写，一页 20 道，答案页把竖式填好。二年级学竖式计算时用。',
        '<b>常用选项</b>：「跳过送分题」去掉 7 + 0、5 × 1 这类题；「附答案页」多打一页答案，加减法还能附凑十、破十的提示，给家长讲题用。'
      ]) +
      paras(['按难度出题时，同一级连着两张全对或只错 1 题，「今天」页会提示升一级。']) +
      member('：点过的错题后面会再出，做对了才算会；最近两周错得多的题型会多出一些。') + go('/kousuan', '口算')],
    ['', 'aoshu', '奥数',
      lead('一天一课的思维训练。每课有讲解页、练习题和分步解析，很多课有讲解视频。') +
      steps([
        '<b>选课</b>：左边目录点课名就换到那一课。目录上方的「接着学 →」直接跳到下一课。',
        '<b>先看讲解</b>：有视频的课，在右边最上面播放，点「放大播放」铺满屏幕给孩子看，按空格暂停、再按继续。视频只在屏幕上，不会打印。',
        '<b>推荐这样打印</b>：「打印哪几部分」里讲解页、解析页都勾上。先和孩子一起看讲解页，再让孩子做练习，最后家长对着解析页讲。',
        '<b>标记已学</b>：点课名前面的小圆点或顶上的「标记为已学」。学过几课后，可以「出一张综合复习卷」，把几课混在一起练。勾过混哪几课以后，新标「已学」的课会自动加进去；你亲手去掉的不会再加回来。'
      ]) +
      member('：前五课、「数独」和二年级上、三年级上前三课免费，会员全部 159 课和已有的讲解视频都能用；综合复习卷错题优先：到期要复习的题型换数字先上卷，再按最久没练的轮着出，每课的题型也能单独去掉。') + go('/aoshu', '奥数')],
    ['', 'shuxue-zhishi', '数学知识点',
      lead('数学闪卡：一张卡一个知识点，正面是题和家长念的问题，背面是答案、口诀和方法。剪下对折就能用，不用打分。') +
      steps([
        '课本来自孩子档案；「学校学到」和口算的「按教材」是同一个，只出学到这个单元为止教过的内容。',
        '一、二年级上下册都有，人教版、北师大版各按自己课本的单元排。',
        '选大小：一页 6 张，或一页 4 张大卡。打印时选「实际大小」。'
      ]) +
      member('：免费版能印一年级上册前两个单元；会员每个单元都有，还会按孩子口算的错题挑卡，卡上的例子就用孩子做错的那道题。') + go('/shuxue/zhishi', '数学知识点')],

    ['语文', 'shizi', '识字',
      lead('先用卡片学字，再印一张「今日卷」：20 个字，孩子念、你听。') +
      steps([
        '<b>学字</b>：在「识字」里选一课。孩子先念，再翻过来看答案：听读音、看词语和一句话。点「还不认识」的字，这一轮最后会再出现。一、二年级四册课本都有，一年级上册的 280 个字免费，后面三册和某恩识字是会员功能。默认用孩子档案那一册，也能在「来源」里换。',
        '<b>选字表</b>：到「复习」里选，默认是孩子档案那一学期的统编版课本识字表（也能选某恩识字）。再选「学校学到」哪一课，卷子只考学校教过的字。',
        '<b>打印今日卷</b>：一天一张，生成后字就固定了，切走再回来还是同一张。不想做这张，点「换一张」。',
        '<b>考完打分（会员）</b>：点出没认出的字，再点「提交」。'
      ]) +
      paras([
        '<b>错字卷</b>：把还没认牢的字单独印一张。',
        '<b>错过的字</b>：每个字错过几次、哪一课没掌握，在「复习」右边点开看。',
        '学卡片不算考试：点「认识」或「还不认识」，都不会改动错字和今日卷。'
      ]) +
      member('：没认出的字第二天接着考，认出后隔 3 天再复核一次，两次都认出才过关。错字卷也是会员功能。') + go('/shizi', '识字')],
    ['', 'xiezi', '写字',
      lead('按课本「写字表」一课一张田字格练字纸，注册就能免费用。') +
      steps([
        '选写哪一册、练哪一课。和认字的字表分开选，互不影响。',
        '每个字第一行是范字（红色数字标第几笔从哪下笔）、拼音、几画和笔顺；第二行先描红，再自己写。格子分大格、中格，描红 2 到 4 格。',
        '在屏幕上点范字，会一笔一笔演示怎么写。'
      ]) +
      paras([
        '<b>词语</b>（右边最上面的页签，二年级起）：看拼音写词语，词来自课本书末的「词语表」。可以只出这一课的词，也可以「学过的混着出」（这一课全出，再从前面学过的课里抽，凑满 24 个，点「换一批词」换）。可附答案页。',
        '<b>古诗</b>（二年级起）：课本里要背的诗，课文里的和语文园地「日积月累」里的都在。「背一背」照课本印整首诗，背会了打勾；「填一填」每句空两三个字；「默写」只给题目和作者。默认出学到这一课为止学过的诗，也能单挑一首提前背。'
      ]) + go('/xiezi', '写字')],
    ['', 'pinyin', '拼音',
      lead('每天一张今日卷，约十分钟、16 题左右。学过 3 课以上默认出综合题：前几天错的先考，新学的那课多练几题，其余挑最久没练的，听和写放在最后。另一页「给家长」写着每个字母像什么、嘴怎么摆、听力念什么、答案。') +
      steps([
        '学校里学过的课，在左边目录点圆点标「已学」，再点一下取消；二年级以上默认 13 课字母都学过。想学新课，点右边「学新课」，只管当天，第二天回到综合题。打过一次分的课也算学过，自动加进综合题。',
        '新的一课先做 6 题小测，全对就过了；没全对接着往下做，错的题后面几天会换题再考。想整张再练，从左边目录点那一课。一点没学过，点右边「没学过，从头学」。',
        '<b>打分（会员）</b>：点出错的（要提示、读不出或写错的），没点的算对。词语和「一口气读」拆成一个个音，错哪个点哪个。小测全对，下面没做也没关系。',
        '想自己挑，点左边目录：一共 31 课，一课学一组字母，有摄像头图标的能看讲解视频。没学过，看完视频印「第一次学」；学过一点，直接印「已经学过」，都能换一张新题。第 14～19 课专门分清容易混的（b 和 d、n 和 l、平舌翘舌、前后鼻音、声调）：先做 8 题小测，全对跳过，混哪组练哪组。第 20 课起是读熟练（直接读、读句子、读短文）和用拼音（标调、听写、大写字母、查字典、打字），一课一张练习纸。第 1～3 课免费，后面的课是会员功能。',
        '第 20～25 课读两遍，记下用了几秒，填在右边「读了几秒」，只和自己上一次比。句子和短文有示范，点喇叭就念。'
      ]) +
      member('：错的题第二天换一道同类的再考，隔三天再考一次，两次都对就不再出。免费版的今日卷按顺序一天一课。') + go('/pinyin', '拼音')],
    ['', 'yuwen-zhishi', '语文知识点',
      lead('拼音闪卡：一张卡一个知识点，比如 b 和 d 怎么分、小 ü 摘帽、调号标在哪。正面是孩子要认、要读的，背面是答案、口诀、例词和易错的地方。不用打分。') +
      steps([
        '选「印哪一课」：这一课的卡排在前面，再放前面课里该练的；也能一次印全套。',
        '二年级是统编版上下册的语文闪卡：识字、字词句、日积月累和古诗。孩子档案是二年级就直接出二年级的卡，选学到哪个单元，这个单元的排前面。右边「课本」能切回一年级拼音。',
        '一页 6 张或 4 张大卡。剪下来沿虚线往后折，背面就朝外了。'
      ]) +
      member('：免费版能印拼音第 1～3 课、二年级每册第一单元；会员全都有。') + go('/yuwen/zhishi', '语文知识点')],

    ['游戏', 'games', '游戏通用',
      lead('数独、火柴、密码、迷宫、数织五个游戏打开就能用，不用登录，也不用打分。') +
      steps([
        '右边选难度。纸下面有「玩法攻略」，跟着你选的难度讲先看哪里、卡住了怎么办。',
        '勾「打印时附答案页」，多打一页答案。',
        '「打印份数」选 2 份：同一套题印两张，大人孩子各一张，比谁先做完。最多 6 份，答案页只印一份。'
      ])],
    ['', 'shudu', '数独',
      paras([
        '四宫格、六宫格、九宫格。拖动滑块选给几个提示数，给得越少越难；每一道都保证不用猜。',
        '打开「屏幕上可以直接玩」，就能在屏幕上填。卡住了点「提示」，会填上一格，并说出用的是哪一招；做完点「提交批改」，错的格子会标红。'
      ]) + go('/shudu', '数独')],
    ['', 'huochai', '火柴',
      paras([
        '火柴拼的算式是错的，按提示拿走、添上或移动一根火柴，让它变对。每道题只有一个答案。',
        '五档：拿走一根 → 添上一根 → 挪一挪 → 三个数（像 7+1−4=10，加减号之间挪一根）→ 两位数。'
      ]) + go('/huochai', '火柴')],
    ['', 'migong', '迷宫',
      paras([
        '拿铅笔从「起」画到「终」，每张只有一条通路。',
        '四档：8×8 → 12×12 → 16×16 → 20×20，前两档一页两张。'
      ]) + go('/migong', '迷宫')],
    ['', 'zuoyou', '左右',
      paras([
        '帮孩子分清左右：在方框里勾「左手」「右手」，在图上圈出东西，或者在格子里写个数。题目里说到的东西都配了小图，认字不多也能做。',
        '四档：我的左右（小朋友背对着你）→ 排排队（一排东西从左数第几个）→ 走格子（照着「向右走 2 格」走）→ 面对面（小朋友面对着你，最难）。按页出，一页五分钟左右。'
      ]) + go('/zuoyou', '左右')],

    ['', 'mima', '密码',
      paras([
        '每行是一次猜测，后面的线索告诉你猜对了几个：● 数字对、位置也对；○ 数字对、位置不对；— 这行全错。把不可能的数字划掉，剩下的就是密码。',
        '四档：单色点 → 双色点 → 读题破译（线索变成一句话）→ 大侦探（四位密码）。做完让孩子说说是怎么推出来的。'
      ]) + go('/mima', '密码')],
    ['', 'zhizhi', '数织',
      paras([
        '按网格边上的数字涂格子，涂完是一幅画：左边的数字管这一行，上方的数字管这一列。',
        '四档：5×5 → 8×8 → 10×10 → 12×12。每张题卡右上角有「试玩」，可以先在屏幕上玩一把。'
      ]) + go('/zhizhi', '数织')],
    ['账号与会员', 'account', '登录与同步',
      paras([
        '登录后，练习记录、错题、孩子档案都会自动同步到账号。换一台电脑，登录同一个账号就接着用。',
        '一个账号最多同时在 3 台设备上登录（电脑、手机、平板都算）。在第 4 台登录时，最久没用的那台会自动退出。',
        '<b>改密码、填邀请码、删除账号</b>：左下角点自己的邮箱，选「账号与密码」。删除账号时云端的练习记录会一起删掉，收集哪些信息见<a href="/privacy" target="_blank" rel="noopener">隐私说明</a>。',
        '<b>忘了密码</b>：在登录页点「忘记密码？」，邮箱会收到 6 位验证码。没收到请看一下垃圾邮件箱。',
        '几个家长共用一台电脑时，换人前请先退出登录。'
      ])],
    ['', 'report', '发现有错',
      paras([
        '读音、拼音、题目、答案哪里不对，点页面顶上的「有错？」，选一下是什么问题，提交就行。要先登录。',
        '当时是哪张纸、哪个字会自动带上，不用自己描述。我们核对后会改。'
      ])],
    ['', 'member', '免费和会员',
      lead('免费版能出题、打印；会员还会记住孩子哪里不会，后面的纸跟着错题出。') +
      '<table class="help-table"><thead><tr><th></th><th>免费版</th><th>会员</th></tr></thead><tbody>' +
        '<tr><td>出题打印</td><td>口算、写字、复习卷、五个游戏全部；奥数前五课、「数独」和二年级上、三年级上前三课；识字每日一卷、拼音今日卷；闪卡前几个单元（课）</td><td>全部板块、全部内容，含已有的讲解视频</td></tr>' +
        '<tr><td>打分，按错题出题</td><td>没有</td><td>有</td></tr>' +
        '<tr><td>错题本、每周报告</td><td>没有</td><td>有</td></tr>' +
        '<tr><td>几个孩子</td><td>1 个</td><td>最多 3 个</td></tr>' +
        '<tr><td>换设备同步</td><td>有</td><td>有</td></tr>' +
      '</tbody></table>' +
      paras([
        '注册就送 7 天会员体验。到期后回到免费版，孩子的记录和错题都留着。',
        '开通会员可以付费，也可以填朋友给的邀请码（一个码一年），或者邀请朋友来换。到期前 7 天会发邮件提醒，不会自动扣费。价格、开通方式和逐个板块的对照，见<a href="/huiyuan">会员页</a>。'
      ])],
    ['', 'invite', '邀请朋友',
      paras([
        '左下角点自己的邮箱，选「邀请朋友」，把那段话复制发给朋友。朋友注册后有 2 天打印过练习纸，你得 200 分，朋友一共有 14 天会员。',
        '这位朋友后来付费开通，满 7 天没退款，你再得 300 分。1000 分换一年会员，接在原来的到期日后面。积分、朋友用了几天，都在<a href="/invite">邀请朋友</a>页看。',
        '收到朋友的推荐码：注册时填，或者注册后 7 天内在「账号与密码」里补填。'
      ])],
    ['', 'backup', '备份与恢复', BACKUP],

    ['其他', 'faq', '常见问题',
      paras([
        '<b>打出来的纸上下有网址和日期？</b>打印时关掉「页眉和页脚」，见上面的「打印」。',
        '<b>点「打分」弹出开通说明？</b>打分是会员功能，见「免费和会员」。',
        '<b>手机扫二维码要登录？</b>手机要登录和电脑同一个账号，第一次扫会先让你登录。',
        '<b>题太难或太简单？</b>口算可以改「学校学到」，或换成「按难度」选一档；游戏在右边换难度。',
        '<b>网慢时打开的页面没有更新？</b>网站会把打开过的页面存在浏览器里。网慢的时候，2 到 3 秒内先显示上次的页面，后台再悄悄换成新的，下次打开就是最新的。登录状态有变化会自动刷新。'
      ])],
    ['', 'changelog', '更新记录', null]
  ]

  /* 整节都是会员功能的，标题旁标「会员」（2026-12-01 站长定）；免费能用一部分的板块不标，用 member() 写会员多了什么 */
  var MEMBER_ONLY = ['mark', 'cuoti', 'weekly']
  /* 侧栏入口 → 这里的哪一节（侧栏「使用说明」链接跳过去用） */
  var SLUG = { '今天': 'today', '错题本': 'cuoti', '复习卷': 'fuxi', '口算': 'kousuan', '奥数': 'aoshu', '数学知识点': 'shuxue-zhishi',
    '识字': 'shizi', '写字': 'xiezi', '拼音': 'pinyin', '语文知识点': 'yuwen-zhishi',
    '数独': 'shudu', '火柴': 'huochai', '密码': 'mima', '迷宫': 'migong', '数织': 'zhizhi', '左右': 'zuoyou', '会员': 'member' }

  function currentModuleName() {
    var a = doc.querySelector('.rail-link.active')
    return a ? (a.getAttribute('data-module') || '') : ''
  }

  /* 更新记录：数据在 js/changelog.js，新的在前 */
  function changelogHtml() {
    var log = (root.SumSum && root.SumSum.changelog && root.SumSum.changelog.list) || []
    if (!log.length) return '<p>暂无。</p>'
    function esc(t) {
      return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] })
    }
    return '<p>接下来准备做什么，看<a href="/roadmap">路线图</a>。</p><div class="help-log">' + log.map(function (e) {
      var d = e.date.split('-')
      return '<div class="help-log-day"><time datetime="' + esc(e.date) + '">' + d[0] + ' 年 ' + (+d[1]) + ' 月 ' + (+d[2]) + ' 日</time>' +
        '<div class="help-list">' + e.items.map(function (t) { return '<p>' + esc(t) + '</p>' }).join('') + '</div></div>'
    }).join('') + '</div>'
  }

  /* 识字卡片用的真人录音（缺的词是合成的，也写明）：许可要求署名、写明改动。对方允许放在「关于」一类的页面，卡片上就不写了 */
  var CREDITS = '<p class="help-credits">识字卡片的读音来自 <a href="https://github.com/hugolpz/audio-cmn/" target="_blank" rel="noopener">Audio-CMN</a>（2015），' +
    '作者 Chen Wang、Yue Tan、Nicolas Vion、Hugo Pierre Lopez，按 <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans" target="_blank" rel="noopener">CC BY-SA 4.0</a> 使用，音量做过调整。没有真人录音的词是电脑合成的声音。' +
    '手机上识字卡片和识字、写字卷面的楷体是 文鼎PL简中楷（AR PL KaitiM GB，© 1994–1999 文鼎科技），按 <a href="/fonts/ARPHICPL.TXT" target="_blank" rel="noopener">Arphic Public License</a> 使用，只留了用到的字。</p>'

  function renderPage(host) {
    var toc = []
    var nav = ''
    var secs = SECTIONS.map(function (x) {
      if (x[0]) nav += (nav ? '</ol>' : '') + '<p>' + x[0] + '</p><ol>'
      nav += '<li><a href="#' + x[1] + '" data-toc="' + x[1] + '">' + x[2] + '</a></li>'
      toc.push([x[1], x[2]])
      var body = x[3] === null ? changelogHtml() : x[3]
      return (x[0] ? '<h2 class="help-group">' + x[0] + '</h2>' : '') + '<section id="' + x[1] + '"><h3>' + x[2] + (MEMBER_ONLY.indexOf(x[1]) >= 0 ? '<span class="help-vip">会员</span>' : '') + '</h3>' + body + '</section>'
    })
    host.innerHTML = '<nav class="help-toc" aria-label="目录">' + nav + '</ol></nav>' +
      '<article class="help-article">' + secs.join('') + CREDITS + '</article>'
    /* 新手引导在「今天」页，登录了才有 */
    var again = host.querySelector('[data-guide-again]')
    if (again) again.hidden = !root.__SUMSUM_PLAN
    /* 从新手引导点过来的：页头放一个回去的按钮，接着做下一步 */
    var head = doc.querySelector('.work-head')
    if (head && root.__SUMSUM_PLAN && /[?&]guide=1\b/.test(root.location.search)) {
      head.insertAdjacentHTML('beforeend', '<span class="work-grow"></span><a class="btn btn-primary" data-guide-return href="/">回到新手引导</a>')
    }
    wireBackup(host.querySelector('.help-backup'))

    /* 目录高亮跟着读到的那一节走 */
    var links = host.querySelectorAll('[data-toc]')
    function mark(id) {
      links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-toc') === id) })
    }
    if ('IntersectionObserver' in root) {
      var io = new root.IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) mark(e.target.id) })
      }, { root: host.closest('.help-scroll'), rootMargin: '0px 0px -70% 0px' })
      host.querySelectorAll('.help-article > section').forEach(function (sec) { io.observe(sec) })
    }
    /* 滚到底时最后一节可能够不着上沿，直接高亮最后一项 */
    var scroller = host.closest('.help-scroll')
    if (scroller) scroller.addEventListener('scroll', function () {
      if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4) mark(toc[toc.length - 1][0])
    })
    mark((root.location.hash || '#start').slice(1))
    if (root.location.hash) {
      var target = doc.getElementById(root.location.hash.slice(1))
      if (target) target.scrollIntoView()
    }
  }

  function build() {
    var page = doc.getElementById('help-page')
    if (page) renderPage(page)
    var helpLink = doc.querySelector('a[data-help]')
    var slug = SLUG[currentModuleName()]
    if (helpLink && slug) helpLink.href = '/help#' + slug
    var backupBtn = doc.querySelector('[data-backup]')
    if (backupBtn && !page) backupBtn.addEventListener('click', function () { root.location.href = 'help.html#backup' })
    if (backupBtn && page) backupBtn.addEventListener('click', function () {
      var b = doc.getElementById('backup')
      if (b) b.scrollIntoView({ behavior: 'smooth' })
    })
  }

  /* ---------- 备份 / 搬家（数据逻辑在 js/backup.js，这里只管按钮和提示） ---------- */

  function stamp() {
    var d = new Date()
    var p = function (n) {
      return (n < 10 ? '0' : '') + n
    }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '-' +
      p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds())
  }

  function wireBackup(box) {
    var B = root.SumSum && root.SumSum.backup
    if (!B) {
      box.hidden = true
      return
    }
    var msg = box.querySelector('.help-backup-msg')
    var file = box.querySelector('input[type=file]')
    var pending = null

    /* 所有文字都是写死的文案或 describe() 拼出来的固定句式，数字来自 JSON，不含文件里的原始字符串 */
    function say(html, kind) {
      msg.innerHTML = html
      msg.className = 'help-backup-msg' + (kind ? ' is-' + kind : '')
      msg.hidden = false
    }

    function list(lines) {
      return lines.map(function (t) { return '<p>' + t + '</p>' }).join('')
    }

    function doExport() {
      var pack
      try {
        pack = B.collect(root.localStorage)
      } catch (e) {
        return say('这个浏览器不允许读取本地数据（可能是无痕模式），没法导出。', 'bad')
      }
      if (!Object.keys(pack.data).length) {
        return say('这个浏览器上还没有可以备份的进度。', 'bad')
      }
      var name = '纸和笔备份-' + stamp() + '.json'
      var url = URL.createObjectURL(new Blob([JSON.stringify(pack)], { type: 'application/json' }))
      var a = doc.createElement('a')
      a.href = url
      a.download = name
      doc.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(function () { URL.revokeObjectURL(url) }, 1000)
      say('已下载 <b>' + name + '</b>，里面有：' + list(B.describe(pack.data)) +
        '到另一台电脑上，打开「使用说明 → 备份与恢复」点「导入备份」选这个文件。', 'ok')
    }

    function confirmImport(r) {
      pending = r
      say('备份里有：' + list(B.describe(r.data)) +
        '导入后，这个浏览器上<b>同样的这几项会被备份里的替换掉</b>。' +
        '<div class="help-backup-btns">' +
          '<button type="button" class="btn btn-primary" data-bk="confirm">确认导入</button>' +
          '<button type="button" class="btn" data-bk="cancel">取消</button>' +
        '</div>')
    }

    function doImport() {
      if (!pending) return
      try {
        B.apply(root.localStorage, pending.data)
      } catch (e) {
        pending = null
        return say('这个浏览器不允许写入本地数据（可能是无痕模式），导入没有成功。', 'bad')
      }
      /* 导入是用户的明确意图：给导入的键盖「现在」，云同步会把它们当最新推上去 */
      if (root.SumSum && root.SumSum.store) root.SumSum.store.noteImport(pending.data)
      pending = null
      say('导入成功，页面马上刷新。', 'ok')
      /* 各板块只在页面加载时读一次存储，刷新一下才能看到导入的进度 */
      setTimeout(function () { root.location.reload() }, 900)
    }

    file.addEventListener('change', function () {
      var f = file.files && file.files[0]
      file.value = '' // 同一个文件再选一次也要触发 change
      if (!f) return
      var reader = new FileReader()
      reader.onload = function () {
        var r = B.parse(String(reader.result))
        if (r.ok) confirmImport(r)
        else say(r.error, 'bad')
      }
      reader.onerror = function () { say('文件读不出来，请重新选一次。', 'bad') }
      reader.readAsText(f)
    })

    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-bk]')
      if (!b) return
      var act = b.getAttribute('data-bk')
      if (act === 'export') doExport()
      else if (act === 'import') file.click()
      else if (act === 'confirm') doImport()
      else if (act === 'cancel') {
        pending = null
        msg.hidden = true
      }
    })
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', build)
  else build()
})(window)
