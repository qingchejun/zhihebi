# 拼音 25 课：做到哪了、怎么接着做

细目和定过的事在站长电脑 `~/Movies/练习纸视频/拼音改版/`（拼音25课细目.md 为准）。顺序：先出全部讲义和题库，再统一规划视频。

## 第 1 步（2026-12-25，12-25 已上线）
- 词库 236 → 551（`js/pinyin-words.js`）；音节、字、词对照 `js/pinyin-zi.js`（`tools/build-pinyin-zi.py` 生成）
- 63 个字母的形象、口诀、嘴形、写法：`js/pinyin-letters.js`。纸、教学卡、视频都从这里取
- 第 1～7 课的内容、出题、每日练习机制：`js/pinyin-course.js`；纸样：`js/pinyin-paper.js`、`css/pinyin-paper.css`
- 听力的喇叭：`img/pinyin/audio/`（`tools/build-pinyin-tts.py`，晓晓，539 个）
- 旧进度接过来（老 14 课 → 新 7 课，老错题接着考），闪卡归成 7 课，旧口诀换掉
- 检查：`node tools/check-pinyin-course.js`、`tools/e2e-pinyin-course-browser.py`

## 第 2 步（2026-12-25，12-25 已上线）

- 第 8～13 课「分清楚」的内容在 `js/pinyin-fen.js`（怎么分、混合词、自编绕口令），出题和流程在 `js/pinyin-course.js`
- 流程：每课先做 8 题小测，全对就过；错在哪组，第二天起一天练一组；错 2 题以内算分清；最多练 3 天，错题照样留着考
- 网址：`?ke=9&paper=quiz`、`?ke=9&paper=group&g=nl`。免费版第 3 课起都锁；免费版今日卷到第 8 课起按日期轮一组
- iu / ui 没有几个能配对的音，成对读和听力直接比后半边（iú、uí）；er 拿同声调的 ei 来比
- u ü、ie ei、iu ui 三组能用的字词少，组卷比别的组少 3～4 题
- 「专题」页签只剩整体认读、书写规则、词句应用三类；别的已进课程，老网址还能打开

## 第 3 步（2026-12-25，12-25 已上线）：25 课的讲义和题库齐了

- 第 14～25 课：每课教什么、出什么题在 `js/pinyin-du.js`；句子 56 句、谜语 12 条、短文 24 篇和词表在 `tools/pinyin-src/*.txt`（全是自己写的），改完跑 `python3 tools/build-pinyin-du.py --show` 生成 `js/pinyin-du-data.js`，拼音要通读一遍
- 流程：一课一张练习纸，错 2 题以内就过；错得多第二天换一张，最多 3 天。第 19 课两篇短文，每日一张里一天一篇
- 网址：`?ke=14&paper=sheet`
- 读的秒数（第 14～19 课）：右栏「读了几秒」，存在 `sumsum:pinyin:mark:v1:<卷号>:_sec`，不算打过分（mark-panel.js 里跳过下划线开头的）
- 句子、谜语、短文、听写句有示范录音：`sen-N`、`rid-N`、`sto-p-N`、`sto-h-N`、`dic-N`。**N 是在表里排第几，往 txt 中间插句子会对错号，新的加在末尾，改了句子要删掉那个 mp3 重录**
- 「专题」页签去掉了，老网址（?topic=）还能打开；会员页、使用说明里的「专题」字样也改了

## 视频（2026-12-25 起）

规划在站长电脑「拼音改版/拼音视频规划.md」：19 课 25 条，分段的课一段一条。
- 登记在 `js/pinyin-videos.js`，页面右栏自动出现；免费的（第 1、2 课）同时加进 `functions/v/[[path]].js` 的 FREE_VIDEO_IDS，`tools/check-video.js` 核对
- **叫法（站长 2026-12-25 定）**：不说「第 2 课上 / 下」「第 1 段」。课号还是 25 课，一课有几条视频时直接用字母叫：「第 2 课 b p m f」「第 2 课 d t n l」。文件编号 py02a、py02b 只在代码里用
- 做好的：py01、py02a（b p m f）、py02b（d t n l）、py03a（g k h）。下一条 py03b（j q x）
- 三拼：`blend3()` 看一遍、`turn3()` 自己拼，手点一下亮一个点；中间的音绿色。`{g!}` 是念得快、后面不留空，用在「越点越快」
- 嘴形：d t n l 用正面嘴加舌尖（tip / drop / dropair / nose / sides）；g k h 舌根看不见，用侧面剖开的脸（back / backopen / backair / breath）
- 讲解里的多音字和奥数共用 `tts.py` 的 POLY 表；声调只量带声的部分，t k h 开头的气流不会再误报
- 上线：先从 origin/main 建 `publish/<id>`，只加一个素材提交（`_publish/<id>.mp4`、`.jpg`），workflow 只传素材、不动 main；传完再推登记的提交
- 首页样张、更新记录已经改好

## 加新课怎么加
在 `LESSONS` 里加一项，`LAST` 加 1，题型写进 `known / today / start`；出题在 `bank()`，画在 pinyin-paper 的 `inner()`（第 14 课起是 `duInner()`）。

## 我定的几处（细目没写死的）
- 小测错 4 题以上当作没学过，第二天自动从「第一次学」开始；家长也能点「没学过，从头学」
- 每日一张里，小测全对的那天下面不用做；「第一次学」不算进 3 天
- ye 归第 5 课（和 ie 一起），第 4 课不出「爷、叶」
- 平翘舌、n l、f h、前后鼻音的对比题前 7 课不出，留给第 9～11 课；第 7 课只比 an ang

## 形象怎么定（2026-12-25 自查后）
单个字母的画要是一样完整的东西，照着字母笔画叠上去描过，对得上才用；不用「球靠着墙」这种两样东西拼的。
做视频时先把画和字母叠在一起看一眼，不像就换。
