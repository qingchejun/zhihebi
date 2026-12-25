# 拼音 25 课：做到哪了、怎么接着做

细目和定过的事在站长电脑 `~/Movies/练习纸视频/拼音改版/`（拼音25课细目.md 为准）。顺序：先出全部讲义和题库，再统一规划视频。

## 第 1 步（2026-12-25，分支 feat/pinyin-25，没上线）
- 词库 236 → 551（`js/pinyin-words.js`）；音节、字、词对照 `js/pinyin-zi.js`（`tools/build-pinyin-zi.py` 生成）
- 63 个字母的形象、口诀、嘴形、写法：`js/pinyin-letters.js`。纸、教学卡、视频都从这里取
- 第 1～7 课的内容、出题、每日练习机制：`js/pinyin-course.js`；纸样：`js/pinyin-paper.js`、`css/pinyin-paper.css`
- 听力的喇叭：`img/pinyin/audio/`（`tools/build-pinyin-tts.py`，晓晓，539 个）
- 旧进度接过来（老 14 课 → 新 7 课，老错题接着考），闪卡归成 7 课，旧口诀换掉
- 检查：`node tools/check-pinyin-course.js`、`tools/e2e-pinyin-course-browser.py`

## 还没做
- 第 8～25 课：目录里只列名字。「专题」页签先留着，第 8～13 课做好再去掉
- 读的秒数：第 14 课起才用，跟第 14 课一起做
- 视频：登记在 pinyin-course.js 的 VIDEOS（`{ 2: { src, segs: [{ label, at, pts: ['b', 'd'] }] } }`），登记了，打分错了就会给出对应那一小段
- 上线时：写更新记录、首页样张 `img/samples/pinyin.jpg` 换新纸、`welcome.html` 里的拼音样子

## 加新课怎么加
在 `LESSONS` 里加一项，`LAST` 加 1，题型写进 `known / today / start`；出题在 `bank()`，画在 pinyin-paper 的 `inner()`。

## 我定的几处（细目没写死的）
- 小测错 4 题以上当作没学过，第二天自动从「第一次学」开始；家长也能点「没学过，从头学」
- 每日一张里，小测全对的那天下面不用做；「第一次学」不算进 3 天
- ye 归第 5 课（和 ie 一起），第 4 课不出「爷、叶」
- 平翘舌、n l、f h、前后鼻音的对比题前 7 课不出，留给第 9～11 课；第 7 课只比 an ang

## 形象怎么定（2026-12-25 自查后）
单个字母的画要是一样完整的东西，照着字母笔画叠上去描过，对得上才用；不用「球靠着墙」这种两样东西拼的。
做视频时先把画和字母叠在一起看一眼，不像就换。
