# 拼音综合卷：实施步骤

Spec：`docs/superpowers/specs/2026-12-26-pinyin-mix-design.md`。主会话直接做，不派子代理。每步先写检查、看它失败，再改代码。

接口（各步共用）
- `know = { v: 1, on: { 课号: 日期或 '' }, off: { 课号: 日期 }, asked, grade }`，存在 `sumsum:pinyin:learned:v1`（grade 不存，读的时候从孩子档案取）；`pinyinStorage.read()` 返回 `{ sheets, marks, know }`，`saveKnow(know)` 存。
- `C.course(sheets, marks, date, know)`：`lessons[i]` 多 `learned`（算不算学过）、`since`（哪天学的）、`known`（家长或年级说学过）；结果多 `newest`（7 天内新学的课号或 null）。
- `C.daily(date, sheets, marks, { know, want: 'new', by: 'passed' })`：学过 3 课以上默认 `stage: 'mix'`。`by: 'passed'` 是按「过没过」往下走，学过不到 3 课时内部就用它。
- `C.remind(date, sheets, marks, know)` → `null | { kind: 'full' | 'weak' | 'next', lesson, text }`。

1. **出题**（`js/pinyin-course.js`，检查加在 `tools/check-pinyin-course.js`）：学过怎么算、mix、不推进过关、redraw、提醒。
2. **存取和今天页**（`js/pinyin-storage.js`、`js/today-core.js`，检查加在 `tools/check-today.js`）：两边出同一张；当天已存的不换。
3. **纸**（`js/pinyin-paper.js`）：标签「综合」、给家长那页的「错了怎么办」。
4. **拼音页**（`js/pinyin-main.js`、`css/topic-nav.css`）：圆点、两个按钮、学到哪了、提醒；浏览器检查 `tools/e2e-pinyin-mix-browser.py`。
5. **文字和收尾**：`js/help.js`、`js/changelog.js`、`tools/stamp-assets.js`、`tools/derive_pages.py`，跑全部相关检查。

最容易出事的几种情况，都要有检查
1. 当天那张已经打印，网站更新或点圆点后被换掉。
2. 家长取消「已学」，以前的过关记录又把它加回来。
3. 第 20 课以后，综合卷打分被误算成「练过一天」。
4. 错题全是听写，把纸撑爆或排不下。
5. 二年级孩子没有任何拼音记录。
