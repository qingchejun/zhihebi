import { json } from '../../../../server/http.js'
import { repo } from '../../../../server/repo-d1.js'
import { userSheets } from '../../../../server/admin-core.js'
import { requireSession } from '../../../../server/session.js'

/* 后台点开一个人：近 30 天的纸（2026-12-01）。GET ?id=<账号> */
export async function onRequestGet(context) {
  const id = new URL(context.request.url).searchParams.get('id') || ''
  const r = await userSheets(repo(context.env.DB), await requireSession(context), Date.now(), id)
  return json(r.body, r.status, { 'Cache-Control': 'private, no-store' }) /* 家长的数据：不许任何缓存（安全审查 12-01） */
}
