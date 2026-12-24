/* 每天一次的事（server/daily.js、workers/weekly-cron）：付费奖励、退款收回、到期提醒、退订、定时器哪天叫什么。真 SQLite，node 直跑。 */
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { repo as makeRepo } from '../server/repo-d1.js'
import { runDaily } from '../server/daily.js'
import { summary, cancelReferral, listReferrals } from '../server/points-core.js'
import { unsubToken, readUnsubToken } from '../server/weekly.js'
import { isCron } from '../server/http.js'
import * as off from '../functions/api/mail/off.js'
import * as daily from '../functions/api/mail/daily.js'
import worker from '../workers/weekly-cron/index.js'

let bad = 0
const check = (name, ok, extra) => { if (!ok) bad++; console.log(ok ? '✓' : '✗', name, ok || extra === undefined ? '' : JSON.stringify(extra)) }
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8')
const DAY = 86400000
const T = Date.parse('2027-03-01T00:00:00Z')
const ENV = { SESSION_SECRET: 'k', CRON_SECRET: 'cron-secret' }

const db = new DatabaseSync(':memory:')
db.exec(read('../server/schema.sql'))
const stmt = (sql, args) => ({
  bind: (...a) => stmt(sql, a),
  _run: () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
  async run() { return this._run() },
  async first() { return db.prepare(sql).get(...args) || null },
  async all() { return { results: db.prepare(sql).all(...args) } }
})
const DB = {
  prepare: sql => stmt(sql, []),
  async batch(l) { db.exec('BEGIN'); try { const o = l.map(s => s._run()); db.exec('COMMIT'); return o } catch (e) { db.exec('ROLLBACK'); throw e } }
}
const R = makeRepo(DB)
const user = (id, until, o) => db.prepare('INSERT INTO users(id,email,pw_hash,pw_salt,verified,created_at,plan,full_until,banned) VALUES(?,?,?,?,?,?,?,?,?)')
  .run(id, id + '@x.test', '', '', (o && o.unverified) ? 0 : 1, 1, (o && o.plan) || 'free', until || 0, (o && o.banned) ? 1 : 0)
let n = 0
const order = (uid, status, paid) => { const id = 'o' + (++n); db.prepare('INSERT INTO orders(id,uid,email,amount,currency,days,status,created_at,paid_at) VALUES(?,?,?,1990,?,365,?,?,?)').run(id, uid, '', 'CNY', status, paid, paid); return id }
const refer = (invitee, inviter, status) => db.prepare('INSERT INTO referrals(invitee,inviter,created_at,verified_at,status) VALUES(?,?,1,1,?)').run(invitee, inviter, status || 'credited')
const invite = uid => db.prepare('INSERT INTO invites(id,code,created_at,claimed_by,claimed_at,activated_at) VALUES(?,?,1,?,1,1)').run('i-' + uid, 'C-' + uid, uid)
let mails = []
const send = async (e, m) => { mails.push(m); return true }
const run = (t, o, s) => { mails = []; return runDaily(R, ENV, s || send, t, o) }
const bal = uid => R.pointsBalance(uid)

/* ---- 付费奖励 ---- */
user('a'); user('f1'); user('f2'); user('f3'); user('f4')
refer('f1', 'a'); refer('f2', 'a', 'pending'); refer('f3', 'a', 'rejected'); refer('f4', 'a')
const o1 = order('f1', 'paid', T); order('f2', 'paid', T); order('f3', 'paid', T); order('f4', 'pending', T)
await run(T + 6 * DAY)
check('付费不满 7 天：先不给', await bal('a') === 0)
let r = await run(T + 7 * DAY)
check('满 7 天：+300；没到账、不算的、没付成的都不给', r.rewarded === 1 && await bal('a') === 300, r)
r = await run(T + 7 * DAY)
check('同一天重跑：不重复给', r.rewarded === 0 && await bal('a') === 300)
order('f1', 'paid', T + DAY); await run(T + 20 * DAY)
check('同一位朋友又付一次：只算一次', await bal('a') === 300)
db.exec("UPDATE referrals SET status='credited' WHERE invitee='f2'")
await run(T + 21 * DAY)
check('先付费、后到账：到账后补给', await bal('a') === 600)
const ses = { uid: 'a', pwver: 1 }
let s = (await summary(R, ses, T + 21 * DAY)).body
check('邀请页：朋友那行带付费奖励，不混进兑换记录', s.friends.filter(f => f.bonus === 300).length === 2 && !s.log.length && s.paid_bonus === 300, s)

/* ---- 退款、取消、删号 ---- */
db.prepare("UPDATE orders SET status='refunded' WHERE id=?").run(o1)
r = await run(T + 22 * DAY)
check('退了一单、另一单还在：不收回', r.taken_back === 0 && await bal('a') === 600)
db.exec("UPDATE orders SET status='refunded' WHERE uid='f1'")
r = await run(T + 23 * DAY); await run(T + 24 * DAY)
s = (await summary(R, ses, T + 24 * DAY)).body
check('都退了：收回 300，只收一次，邀请页写出来', r.taken_back === 1 && await bal('a') === 300 && s.log.length === 1 && s.log[0].kind === 'paid-cancel' && s.friends.filter(f => f.bonus).length === 1, s)
order('f1', 'paid', T); await run(T + 25 * DAY)
check('退款后再买：不再给', await bal('a') === 300)
db.exec("INSERT INTO points(id,uid,delta,kind,ref,created_at) VALUES('x2','a',200,'invite','f2',1)")
await cancelReferral(R, T, { invitee: 'f2' })
await run(T + 26 * DAY)
check('站长取消：200 和 300 一起扣，之后不再给', await bal('a') === 0, await bal('a'))
check('后台看得到还有没有付费奖励', (await listReferrals(R, T)).refs.every(x => x.bonus === 0))
user('g'); refer('g', 'a'); order('g', 'paid', T); await run(T + 27 * DAY)
await R.deleteUser('g'); await run(T + 28 * DAY)
check('付过费的朋友删号：分留着，不误收', await bal('a') === 300)
user('ban', 0, { banned: 1 }); user('h'); refer('h', 'ban'); order('h', 'paid', T); await run(T + 27 * DAY)
check('停用的邀请人：不给', await bal('ban') === 0)

/* ---- 到期提醒 ---- */
const E = T + 100 * DAY
user('m-code', E); invite('m-code')
user('m-pay', E + 3600000); order('m-pay', 'paid', T)
user('m-pts', E); db.exec("INSERT INTO points(id,uid,delta,kind,ref,created_at) VALUES('x3','m-pts',-1000,'redeem','m',1),('x4','m-pts',1400,'invite','m',1)")
user('t-trial', E); user('m-forever', E, { plan: 'full' }); invite('m-forever')
user('m-refund', E); order('m-refund', 'refunded', T)
user('m-ban', E, { banned: 1 }); invite('m-ban')
r = await run(E - 7 * DAY - 1)
check('还有 7 天多：不发', r.sent === 0, mails.map(m => m.to))
r = await run(E - 7 * DAY + 3600000)
check('还有 7 天：付费、邀请码、积分换的都发；体验、永久、退款、停用的不发', mails.map(m => m.to).sort().join() === 'm-code@x.test,m-pay@x.test,m-pts@x.test', mails.map(m => m.to))
const m = mails.find(x => x.to.startsWith('m-pts'))
check('信里有到期日、还有几天、现有积分、续费和退订链接', /2027 年 6 月 9 日，还有 7 天/.test(m.text) && /现在有 400 分/.test(m.text) && /zhihebi\.com\/huiyuan/.test(m.text) && /mail\/off\?t=/.test(m.text) && m.subject === '纸和笔会员 6 月 9 日到期', m)
await run(E - 6 * DAY)
check('第二天不重发', !mails.length)
db.prepare("UPDATE users SET full_until=? WHERE id='m-code'").run(E + 365 * DAY)
await run(E - 5 * DAY); const none = mails.length
await run(E + 360 * DAY)
check('续期后：现在不发，下一次快到期再发', none === 0 && mails.map(x => x.to).join() === 'm-code@x.test', mails.map(x => x.to))
await run(E + DAY)
check('已经到期的不发', !mails.length)

/* 发不出去、分批 */
const E2 = E + 1000 * DAY
for (const id of ['b1', 'b2', 'b3']) { user(id, E2); invite(id) }
r = await run(E2 - DAY, {}, async () => false)
check('没发出去：不记，第二天再试', r.failed === 3 && (await run(E2 - DAY / 2, { limit: 2 })).sent === 2 && mails.length === 2)
db.exec("UPDATE mail_prefs SET expire_sent=0 WHERE uid LIKE 'b%'")
r = await run(E2 - DAY, { limit: 2 }, async () => false)
const r2 = await run(E2 - DAY, { limit: 2, after: r.next })
check('分批：从上一批后面接着，发失败的不会卡住', r.next === 'b2' && r2.next === '' && mails.map(x => x.to).join() === 'b3@x.test', [r, r2])
const broke = Object.assign({}, R, { paidReward: async () => { throw new Error('x') } })
const err = console.error; console.error = () => {}
r = await runDaily(broke, ENV, send, E2 - DAY, {}); console.error = err
check('积分那步出错：提醒照发，返回里标出来', r.points_error && r.sent === 2, r)

/* ---- 退订 ---- */
const tk = await unsubToken(ENV, 'b1', Date.now(), 'expire')
const wk = await unsubToken(ENV, 'b1', Date.now())
check('两种退订链接不通用', await readUnsubToken(ENV, tk, Date.now()) === null && await readUnsubToken(ENV, tk, Date.now(), 'expire') === 'b1' && await readUnsubToken(ENV, wk, Date.now(), 'expire') === null)
const env = Object.assign({ DB }, ENV)
const post = body => off.onRequestPost({ env, request: new Request('http://x/api/mail/off', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) })
const pg = async t => (await off.onRequestGet({ env, request: new Request('http://x/api/mail/off?t=' + encodeURIComponent(t)) })).text()
check('退订页写的是哪一种', /不再收到期提醒/.test(await pg(tk)) && /不再收每周报告/.test(await pg(wk)) && /不再收每周报告/.test(await pg('坏的')))
db.exec("UPDATE mail_prefs SET expire_sent=0")
await post({ t: tk, on: false }); await run(E2 - DAY)
const row = db.prepare("SELECT * FROM mail_prefs WHERE uid='b1'").get()
check('退了到期提醒：不再发，周报不受影响', !mails.some(x => x.to.startsWith('b1')) && row.expire_off === 1 && row.weekly_off === 0, row)
await post({ t: tk, on: true }); await run(E2 - DAY)
check('点错了能改回来', mails.map(x => x.to).join() === 'b1@x.test')
await post({ t: wk, on: false })
check('退周报不影响到期提醒', db.prepare("SELECT weekly_off*10+expire_off AS x FROM mail_prefs WHERE uid='b1'").get().x === 10)
check('坏链接：400', (await post({ t: 'zz' })).status === 400)

/* ---- 接口和定时器 ---- */
const rq = a => new Request('http://x/', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, a ? { Authorization: a } : {}), body: '{}' })
check('只认定时器的密钥；没配密钥一律不认', isCron(rq('Bearer cron-secret'), ENV) && !isCron(rq('Bearer cron-secreX'), ENV) && !isCron(rq(), ENV) && !isCron(rq('Bearer undefined'), {}))
const env0 = { DB, SESSION_SECRET: 'k', CRON_SECRET: 'cron-secret' }
const okr = await daily.onRequestPost({ env: env0, request: rq('Bearer cron-secret') })
check('接口：没密钥 403，有密钥能跑并留下记号', (await daily.onRequestPost({ env: env0, request: rq() })).status === 403 && okr.status === 200 && !!(await R.limitGet('cron', 'daily')), okr.status)
const realFetch = globalThis.fetch, log = console.log
async function tick(day, reply) {
  const calls = []; let p
  globalThis.fetch = async (u, o) => { const path = new URL(u).pathname; calls.push(path + (JSON.parse(o.body).after || '')); return reply(path, calls) }
  console.log = () => {}; console.error = () => {}
  await worker.scheduled({ scheduledTime: Date.parse(day + 'T00:00:00Z') }, ENV, { waitUntil: x => { p = x } })
  await p; globalThis.fetch = realFetch; console.log = log; console.error = err
  return calls.join()
}
const D = '/api/mail/daily', W = '/api/mail/weekly', J = o => Response.json(Object.assign({ ok: true }, o))
check('周日只跑每天的事，周一加周报', await tick('2026-12-27', () => J()) === D && await tick('2026-12-28', () => J()) === D + ',' + W)
check('一批一批叫完', await tick('2026-12-28', (p, c) => p === D ? J({ next: c.length === 1 ? 'u9' : '' }) : J({ remaining: c.length < 4 ? 3 : 0 })) === [D, D + 'u9', W, W].join())
check('每天那步出错：周报照发', await tick('2026-12-28', p => { if (p === D) throw new Error('x'); return J() }) === D + ',' + W)
check('定时器每天跑', /crons = \["0 0 \* \* \*"\]/.test(read('../workers/weekly-cron/wrangler.toml')))

/* ---- 迁移脚本和 schema.sql 一致 ---- */
const cols = x => JSON.stringify(x.prepare('PRAGMA table_info(mail_prefs)').all())
const o = new DatabaseSync(':memory:'); o.exec(read('migrate-20261129-mail-prefs.sql')); o.exec(read('migrate-20261225-expire-mail.sql'))
check('迁移脚本和 schema.sql 一致', cols(o) === cols(db), [cols(o), cols(db)])

console.log(bad ? '---- 有 ' + bad + ' 条没过' : '✓ 每天一次的事全部通过')
process.exit(bad ? 1 : 0)
