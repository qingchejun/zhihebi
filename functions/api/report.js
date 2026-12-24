import { readBody, respond } from '../../server/http.js'
import { requireSession } from '../../server/session.js'
import { addReport } from '../../server/report.js'
import { repo } from '../../server/repo-d1.js'

/* 「有错？」：登录的账号报一处错 */
export async function onRequestPost(context) {
  return respond(context, await addReport(repo(context.env.DB), await requireSession(context), Date.now(), await readBody(context.request)))
}
