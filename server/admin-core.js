/**
 * 后台（用户、邀请码、订单）管理端：纯逻辑 + 传入 repo，不碰 fetch/Response。
 * functions/api/admin/* 只做 HTTP 翻译；可测部分 node 直跑（tools/check-invite-core.js）。
 * 门槛 = requireSession 之后再查 users.admin（页面挡体验，这里挡安全）。
 */
import { GUIDE_FROM } from './auth-core.js'
import { guideByUser, activityByUser, userStatus, sheetList, videoByUser, videoViews, videoList } from './admin-activity.js'
import { listReferrals, cancelReferral } from './points-core.js'

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' /* 31 字符：去 I/L/O/0/1 */

function genCode() {
  const b = new Uint8Array(8)
  crypto.getRandomValues(b)
  return [...b].map(x => CODE_ALPHABET[x % CODE_ALPHABET.length]).join('')
}

export async function requireAdmin(repo, session) {
  if (!session) return { status: 401, body: { ok: false, error: '先登录。' } }
  const user = await repo.userById(session.uid)
  if (!user || !user.admin) return { status: 403, body: { ok: false, error: '无权访问。' } }
  return null
}

function fmt(v) {
  return {
    id: v.id, code: v.code, note: v.note,
    state: v.revoked_at ? 'revoked' : v.activated_at ? 'activated' : v.claimed_by ? 'claimed' : 'unused',
    created_at: v.created_at, revoked_at: v.revoked_at || null,
    claimed_at: v.claimed_at || null, claimed_email: v.claimed_email || null,
    claimed_banned: !!v.claimed_banned,
    activated_at: v.activated_at || null,
    days: v.days == null ? 365 : v.days /* 0 = 永久 */
  }
}

/* 每个账号近 7 天登记了几张纸（扫码登记的纸记录 sumsum:sheet:v1:*，打分或登记时间在 7 天内）。
   路线图里的「熟人家庭坚持度」就看这一列 */
const WEEK_MS = 7 * 86400 * 1000
async function markedByUser(repo, now) {
  const out = {}
  if (!repo.sheetRowsSince) return out
  const since = now - WEEK_MS
  for (const row of await repo.sheetRowsSince(since)) {
    let rec
    try { rec = JSON.parse(row.value) } catch (e) { continue }
    if (!rec || typeof rec !== 'object') continue
    let t = Number(rec.doneAt) || 0
    if (rec.rating && typeof rec.rating === 'object') {
      for (const k of Object.keys(rec.rating)) {
        const at = Number(rec.rating[k] && rec.rating[k].at) || 0
        if (at > t) t = at
      }
    }
    if (t >= since) out[row.user_id] = (out[row.user_id] || 0) + 1
  }
  return out
}

export async function listInvites(repo, session, now) {
  const gate = await requireAdmin(repo, session)
  if (gate) return gate
  const marked = await markedByUser(repo, now || Date.now())
  const invites = (await repo.invitesList()).map(function (v) {
    return Object.assign(fmt(v), { marked7d: (v.claimed_by && marked[v.claimed_by]) || 0 })
  })
  return { status: 200, body: { ok: true, invites: invites } }
}

export async function createInvites(repo, session, now, body) {
  const gate = await requireAdmin(repo, session)
  if (gate) return gate
  const note = String((body && body.note) || '').slice(0, 100)
  const count = Math.max(1, Math.min(20, parseInt(body && body.count, 10) || 1))
  const made = []
  for (let i = 0; i < count; i++) {
    for (let t = 0; t < 10; t++) { /* UNIQUE 撞了就重生成（31^8 空间，防御性） */
      const code = genCode()
      if (await repo.inviteGetByCode(code)) continue
      const v = { id: crypto.randomUUID(), code: code, note: note, created_at: now }
      await repo.inviteInsert(v)
      made.push(v)
      break
    }
  }
  return { status: 200, body: { ok: true, invites: made.map(fmt) } }
}

export async function revokeInvite(repo, session, now, body) {
  const gate = await requireAdmin(repo, session)
  if (gate) return gate
  const id = (body && body.id) || ''
  if (!id) return { status: 422, body: { ok: false, error: '缺少邀请码 id。' } }
  const inv = await repo.inviteGetById(id)
  if (!inv) return { status: 404, body: { ok: false, error: '没有这张码。' } }
  await repo.inviteRevoke(id, now)
  return { status: 200, body: { ok: true } }
}

export async function setNote(repo, session, now, body) {
  const gate = await requireAdmin(repo, session)
  if (gate) return gate
  const id = (body && body.id) || ''
  const note = String((body && body.note) || '').slice(0, 100)
  if (!id) return { status: 422, body: { ok: false, error: '缺少邀请码 id。' } }
  const inv = await repo.inviteGetById(id)
  if (!inv) return { status: 404, body: { ok: false, error: '没有这张码。' } }
  await repo.inviteSetNote(id, note)
  return { status: 200, body: { ok: true } }
}

/* 停用/恢复的是「这张码换来的账号」，不是码本身；登录/验证/重设/登录态全被 auth-core 的 banned 门槛挡住 */
export async function setBan(repo, session, now, body) {
  const gate = await requireAdmin(repo, session)
  if (gate) return gate
  const id = (body && body.id) || ''
  if (!id) return { status: 422, body: { ok: false, error: '缺少邀请码 id。' } }
  const inv = await repo.inviteGetById(id)
  if (!inv) return { status: 404, body: { ok: false, error: '没有这张码。' } }
  if (!inv.claimed_by) return { status: 422, body: { ok: false, error: '这张码还没人用，没有账号可停。' } }
  await repo.setBanned(inv.claimed_by, body && body.banned ? 1 : 0)
  return { status: 200, body: { ok: true } }
}

/* ---- 账号（2026-11-24 放开注册）：统计 + 列表 + 手动设免费版 / 会员 ---- */
const DAY_MS = 86400 * 1000
/* 账号列表 + 每人用得怎么样（2026-12-01 后台改版，统计口径见 server/admin-activity.js） */
export async function listUsers(repo, session, now) {
  const gate = await requireAdmin(repo, session)
  if (gate) return gate
  now = now || Date.now()
  const rows = await repo.usersList()
  const act = activityByUser(repo.sheetRowsSince ? await repo.sheetRowsSince(now - 30 * DAY_MS) : [], now)
  const seen = toMap(repo.lastSeenAll ? await repo.lastSeenAll() : [])
  const synced = toMap(repo.lastDataAll ? await repo.lastDataAll() : [])
  const paid = new Set(repo.paidUids ? await repo.paidUids() : [])
  const redeemed = new Set(repo.redeemedUids ? await repo.redeemedUids() : []) /* 用邀请积分换过一年的 */
  const vrows = repo.videoRows ? await repo.videoRows() : []
  const vids = videoByUser(vrows, now)
  const sheets = {} /* 近 30 天打过纸、打过分的：引导状态没同步上来时补上 */
  Object.keys(act).forEach(function (id) { sheets[id] = { printed: act[id].sheets30 > 0, rated: act[id].marked30 > 0 } })
  const guide = guideByUser(repo.guideRows ? await repo.guideRows() : [], sheets)
  const users = rows.map(function (u) {
    const free = u.plan === 'free'
    const until = Number(u.full_until) || 0
    /* 一年会员（付费、2026-12-24 起的邀请码）和 7 天体验都写 full_until：付过钱、用过码的算会员 */
    const yearly = free && (!!u.invite_id || paid.has(u.id) || redeemed.has(u.id))
    const a = act[u.id] || { sheets7: 0, sheets30: 0, marked7: 0, days7: 0, days30: 0, modules30: [], lastPrint: 0, lastAct: 0 }
    return {
      id: u.id, email: u.email, plan: free ? 'free' : 'full',
      /* trial = 7 天体验中，ended = 体验已结束；member = 一年会员没到期，lapsed = 一年会员已到期 */
      full_until: until, trial: free && !yearly && until > now, ended: free && !yearly && until > 0 && until <= now,
      member: yearly && until > now, lapsed: yearly && until > 0 && until <= now,
      marked7d: a.marked7,
      verified: !!u.verified, banned: !!u.banned, admin: !!u.admin,
      invited: !!u.invite_id, invite_note: u.invite_id ? String(u.invite_note || '') : '', paid: paid.has(u.id),
      created_at: u.created_at,
      /* 最近一次有动静：登录设备的最后打开时间和数据同步时间取晚的（11-24 前登录的老设备没有 last_seen） */
      last_active: Math.max(seen[u.id] || 0, synced[u.id] || 0),
      sheets7: a.sheets7, days7: a.days7, sheets30: a.sheets30, days30: a.days30, modules30: a.modules30, last_print: a.lastPrint,
      /* 新手引导上线后注册的才有；老账号是 null */
      guide: Number(u.created_at) >= GUIDE_FROM ? guide[u.id] || { profile: false, printed: false, rated: false, skip: [], off: false } : null,
      status: userStatus(u.created_at, a.lastAct, now),
      /* 奥数讲解视频（2026-12-01）：看过几个、看完几个、近 7 天看过几个 */
      videos: vids[u.id] || { watched: 0, done: 0, watched7: 0, plays: 0, lastWatch: 0 }
    }
  })
  const ok = users.filter(function (u) { return u.verified })
  const stats = {
    total: ok.length,
    free: ok.filter(function (u) { return u.plan === 'free' && !u.member }).length,
    full: ok.filter(function (u) { return u.plan === 'full' || u.member }).length,
    new1d: ok.filter(function (u) { return u.created_at >= now - DAY_MS }).length,
    new7d: ok.filter(function (u) { return u.created_at >= now - 7 * DAY_MS }).length,
    unverified: users.length - ok.length,
    trial: ok.filter(function (u) { return u.trial }).length,
    ended: ok.filter(function (u) { return u.ended }).length,
    /* 体验结束后近 7 天还在打分的：4 月决定要不要继续投入时看这个数 */
    endedActive: ok.filter(function (u) { return u.ended && u.marked7d > 0 }).length
  }
  const admins = new Set(rows.filter(function (u) { return u.admin }).map(function (u) { return u.id }))
  return { status: 200, body: { ok: true, now: now, stats: stats, users: users, videoViews: videoViews(vrows, now, admins) } }
}

/* 后台点开一个人：近 30 天的纸（只给板块、标题、时间、打分，不给题目内容） */
export async function userSheets(repo, session, now, id) {
  const gate = await requireAdmin(repo, session)
  if (gate) return gate
  now = now || Date.now()
  id = String(id || '')
  if (!id) return { status: 422, body: { ok: false, error: '缺少账号。' } }
  const user = await repo.userById(id)
  if (!user) return { status: 404, body: { ok: false, error: '没有这个账号。' } }
  const rows = repo.sheetRowsOf ? await repo.sheetRowsOf(id, now - 30 * DAY_MS) : []
  const vrows = repo.videoRowsOf ? await repo.videoRowsOf(id) : []
  return { status: 200, body: { ok: true, sheets: sheetList(rows, now), videos: videoList(vrows, now) } }
}

function toMap(list) {
  const m = {}
  for (const x of list) m[x.uid] = Number(x.t) || 0
  return m
}

/* ---- 邀请积分（server/points-core.js） ---- */
export async function adminReferrals(repo, session, now) {
  const gate = await requireAdmin(repo, session)
  if (gate) return gate
  return { status: 200, body: Object.assign({ ok: true }, await listReferrals(repo, now)) }
}
export async function adminCancelReferral(repo, session, now, body) {
  const gate = await requireAdmin(repo, session)
  if (gate) return gate
  return cancelReferral(repo, now, body)
}

export async function setUserPlan(repo, session, now, body) {
  const gate = await requireAdmin(repo, session)
  if (gate) return gate
  const id = (body && body.id) || ''
  const plan = body && body.plan === 'free' ? 'free' : body && body.plan === 'full' ? 'full' : ''
  if (!id || !plan) return { status: 422, body: { ok: false, error: '缺少账号或版本。' } }
  const user = await repo.userById(id)
  if (!user) return { status: 404, body: { ok: false, error: '没有这个账号。' } }
  await repo.setPlan(id, plan)
  /* 改回免费版就是不给会员了：7 天体验 / 年卡的到期日一起清掉（审查 11-27） */
  if (plan === 'free' && repo.setFullUntil) await repo.setFullUntil(id, 0)
  return { status: 200, body: { ok: true } }
}
