import { readBody, respond } from '../../../../server/http.js'
import { repo } from '../../../../server/repo-d1.js'
import { closeReport, listReports } from '../../../../server/report.js'
import { requireSession } from '../../../../server/session.js'

/* 后台「报错」：GET 没处理的，POST {module, spot, kind, word, last, status: fixed|fine} 收起一条 */
export async function onRequestGet(context) {
  return respond(context, await listReports(repo(context.env.DB), await requireSession(context)))
}
export async function onRequestPost(context) {
  return respond(context, await closeReport(repo(context.env.DB), await requireSession(context), Date.now(), await readBody(context.request)))
}
