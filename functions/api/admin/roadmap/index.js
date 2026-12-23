import { respond } from '../../../../server/http.js'
import { repo } from '../../../../server/repo-d1.js'
import { listVotes } from '../../../../server/roadmap.js'
import { requireSession } from '../../../../server/session.js'

export async function onRequestGet(context) {
  return respond(context, await listVotes(repo(context.env.DB), await requireSession(context)))
}
