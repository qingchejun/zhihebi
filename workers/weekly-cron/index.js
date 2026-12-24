/**
 * 每天北京时间 8 点跑一次（00:00 UTC）：
 *   每天：/api/mail/daily（朋友付费的奖励积分、会员到期提醒，server/daily.js）
 *   周一：再叫 /api/mail/weekly（每周报告，server/weekly.js）
 * 是不是周一在这里按 UTC 日期算，不写在 cron 里：Cloudflare 的 cron 里 1 是周日，2026-12-24 前因此一直在周日发。
 * 真正的活和「发过没有」都在 Pages 那边，这里只管到点和循环，一批一批叫到没有剩下的。重复跑不会重发。
 */
const SITE = 'https://zhihebi.com'

/* next(返回的内容) → 下一批要带的参数；没有剩下的返回 null */
async function loop(env, path, next) {
  const log = []
  let more = {}
  for (let i = 0; i < 40 && more; i++) {
    const r = await fetch(SITE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.CRON_SECRET },
      body: JSON.stringify(Object.assign({ limit: 40 }, more))
    })
    const d = await r.json().catch(() => ({}))
    log.push(Object.assign({ status: r.status }, d))
    more = r.ok && d.ok ? next(d) : null
  }
  console.log(path, JSON.stringify(log))
}

async function run(env, time) {
  try {
    await loop(env, '/api/mail/daily', d => d.next ? { after: d.next } : null)
  } catch (e) { console.error('daily', e) } /* 出错不耽误周报 */
  if (new Date(time).getUTCDay() === 1) await loop(env, '/api/mail/weekly', d => d.remaining ? {} : null)
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(run(env, event.scheduledTime))
  }
}
