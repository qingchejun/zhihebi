import { json } from '../../../server/http.js'
import { requireSession } from '../../../server/session.js'
import rj1b from '../../../server/shizi-cards/rj1b.js'
import rj2a from '../../../server/shizi-cards/rj2a.js'
import rj2b from '../../../server/shizi-cards/rj2b.js'
import hongen from '../../../server/shizi-cards/hongen.js'

/* 识字卡片会员的几册（2026-12-24）：GET ?book=rj1b&v=内容指纹。一上免费，在 js/shizi-card-data.js 里，不走这里。
   内容由 tools/build-shizi-cards.js 生成。网址带指纹，内容一改网址就变，浏览器自己可以存着 */
const BOOKS = { rj1b, rj2a, rj2b, hongen }
const NO_STORE = { 'Cache-Control': 'no-store' }

export async function onRequestGet(context) {
  const book = new URL(context.request.url).searchParams.get('book') || ''
  if (!Object.prototype.hasOwnProperty.call(BOOKS, book)) return json({ ok: false, error: '没有这一册。' }, 404, NO_STORE)
  const s = await requireSession(context)
  if (!s) return json({ ok: false, error: '请先登录。' }, 401, NO_STORE)
  if (s.plan === 'free') return json({ ok: false, error: '这一册的卡片是会员功能。' }, 403, NO_STORE)
  return new Response(BOOKS[book], {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, max-age=2592000' }
  })
}
