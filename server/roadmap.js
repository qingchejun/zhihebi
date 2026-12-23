/**
 * 路线图「我想要」（roadmap.html，2026-12-23）：登录的账号对每个功能点一次，能取消。
 * 票数不给家长看，只在后台概览里显示。加减功能：改这里的 ITEMS 和 roadmap.html（tools/check-roadmap.js 核对两边一致）。
 * 功能上线后从两边一起删掉就行，表里的旧记录留着不碍事。
 */
import { requireAdmin } from './admin-core.js'

export const ITEMS = [
  { id: 'english', name: '英语单词' },
  { id: 'aoshu-video', name: '奥数讲解视频' },
  { id: 'shizi-card', name: '识字卡片' },
  { id: 'fuxi-b', name: '一、二年级下册复习卷' },
  { id: 'grade3', name: '三年级' },
  { id: 'grade4-6', name: '四到六年级' },
  { id: 'forum', name: '会员论坛' },
  { id: 'photo', name: '错题拍照' },
  { id: 'summary', name: '练习总结' }
]
const LOGIN = { status: 401, body: { ok: false, error: '先登录。' } }

/* 名单外的旧记录（功能已上线、已从页面拿掉）不返回 */
async function mine(repo, uid) {
  const got = await repo.roadmapOf(uid)
  return { status: 200, body: { ok: true, items: ITEMS.map(x => x.id).filter(id => got.includes(id)) } }
}

export async function myVotes(repo, session) {
  return session ? mine(repo, session.uid) : LOGIN
}

export async function setVote(repo, session, now, body) {
  if (!session) return LOGIN
  if (!body || typeof body.on !== 'boolean' || !ITEMS.some(x => x.id === body.item)) {
    return { status: 422, body: { ok: false, error: '请求不对，刷新页面再试一次。' } }
  }
  if (body.on) await repo.roadmapAdd(session.uid, body.item, now)
  else await repo.roadmapRemove(session.uid, body.item)
  return mine(repo, session.uid)
}

export async function listVotes(repo, session) {
  const gate = await requireAdmin(repo, session)
  if (gate) return gate
  const rows = await repo.roadmapAll()
  return {
    status: 200,
    body: {
      ok: true,
      items: ITEMS.map(x => ({ id: x.id, name: x.name, users: rows.filter(r => r.item === x.id).map(r => ({ id: r.uid, email: r.email })) }))
    }
  }
}
