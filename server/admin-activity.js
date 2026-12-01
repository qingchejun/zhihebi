/**
 * 后台「谁在用」的统计（2026-12-01 后台改版）。纯函数，tools/check-admin-activity.js 校验。
 *
 * 数据来源只有服务器上能看到的：
 *   1. 纸记录（data 表 sumsum:sheet:v1:*）：登录状态下打印口算、奥数、识字、拼音、复习卷、错题卷时记一条，
 *      带 date（家长电脑上的日期）、printedAt、打分（rating / doneAt）。游戏、写字、知识点卡不记纸。
 *   2. 登录设备（sessions.last_seen，最多一小时写一次）和账号数据最后一次同步（data.updated_at 最大值）。
 * 没登录直接打印的人这里看不到（看 Rybbit 访问统计）。
 */

export const DAY_MS = 86400 * 1000
/* 纸记录是家长电脑同步上来的，任何登录用户都能写：板块名只认这几个，日期只认 YYYY-MM-DD（安全审查 12-01，防后台被塞脚本） */
const MODULES = ['kousuan', 'aoshu', 'shizi', 'pinyin', 'fuxi', 'cuoti', 'shudu', 'huochai', 'mima', 'migong', 'zhizhi']
function cleanModule(m) { return MODULES.indexOf(m) >= 0 ? m : 'other' }
function cleanDate(d) { return typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) ? d : '' }

function parse(row) {
  let rec
  try { rec = JSON.parse(row.value) } catch (e) { return null }
  return rec && typeof rec === 'object' ? rec : null
}

/* 这张纸什么时候打的分（没打分 0）：rating 里各单位的 at 取最大，和 doneAt 比 */
export function markedAt(rec) {
  let t = Number(rec.doneAt) || 0
  if (rec.rating && typeof rec.rating === 'object') {
    for (const k of Object.keys(rec.rating)) {
      const at = Number(rec.rating[k] && rec.rating[k].at) || 0
      if (at > t) t = at
    }
  }
  return t
}

/* 每个账号近 7 / 30 天的打印和打分。rows：{ user_id, value }（已按 updated_at 粗筛过 30 天） */
export function activityByUser(rows, now) {
  const since7 = now - 7 * DAY_MS
  const since30 = now - 30 * DAY_MS
  const out = {}
  for (const row of rows) {
    const rec = parse(row)
    if (!rec) continue
    const u = out[row.user_id] || (out[row.user_id] = { sheets7: 0, sheets30: 0, marked7: 0, days7: new Set(), days30: new Set(), modules30: new Set(), lastPrint: 0, lastAct: 0 })
    /* 时间是家长电脑上的，时钟快了会落在未来：最多算到现在（审查 12-01） */
    const printed = Math.min(Number(rec.printedAt) || 0, now)
    const marked = Math.min(markedAt(rec), now)
    /* 状态看「最近有动静」：只打分、没印新纸也算在用 */
    if (printed >= since30 && printed > u.lastAct) u.lastAct = printed
    if (marked >= since30 && marked > u.lastAct) u.lastAct = marked
    const day = cleanDate(rec.date)
    if (printed >= since30) {
      u.sheets30++
      if (day) u.days30.add(day)
      if (rec.module) u.modules30.add(cleanModule(rec.module))
      if (printed > u.lastPrint) u.lastPrint = printed
    }
    if (printed >= since7) {
      u.sheets7++
      if (day) u.days7.add(day)
    }
    if (marked >= since7) u.marked7++
  }
  const res = {}
  for (const id of Object.keys(out)) {
    const u = out[id]
    res[id] = { sheets7: u.sheets7, sheets30: u.sheets30, marked7: u.marked7, days7: u.days7.size, days30: u.days30.size,
      modules30: Array.from(u.modules30).sort(), lastPrint: u.lastPrint, lastAct: u.lastAct }
  }
  return res
}

/* 一个人的状态：新来（注册 3 天内还没打印）、在用（7 天内打印或打分过）、冷了（7～14 天）、没在用（14 天以上或从没打印）。
   第二个参数传 activityByUser 的 lastAct */
export function userStatus(createdAt, lastPrint, now) {
  if (lastPrint && lastPrint >= now - 7 * DAY_MS) return 'active'
  if (lastPrint && lastPrint >= now - 14 * DAY_MS) return 'cooling'
  if (!lastPrint && createdAt >= now - 3 * DAY_MS) return 'new'
  return 'gone'
}

/* 一个人近 30 天的纸，新的在前：后台点开一个人时看 */
export function sheetList(rows, now) {
  const since30 = now - 30 * DAY_MS
  const list = []
  for (const row of rows) {
    const rec = parse(row)
    if (!rec) continue
    const printed = Number(rec.printedAt) || 0
    if (printed < since30) continue
    const m = markedAt(rec)
    list.push({
      date: cleanDate(rec.date),
      module: cleanModule(rec.module),
      title: String(rec.title || '').slice(0, 60),
      printedAt: printed,
      markedAt: m,
      wrong: Array.isArray(rec.wrong) ? rec.wrong.length : 0,
      skipped: !!rec.skipped
    })
  }
  list.sort(function (a, b) { return b.printedAt - a.printedAt })
  return list.slice(0, 200)
}
