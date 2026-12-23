# 识字页改版 实施计划

> 方案：docs/superpowers/specs/2026-12-23-shizi-redesign-design.md（2026-12-23 站长同意）。分支 feat/shizi-redesign，主会话自己按顺序做。

**目标**：/shizi 改成「识字 / 复习」两个页签。识字 = 卡片；复习 = 今日卷 + 错字卷。
**结构**：卡片内容由 JSON 生成；一轮怎么排队、从哪课开始、进哪个页签都是纯函数；识字的显示单独一个脚本，和 shizi-main 只通过 setView 相连。

## 接口（各步共用）
- `SumSum.shiziCardData[册][字] = { r: [[拼音, 录音名|'', [[词, 词拼音, 1|0], …]], …], s?: [拆字…], t: 一句话 }`
- 录音：`img/shizi/audio/<音节+声调>.mp3`、`img/shizi/audio/w-<十六进制字码，用 - 连>.mp3`
- `SumSum.shiziCardCore`：`start(chars)`、`current(r)`、`flip(r)`、`answer(r, ok)`、`left(r)`、`wrongGroup(marks, cards)`、
  `startLesson(lessons, at, learned)`、`nextLesson(lessons, i)`、`doneKey(book, i)`、`AT_KEY`、`wordFile(w)`、`pickView({search, hash, embed, width, paperKeys})`
- `SumSum.shiziCard`：`init({ setView, settings })`、`show(group)`、`hide()`、`wrongCount()`

## 步骤
- [x] 1. 数据和录音：tools/shizi-cards/rj1a.json、tools/build-shizi-cards.js（--audio 重做录音，--check 对得上没有）
- [x] 2. tools/check-shizi-card.js 先写、跑失败 → js/shizi-card-core.js → 通过
- [x] 3. shizi-settings：week 不再是可选模式；week / perWeek / unit 读得进、不进网址（先改 check-shizi）
- [x] 4. shizi.html 结构 + shizi-main 去周卷、加页签 + derive_pages 去掉写字页用不上的部分
- [x] 5. js/shizi-card.js + css/shizi-card.css
- [x] 6. 文案：会员页、说明（含录音署名）、锁、条款、账号弹窗
- [x] 7. 浏览器测试 tools/e2e-shizi-card-browser.py；改 e2e-free-browser；跑全部相关测试；各宽度截图看
- [ ] 8. 复审，提交，本机给站长试。上线、更新记录、路线图等站长点头
