import { readBody, respond } from '../../server/http.js'
import { requireSession } from '../../server/session.js'
import { myVotes, setVote } from '../../server/roadmap.js'
import { repo } from '../../server/repo-d1.js'

/* 路线图「我想要」：GET 查自己点过哪些，POST {item, on} 点或取消（只认 JSON，跨站表单伪造不出来） */
export async function onRequestGet(context) {
  return respond(context, await myVotes(repo(context.env.DB), await requireSession(context)))
}
export async function onRequestPost(context) {
  return respond(context, await setVote(repo(context.env.DB), await requireSession(context), Date.now(), await readBody(context.request)))
}
