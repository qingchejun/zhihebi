/**
 * 邀请积分（2026-12-24 站长定，docs/superpowers/specs/2026-12-24-invite-year-points-design.md 第 4 节）。
 * 纯逻辑 + 传入 repo；SQL 在 server/repo-d1.js；测试 tools/check-points.js（真 SQLite）。
 *
 *   朋友带推荐码注册 → referrals 记一行 pending → 验证邮箱 → 14 天内有 2 天打印或打过分 → 邀请人 +200。
 *   朋友后来付费、满 7 天没退款 → 再 +300，一位朋友只算一次。
 *   1000 分换 365 天会员（永久会员换到的是一张一年的邀请码）。只算直接邀请，积分不过期。
 */
export const PER_FRIEND = 200
export const PAID_BONUS = 300 /* 朋友付费满 7 天没退款，再得（server/daily.js 每天算） */
export const NEED_DAYS = 2
export const USE_WITHIN_DAYS = 14
export const FRIEND_TRIAL_DAYS = 14
export const COST = 1000
export const GRANT_DAYS = 365
export const MAX_PER_YEAR = 2
export const BIND_WITHIN_DAYS = 7
export const BIND_BONUS_DAYS = 7

const DAY = 86400 * 1000
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' /* 和邀请码同一套：去掉 I L O 0 1 */
const LINK = 'https://zhihebi.com/?r='

/* 推荐码规整；不是 6 位合法字符返回空串 */
export function normRef(s) {
  const c = typeof s === 'string' ? s.toUpperCase().replace(/[^A-Z0-9]/g, '') : ''
  return /^[A-HJKMNP-Z2-9]{6}$/.test(c) ? c : ''
}

export function randomCode(n) {
  const b = new Uint8Array(n)
  crypto.getRandomValues(b)
  return [...b].map(x => ALPHABET[x % ALPHABET.length]).join('')
}

/* 北京日期：哪天用过按服务器收到的时间算，不看电脑上的日期 */
export function bjDay(now) {
  return new Date(now + 8 * 3600 * 1000).toISOString().slice(0, 10)
}

export function maskEmail(e) {
  const s = String(e || '')
  const at = s.lastIndexOf('@')
  if (at < 1) return '***'
  return s.slice(0, at > 2 ? 2 : 1) + '***' + s.slice(at)
}

/* 推荐码 → 邀请人账号；没有这个码、账号停用或没验证过返回 null */
export async function inviterOf(repo, code) {
  const c = normRef(code)
  if (!c || !repo.refcodeGet) return null
  const row = await repo.refcodeGet(c)
  const u = row ? await repo.userById(row.uid) : null
  return u && u.verified && !u.banned ? u : null
}

/* 注册时记下是谁邀请的。o = { inviter, seen（这个浏览器登录过的账号编号）, again（邮箱以前验证过账号）, sameEmail } */
export async function startReferral(repo, user, now, o) {
  if (!o.inviter || o.inviter.id === user.id) return
  const reason = (o.seen || []).includes(o.inviter.id) ? 'browser' : o.sameEmail ? 'email' : o.again ? 'again' : ''
  await repo.refPut({ invitee: user.id, inviter: o.inviter.id, created_at: now, status: reason ? 'rejected' : 'pending', reason: reason })
}

/* 收到这个账号的纸记录：记下今天用过；满两天就到账。返回要发给邀请人的信（没有就 null） */
export async function noteUse(repo, uid, now) {
  const r = await repo.refGet(uid)
  if (!r || r.status !== 'pending' || !r.verified_at) return null
  if (now > r.verified_at + USE_WITHIN_DAYS * DAY) { await repo.refExpire(r.inviter, now - USE_WITHIN_DAYS * DAY, now); return null }
  const day = bjDay(now)
  if (!r.day1) { await repo.refDay1(uid, day); return null }
  if (r.day1 === day) return null
  if (!(await repo.refCredit(uid, r.inviter, day, PER_FRIEND, now))) return null
  const inviter = await repo.userById(r.inviter)
  if (!inviter) return null
  const n = await repo.pointsBalance(inviter.id)
  const friend = await repo.userById(uid)
  const forever = inviter.plan !== 'free'
  const goal = forever ? '一张一年的邀请码' : '一年会员'
  return {
    to: inviter.email, subject: '纸和笔 · 朋友用起来了，' + PER_FRIEND + ' 分到账',
    text: '你邀请的朋友（' + maskEmail(friend && friend.email) + '）已经用了 ' + NEED_DAYS + ' 天，' + PER_FRIEND + ' 分到账。\n' +
      '现在一共有 ' + n + ' 分，' + (n >= COST ? '可以换' + goal + '了，到这里兑换：' : '再有 ' + (COST - n) + ' 分就能换' + goal + '。看邀请记录：') +
      '\nhttps://zhihebi.com/invite'
  }
}

/* 注册后 7 天内补填推荐码（账号页同一个输入框）：加 7 天体验。code 已经核对过，inviter 是邀请人账号 */
export async function bindReferral(repo, user, inviter, now, seen, facts) {
  const fail = (status, error) => ({ status: status, body: { ok: false, error: error } })
  if (inviter.id === user.id) return fail(422, '这是你自己的推荐码，发给朋友用的。')
  if (await repo.refGet(user.id)) return fail(409, '你已经填过推荐码了，一个账号只能填一次。')
  /* 邀请人要比自己先注册：老账号不能补填，两个人也不能互相填 */
  if (now - user.created_at > BIND_WITHIN_DAYS * DAY || inviter.created_at >= user.created_at) return fail(409, '推荐码要在注册后 ' + BIND_WITHIN_DAYS + ' 天内填，这个账号填不了了。')
  const reason = (seen || []).includes(inviter.id) ? 'browser' : facts.sameEmail ? 'email' : facts.again ? 'again' : ''
  /* 没领过体验的（删号重来）不加天数 */
  const days = user.plan === 'free' && Number(user.full_until) > 0 ? BIND_BONUS_DAYS : 0
  if (!(await repo.refBind({ invitee: user.id, inviter: inviter.id, created_at: now, status: reason ? 'rejected' : 'pending', reason: reason }, days, now))) {
    return fail(409, '你已经填过推荐码了，一个账号只能填一次。')
  }
  return { status: 200, days: days }
}

async function who(repo, session) {
  if (!session) return null
  const u = await repo.userById(session.uid)
  return u && u.pwver === session.pwver && !u.banned && u.verified ? u : null
}
const LOGIN = { status: 401, body: { ok: false, error: '先登录。' } }

async function myCode(repo, uid, now) {
  for (let i = 0; i < 10; i++) {
    const row = await repo.refcodeOf(uid)
    if (row) return row.code
    await repo.refcodeInsert(uid, randomCode(6), now) /* 撞码、同时打开两页都只会插进一条，回头再读 */
  }
  throw new Error('refcode')
}

/* 邀请页要的全部内容 */
export async function summary(repo, session, now) {
  const u = await who(repo, session)
  if (!u) return LOGIN
  await repo.refExpire(u.id, now - USE_WITHIN_DAYS * DAY, now)
  const code = await myCode(repo, u.id, now)
  const friends = (await repo.refsBy(u.id)).map(r => ({
    mail: r.email ? maskEmail(r.email) : '已注销的账号',
    days: (r.day1 ? 1 : 0) + (r.day2 ? 1 : 0),
    /* 为什么没算不写出来，免得教人绕 */
    state: r.status === 'credited' ? 'credited' : r.status !== 'pending' ? 'no' : r.verified_at ? 'pending' : 'unverified',
    bonus: r.bonus ? PAID_BONUS : 0,
    until: r.status === 'pending' && r.verified_at ? r.verified_at + USE_WITHIN_DAYS * DAY : 0
  }))
  const log = (await repo.pointsLog(u.id)).map(p => ({ at: p.created_at, kind: p.kind, delta: p.delta, days: p.days, code: p.code || '', used: !!p.claimed_by, revoked: !!p.revoked_at }))
  const recent = log.filter(x => x.kind === 'redeem' && x.at > now - 365 * DAY).sort((a, b) => a.at - b.at)
  return {
    status: 200, body: {
      ok: true, code: code, link: LINK + code, points: await repo.pointsBalance(u.id), cost: COST, per: PER_FRIEND, paid_bonus: PAID_BONUS,
      forever: u.plan !== 'free', full_until: u.plan === 'free' ? Number(u.full_until) || 0 : 0,
      /* 一年里换满 2 次了：最早哪天能再换 */
      next_at: recent.length >= MAX_PER_YEAR ? recent[recent.length - MAX_PER_YEAR].at + 365 * DAY : 0,
      friends: friends, log: log
    }
  }
}

/* 兑换。body.id 是页面生成的编号：网断了重试、连点两下，同一个编号只换一次 */
export async function redeemPoints(repo, session, now, body) {
  const u = await who(repo, session)
  if (!u) return LOGIN
  const id = String((body && body.id) || '')
  if (!/^[0-9a-f-]{32,36}$/.test(id)) return { status: 422, body: { ok: false, error: '刷新页面再试一次。' } }
  const ref = u.id + ':' + id
  const forever = u.plan !== 'free'
  if (!(await repo.pointsByRef('redeem', ref))) {
    let code = ''
    if (forever) do { code = randomCode(8) } while (await repo.inviteGetByCode(code))
    const done = await repo.pointsRedeem({ id: crypto.randomUUID(), uid: u.id, ref: ref, cost: COST, days: GRANT_DAYS, code: code,
      forever: forever, max: MAX_PER_YEAR, since: now - 365 * DAY, now: now })
    /* 没换成：可能是同一个编号的另一个请求刚换成，再看一眼 */
    if (!done && !(await repo.pointsByRef('redeem', ref))) {
      const n = await repo.pointsBalance(u.id)
      return { status: 409, body: { ok: false, error: n < COST ? '积分不够，还差 ' + (COST - n) + ' 分。' : '一年里最多换 ' + MAX_PER_YEAR + ' 次，这次先留着，积分不会过期。' } }
    }
  }
  return summary(repo, session, now)
}

/* ---- 后台 ---- */
export async function listReferrals(repo, now) {
  await repo.refExpire(null, now - USE_WITHIN_DAYS * DAY, now)
  const rows = await repo.refsAll()
  const paid = new Set(await repo.paidUids())
  const refs = rows.map(r => ({
    invitee: r.invitee, friend: r.friend || '', inviter: r.inviter, by: r.by_email || '', created_at: r.created_at,
    verified: !!r.verified_at, days: (r.day1 ? 1 : 0) + (r.day2 ? 1 : 0), status: r.status, reason: r.reason, paid: paid.has(r.invitee), bonus: r.bonus ? PAID_BONUS : 0
  }))
  const totals = await repo.pointsTotals()
  return {
    funnel: { signed: refs.length, verified: refs.filter(r => r.verified).length, used: refs.filter(r => r.days > 0).length,
      credited: refs.filter(r => r.status === 'credited').length, paid: refs.filter(r => r.paid).length },
    people: totals.map(t => ({ uid: t.uid, email: t.email || '', points: t.points, days: t.days, friends: refs.filter(r => r.inviter === t.uid).length })),
    open: totals.reduce((s, t) => s + Math.max(0, t.points), 0), days: totals.reduce((s, t) => s + t.days, 0), refs: refs
  }
}

export async function cancelReferral(repo, now, body) {
  const id = String((body && body.invitee) || '')
  if (!id || !(await repo.refCancel(id, PER_FRIEND, now))) return { status: 409, body: { ok: false, error: '这一笔已经取消过，或者本来就没算。' } }
  return { status: 200, body: { ok: true } }
}
