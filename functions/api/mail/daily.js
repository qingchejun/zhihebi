/* 每天一次：付费奖励积分、会员到期提醒。只有定时 Worker（workers/weekly-cron）能调，见 server/daily.js */
import { json, readBody, isCron } from '../../../server/http.js'
import { repo } from '../../../server/repo-d1.js'
import { sendMail } from '../../../server/email.js'
import { runDaily } from '../../../server/daily.js'

export async function onRequestPost(context) {
  if (!isCron(context.request, context.env)) return json({ ok: false, error: '无权访问。' }, 403)
  const body = await readBody(context.request)
  const now = Date.now()
  const R = repo(context.env.DB)
  const r = await runDaily(R, context.env, sendMail, now, { limit: body.limit, after: body.after })
  /* 留个记号：最近一次什么时候跑的（查定时器有没有在跑） */
  await R.limitSet('cron', 'daily', { n: r.sent, ts: now, until: now + 400 * 86400000 })
  return json(Object.assign({ ok: true }, r))
}
