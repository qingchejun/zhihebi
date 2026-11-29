/**
 * 每周一北京时间 8 点叫一次 https://zhihebi.com/api/mail/weekly，一批一批处理，直到没有剩下的。
 * 真正的活（算报告、发信、记「这周发过」）都在 Pages 那边（server/weekly.js），这里只管到点和循环。
 * 最多叫 40 次（每次 40 个账号，够 1600 个会员）；中途失败下周一前可以手动再跑（同一周不会重发）。
 */
const URL_RUN = 'https://zhihebi.com/api/mail/weekly'

async function run(env) {
  const log = []
  for (let i = 0; i < 40; i++) {
    const r = await fetch(URL_RUN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.CRON_SECRET },
      body: JSON.stringify({ limit: 40 })
    })
    const d = await r.json().catch(() => ({}))
    log.push({ status: r.status, sent: d.sent, skipped: d.skipped, failed: d.failed, remaining: d.remaining })
    if (!r.ok || !d.ok || !d.remaining) break
  }
  console.log('weekly', JSON.stringify(log))
  return log
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(run(env))
  }
}
