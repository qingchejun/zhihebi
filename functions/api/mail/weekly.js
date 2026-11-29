/* 每周报告：定时 Worker（workers/weekly-cron）每周一调这里，一次处理一批，返回还剩几个。
   鉴权：Authorization: Bearer <CRON_SECRET>。管理员登录后可以 dry=1 预览（只算不发）。见 server/weekly.js */
import { json, readBody } from '../../../server/http.js'
import { repo } from '../../../server/repo-d1.js'
import { requireSession } from '../../../server/session.js'
import { sendMail } from '../../../server/email.js'
import { runWeekly } from '../../../server/weekly.js'

function sameText(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}

export async function onRequestPost(context) {
  const env = context.env
  const body = await readBody(context.request)
  const auth = context.request.headers.get('authorization') || ''
  const cron = !!env.CRON_SECRET && sameText(auth, 'Bearer ' + env.CRON_SECRET)
  const R = repo(env.DB)
  if (!cron) {
    const s = await requireSession(context)
    const u = s ? await R.userById(s.uid) : null
    if (!u || !u.admin) return json({ ok: false, error: '无权访问。' }, 403)
    if (!body.dry) return json({ ok: false, error: '管理员只能预览（dry）。' }, 403)
  }
  const now = Number(body.now) && !cron ? Number(body.now) : Date.now() /* 预览可以指定日期看哪一周 */
  const r = await runWeekly(R, env, sendMail, now, { limit: body.limit, dry: !!body.dry, uid: body.uid })
  return json(Object.assign({ ok: true }, r))
}
