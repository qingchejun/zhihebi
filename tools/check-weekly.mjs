/* 每周报告（server/weekly.js）：周的范围、报告内容、谁收、退订签名、一周只发一次。node 直跑：node tools/check-weekly.mjs */
import { weekRange, buildReport, buildFamilyReport, runWeekly, unsubToken, readUnsubToken } from '../server/weekly.js'
let ok = 0, bad = 0
function check(name, cond, extra) {
  if (cond) { ok++; console.log('✓', name) } else { bad++; console.log('✗', name, extra === undefined ? '' : JSON.stringify(extra)) }
}
const SC = globalThis.SumSum.sheetsCore
const H = 3600000
/* 2026-12-07 周一 08:00 北京 = 00:00 UTC */
const now = Date.UTC(2026, 11, 7, 0, 0)
const r = weekRange(now)
check('周一早上：上周是 11/30–12/6', r.from === '2026-11-30' && r.to === '2026-12-06' && r.prevFrom === '2026-11-23' && r.thisMonday === '2026-12-07' && r.label === '11/30–12/6', r)
check('周日晚上 23 点（北京）还算本周没过完', weekRange(Date.UTC(2026, 11, 6, 15, 0)).from === '2026-11-23')
check('周一 0 点 30 分（北京）就算新一周', weekRange(Date.UTC(2026, 11, 6, 16, 30)).from === '2026-11-30')

let n = 0
function sheet(module, date, items, wrong, extra) {
  n++
  const rec = Object.assign({ id: 'id' + n, module, date, printedAt: 1, items, units: [], wrong, rating: wrong ? { all: { level: 'ok', at: n } } : null }, extra || {})
  return { key: SC.keyOf(rec.id), value: JSON.stringify(rec) }
}
const it = (keys, cat) => keys.map(k => ({ key: k, cat: cat || 'plain' }))
const borrow = ['12 − 5', '13 − 6', '15 − 7', '11 − 2', '14 − 8', '16 − 9', '17 − 8', '11 − 4', '13 − 9', '12 − 7']
const rows = [
  sheet('kousuan', '2026-11-24', it(['8 + 5', '1 + 1'], 'carry'), ['8 + 5']),         /* 前一周错 */
  sheet('kousuan', '2026-11-25', it(['8 + 5', '2 + 2', '3 + 3', '4 + 4']), []),          /* 第二天对 → 复查 11-28 */
  sheet('kousuan', '2026-11-30', it(['8 + 5'].concat(['5 + 1', '6 + 2', '7 + 1'])), []),  /* 上周一复查又对 → 过关 */
  sheet('kousuan', '2026-12-01', borrow.map(k => ({ key: k, cat: 'borrow' })).concat(it(['3 + 2', '4 + 1', '2 + 5', '1 + 6', '3 + 4', '2 + 2', '5 + 3', '6 + 1', '7 + 2', '8 + 1'])), ['12 − 5', '13 − 6', '15 − 7', '11 − 2']),
  sheet('aoshu', '2026-12-02', [{ key: '1', unit: 'coushi' }], ['1']),
  sheet('shizi', '2026-12-03', [], null, { done: true }),
  sheet('kousuan', '2026-12-04', it(['9 + 9']), null),                                     /* 印了没打分 */
  { key: 'sumsum:shizi:wrong:v3', value: JSON.stringify({ '睛': { add: '2026-12-03', n: 2, k: 0 }, '晴': { n: 1, out: '2026-12-05' } }) }
]
const rep = buildReport(rows, r)
console.log('----\n' + rep.subject + '\n\n' + rep.text + '\n----')
check('主题：上周练了几张', rep.subject === '孩子上周练了 5 张纸 · 纸和笔周报（11/30–12/6）', rep.subject)
check('按专题数张数、打了几张', rep.text.includes('口算 3 张、识字 1 张、奥数 1 张，打了 4 张的分'), rep.text)
check('口算正确率和前一周比', rep.text.includes('24 道里对了 20 道（83%），和前一周一样'), rep.text)
const better = buildReport(rows.concat([sheet('kousuan', '2026-12-05', it(['1 + 2', '2 + 3', '3 + 1', '4 + 2', '5 + 2', '6 + 3']), [])]), r)
check('正确率比前一周高几个百分点', better.text.includes('30 道里对了 26 道（87%），比前一周高 4 个百分点'), better.text)
check('新过关：口算 8 + 5、识字晴', rep.text.includes('新过关：口算 1 道（8 + 5）') && rep.text.includes('识字 1 个字（晴）'), rep.text)
check('还要练：退位减、奥数凑十、识字睛', rep.text.includes('退位减最近错得比较多') && rep.text.includes('奥数「凑十') && rep.text.includes('识字「睛」'), rep.text)
check('这周的纸会加练退位减', rep.text.includes('口算会多出一些退位减'), rep.text)
check('带错题本链接', rep.text.includes('https://zhihebi.com/cuoti'))
check('上周没打过分：不发', buildReport([rows[6], rows[0]], r) === null)

/* 复习卷：张数算进去，口算错题进口算，题型错题列在还要练 */
const fxRows = rows.concat([sheet('fuxi', '2026-12-05', [{ key: '7 + 6', unit: 'calc', ks: true, cat: 'carry' }, { key: '二1', unit: 'fill' }], ['二1'])])
const fxRep = buildReport(fxRows, r)
check('复习卷算进张数', fxRep.text.includes('复习卷 1 张') && fxRep.subject.includes('6 张'), fxRep.text)
check('复习卷题型错题在还要练里', fxRep.text.includes('复习卷里的「填一填」') && fxRep.text.includes('错题练习卷'), fxRep.text)

/* ---------- 跑一批 ---------- */
const prefs = {}
const users = [{ id: 'u1', email: 'a@x.test' }, { id: 'u2', email: 'b@x.test' }, { id: 'u3', email: 'c@x.test' }]
const data = { u1: rows, u2: [rows[6]], u3: rows }
const repo = {
  async weeklyCandidates(monday) { return users.filter(u => !(prefs[u.id] || {}).off && (prefs[u.id] || {}).sent !== monday) },
  async weeklyRows(uid) { return data[uid] || [] },
  async weeklyMark(uid, monday) { (prefs[uid] = prefs[uid] || {}).sent = monday },
  async weeklyOff(uid, off) { (prefs[uid] = prefs[uid] || {}).off = off }
}
const env = { SESSION_SECRET: 'test-secret' }
const mails = []
const send = async (e, m) => { mails.push(m); return true }
const dry = await runWeekly(repo, env, send, now, { dry: true })
check('预览：只算不发、不记', dry.previews.length === 3 && mails.length === 0 && !prefs.u1, dry)
const b1 = await runWeekly(repo, env, send, now, { limit: 2 })
check('一批两个：u1 发了、u2 没打分跳过、还剩 1', b1.sent === 1 && b1.skipped === 1 && b1.remaining === 1, b1)
const b2 = await runWeekly(repo, env, send, now, { limit: 2 })
check('接着跑：u3 发了，没有剩的', b2.sent === 1 && b2.remaining === 0, b2)
const b3 = await runWeekly(repo, env, send, now, {})
check('同一周再跑：一封都不重发', b3.processed === 0 && mails.length === 2, b3)
check('信尾有退订链接', mails[0].text.includes('/api/mail/off?t=') && mails[0].to === 'a@x.test')
const t = decodeURIComponent(mails[0].text.match(/off\?t=(\S+)/)[1])
check('退订链接认得出是谁', await readUnsubToken(env, t, now) === 'u1')
check('别的密钥签的不认', await readUnsubToken({ SESSION_SECRET: 'other' }, t, now) === null)
check('退订签名和登录 cookie 不通用', await readUnsubToken(env, await unsubToken({ SESSION_SECRET: 'test-secret:x' }, 'u1', now), now) === null)
await repo.weeklyOff('u1', true)
const next = await runWeekly(repo, env, send, now + 7 * 24 * H, {})
check('下一周：退订的不处理', next.processed === 2 && prefs.u1.sent === '2026-12-07' && prefs.u3.sent === '2026-12-14', next)
const flaky = async () => false
prefs.u3.sent = ''
const f = await runWeekly(repo, env, flaky, now, {})
check('发失败也记成处理过（不反复重发）', f.failed === 1 && prefs.u3.sent === '2026-12-07', f)

/* 预览周：信改寄给站长，过了那天自动恢复 */
const pm = []
const pv = { SESSION_SECRET: 'x', WEEKLY_PREVIEW_TO: 'owner@x.test', WEEKLY_PREVIEW_UNTIL: '2026-12-07' }
prefs.u3.sent = ''
await runWeekly(repo, pv, async (e, m) => { pm.push(m); return true }, now, {})
check('预览周：寄给站长、标题写本来给谁、不放退订链接', pm.length === 1 && pm[0].to === 'owner@x.test' && pm[0].subject.includes('本来寄给 c@x.test') && !pm[0].text.includes('/api/mail/off'), pm[0])
prefs.u3.sent = ''
data.u3 = rows.map(row => row) /* 同一份数据，换到下一周看：过了预览期照常寄给本人 */
const later = { SESSION_SECRET: 'x', WEEKLY_PREVIEW_TO: 'owner@x.test', WEEKLY_PREVIEW_UNTIL: '2026-11-30' }
const pm2 = []
await runWeekly(repo, later, async (e, m) => { pm2.push(m); return true }, now, {})
check('过了预览期：照常寄给本人', pm2.length === 1 && pm2[0].to === 'c@x.test', pm2[0] && pm2[0].to)

/* 复习卷题型名：错题本用的四份都要有，漏了信里会写成 yw-cha 这样的代号（2026-12-23） */
{
  const s = sheet('fuxi', '2026-12-02', [{ key: '1', unit: 'yw-cha' }, { key: '2', unit: 'shu' }], ['1', '2'])
  const f = buildReport([s], r)
  check('二年级复习卷题型写中文名', f && !/yw-|shu/.test(f.text.replace(/https?:\S+/g, '')), f && f.text)
}
/* 应用题（2026-12-26，js/yingyong.js）和复习卷同一个板块，题型名也要认得 */
{
  const s = sheet('fuxi', '2026-12-02', [{ key: '1', unit: 'yy-two' }, { key: '2', unit: 'yy-rem' }], ['1', '2'])
  const f = buildReport([s], r)
  check('应用题题型写中文名', f && f.text.includes('应用题：') && !/yy-/.test(f.text), f && f.text)
}

/* --- 多孩子（2026-11-29）：二宝的键带 kid2 前缀，一封信按孩子分段 --- */
{
  const kid2 = (row) => ({ key: row.key.replace(/^sumsum:/, 'sumsum:kid2:'), value: row.value })
  const prof = (kids) => ({ key: 'sumsum:profile:v1', value: JSON.stringify({ v: 1, cur: 0, kids }) })
  const one = buildFamilyReport(rows, r)
  check('只有一个孩子、没档案：和原来一模一样', one.subject === rep.subject && one.text === rep.text)
  const twoKidsOneRated = buildFamilyReport(rows.concat([prof([{ id: 'kid1', name: '小米' }, { id: 'kid2' }])]), r)
  check('两个孩子只有大宝打过分：标题写小名、正文加【小米】', twoKidsOneRated.subject.startsWith('小米上周练了 5 张纸') && twoKidsOneRated.text.startsWith('【小米】'), twoKidsOneRated.subject)
  const b = [sheet('kousuan', '2026-12-02', it(['2 + 3', '4 + 4']), ['4 + 4'])].map(kid2)
  const fam = buildFamilyReport(rows.concat(b, [prof([{ id: 'kid1', name: '小米' }, { id: 'kid2' }])]), r)
  console.log('----\n' + fam.subject + '\n\n' + fam.text + '\n----')
  check('两个都打过分：标题写两个人、合计张数', fam.subject === '小米、二宝上周一共练了 6 张纸 · 纸和笔周报（11/30–12/6）', fam.subject)
  check('正文按孩子分段、二宝没小名用二宝', fam.text.indexOf('【小米】') === 0 && fam.text.includes('【二宝】\n\n上周（11/30–12/6）孩子练了 1 张纸'), fam.text)
  check('错题本链接只在最后一次', fam.text.split('看错题本').length === 2)
  check('二宝的错不算到大宝头上', fam.stats.kids[0].kousuan.done === 24 && fam.stats.kids[1].kousuan.done === 2, fam.stats)
  const removed = buildFamilyReport(rows.concat(b, [prof([{ id: 'kid1' }])]), r)
  check('档案里删掉的孩子不写', removed.text === rep.text)
}

console.log(bad ? '✗ ' + bad + ' 条没过' : '✓ 每周报告全部通过（' + ok + ' 条）')
process.exit(bad ? 1 : 0)
