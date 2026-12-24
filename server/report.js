/**
 * 「有错？」（2026-12-24）：登录的账号在任何页面报一处错，站长在后台「报错」页签里核对。
 * 同一处、同一种问题合成一条，按几个人报过排序；标成「已改」或「没问题」后收起，之后又有人报会重新出现。
 * 只存账号、哪一处、什么问题、自己写的一句话，和当时那张纸的内容（js/report.js 去掉了页眉页脚）。删账号时一起删（repo-d1.js deleteUser）。
 * 问题种类的名字和 js/report.js 里的一致（tools/check-report.js 核对）。
 */
import { requireAdmin } from './admin-core.js'

export const KINDS = {
  sound: '读音不对', pinyin: '拼音不对', word: '词语或句子不合适', content: '内容写错了', question: '题目有错', answer: '答案错了',
  unclear: '看不懂', video: '讲解视频有错', look: '显示或打印不对', broken: '点了没反应', other: '其他'
}
export const DAY_MAX = 30
const DAY = 86400000
const BAD = { status: 422, body: { ok: false, error: '请求不对，刷新页面再试一次。' } }

/* 不是字符串一律当空；控制字符去掉（换行留着），超长截断 */
function text(v, max) {
  if (typeof v !== 'string') return ''
  return Array.from(v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim()).slice(0, max).join('')
}

export async function addReport(repo, session, now, body) {
  if (!session) return { status: 401, body: { ok: false, error: '先登录。' } }
  if (!body || typeof body !== 'object') return BAD
  const r = {
    module: text(body.module, 20),
    spot: text(body.spot, 80),
    kind: typeof body.kind === 'string' && Object.hasOwn(KINDS, body.kind) ? body.kind : '',
    word: text(body.word, 20),
    note: text(body.note, 200)
  }
  if (!r.module || !r.kind) return BAD
  if (r.kind === 'other' && !r.note) return { status: 422, body: { ok: false, error: '写一句哪里不对。' } }
  if (!(await repo.counterBump('u:' + session.uid, 'report', Math.floor(now / DAY) * DAY, DAY_MAX))) {
    return { status: 429, body: { ok: false, error: '今天报得够多了，明天再来。' } }
  }
  const c = body.ref && typeof body.ref === 'object' ? body.ref : {}
  const url = text(c.url, 500)
  const ref = {
    url: /^\/(?!\/)/.test(url) ? url : '', /* 只认站内地址，后台要拿它做链接 */
    file: /^[\w-]{1,60}$/.test(c.file) ? c.file : '',
    sheet: text(c.sheet, 20),
    set: text(c.set, 2000),
    text: text(c.text, 4000)
  }
  await repo.reportAdd({ id: crypto.randomUUID(), uid: session.uid, ...r, ref: JSON.stringify(ref), created_at: now })
  return { status: 200, body: { ok: true } }
}

export async function listReports(repo, session) {
  const gate = await requireAdmin(repo, session)
  if (gate) return gate
  const by = new Map()
  for (const x of await repo.reportsOpen()) { /* 新的在前 */
    const key = JSON.stringify([x.module, x.spot, x.kind, x.word])
    let g = by.get(key)
    if (!g) {
      g = { module: x.module, spot: x.spot, kind: x.kind, word: x.word, last: x.created_at, people: 0, items: [] }
      by.set(key, g)
    }
    let ref = {}
    try { ref = JSON.parse(x.ref) || {} } catch (e) { /* 坏记录当没有 */ }
    g.items.push({ email: x.email, note: x.note, at: x.created_at, ref })
  }
  const groups = [...by.values()]
  groups.forEach(g => { g.people = new Set(g.items.map(i => i.email)).size })
  groups.sort((a, b) => b.people - a.people || b.last - a.last)
  return { status: 200, body: { ok: true, groups } }
}

/* 收起一条：只收到 last 为止的，看的时候又新来的不会被一起收掉 */
export async function closeReport(repo, session, now, body) {
  const gate = await requireAdmin(repo, session)
  if (gate) return gate
  const s = v => typeof v === 'string'
  if (!body || !s(body.module) || !s(body.spot) || !s(body.kind) || !s(body.word) || !Number.isFinite(body.last) || !['fixed', 'fine'].includes(body.status)) return BAD
  await repo.reportsClose(body, now)
  return { status: 200, body: { ok: true } }
}
