/**
 * 每天早上 8 点（北京时间）跑一次，由 workers/weekly-cron 调 /api/mail/daily（2026-12-24 方案第 5 节）：
 *   1. 朋友付费满 7 天没退款，给邀请人 +300（一位朋友只算一次）；给过以后又退款的，收回来。
 *   2. 会员（付费、邀请码、积分换的）到期前 7 天发一封提醒。体验到期不发。同一个到期日只发一次，续期后重新算。
 * 可以重复跑：加分靠 UNIQUE(kind, ref)，提醒靠 mail_prefs.expire_sent。没发出去的不记，第二天再试。
 * 测试 tools/check-daily.mjs。
 */
import { PAID_BONUS, COST } from './points-core.js'
import { REFUND_DAYS, fmtDate } from './pay-core.js'
import { unsubToken } from './weekly.js'

const DAY = 86400000
const SITE = 'https://zhihebi.com'
export const REMIND_DAYS = 7

export function expireMail(user, points, now, link) {
  const until = Number(user.full_until)
  const date = fmtDate(until)
  return {
    to: user.email,
    subject: '纸和笔会员 ' + date.replace(/^\d+ 年 /, '') + '到期',
    text: '你好：\n\n纸和笔会员到 ' + date + '，还有 ' + Math.ceil((until - now) / DAY) + ' 天。到期后回到免费版，孩子的练习记录和错题都留着，不会自动扣费。\n\n' +
      '想接着用，现在就可以续，新的一年接在到期日后面：\n' + SITE + '/huiyuan\n\n' +
      '也可以用积分换：满 ' + COST + ' 分换一年，你现在有 ' + points + ' 分。\n' + SITE + '/invite\n\n' +
      '不想再收到期提醒：' + link + '\n\n—— 纸和笔'
  }
}

/* opts：{ limit（这次最多几封，默认 40）, after（上一批最后一个账号编号，接着往下） }。返回 next：还有就给编号，没了是空串 */
export async function runDaily(repo, env, send, now, opts) {
  opts = opts || {}
  const after = String(opts.after || '')
  const limit = Math.max(1, Math.min(200, Number(opts.limit) || 40))
  const out = { rewarded: 0, taken_back: 0, sent: 0, failed: 0, next: '' }
  if (!after) {
    try {
      out.rewarded = await repo.paidReward(PAID_BONUS, now - REFUND_DAYS * DAY, now)
      out.taken_back = await repo.paidTakeBack(now)
    } catch (e) { out.points_error = true; console.error('daily points', e) } /* 积分出错不耽误发提醒 */
  }
  const users = await repo.expiringMembers(now, now + REMIND_DAYS * DAY, after, limit + 1)
  const batch = users.slice(0, limit)
  for (const u of batch) {
    const link = SITE + '/api/mail/off?t=' + encodeURIComponent(await unsubToken(env, u.id, now, 'expire'))
    if (await send(env, expireMail(u, await repo.pointsBalance(u.id), now, link))) {
      await repo.expireMark(u.id, u.full_until)
      out.sent++
    } else out.failed++
  }
  if (users.length > limit) out.next = batch[batch.length - 1].id
  return out
}
