import { json, readBody } from '../../../../server/http.js'
import { repo } from '../../../../server/repo-d1.js'
import { adminReferrals, adminCancelReferral } from '../../../../server/admin-core.js'
import { requireSession } from '../../../../server/session.js'

/* 后台「邀请」页签：GET 全部邀请和积分；POST {invitee} 取消一笔 */
export async function onRequestGet(context) {
  const r = await adminReferrals(repo(context.env.DB), await requireSession(context), Date.now())
  return json(r.body, r.status, { 'Cache-Control': 'private, no-store' })
}
export async function onRequestPost(context) {
  const r = await adminCancelReferral(repo(context.env.DB), await requireSession(context), Date.now(), await readBody(context.request))
  return json(r.body, r.status)
}
