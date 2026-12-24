import { json, readBody } from '../../server/http.js'
import { requireSession } from '../../server/session.js'
import { summary, redeemPoints } from '../../server/points-core.js'
import { repo } from '../../server/repo-d1.js'

/* 邀请朋友（/invite）：GET 看积分、推荐码、邀请记录；POST {id} 用 1000 分换一年 */
const PRIVATE = { 'Cache-Control': 'private, no-store' }
export async function onRequestGet(context) {
  const r = await summary(repo(context.env.DB), await requireSession(context), Date.now())
  return json(r.body, r.status, PRIVATE)
}
export async function onRequestPost(context) {
  const r = await redeemPoints(repo(context.env.DB), await requireSession(context), Date.now(), await readBody(context.request))
  return json(r.body, r.status, PRIVATE)
}
