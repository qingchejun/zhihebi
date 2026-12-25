/**
 * 每周报告邮件（2026-11-29 会员方案第 4 期，docs/superpowers/specs/2026-11-29-membership-plan.md 第 8 节）。
 *
 * 每周一早上 8 点（北京时间）给上周至少打过一次分的会员发一封纯文字信：上周练了几张、做得怎么样、
 * 新过关了什么、还要练什么、这周的纸会怎么变。数字全从云同步存的纸记录和错字集现算，
 * 口算 / 奥数的过关状态和错题本用同一套算法（js/sheets-core.js reviewBook），两边对得上。
 *
 * 定时：Pages 不能定时，由一个小 Worker（workers/weekly-cron，每天跑）周一 00:00 UTC 调 /api/mail/weekly，
 * 一次处理一批（limit），返回还剩几个，Worker 接着调。每个账号每周只处理一次（mail_prefs.weekly_sent 记周一日期），
 * 中途断了重调也不会重发。
 */
import '../js/sheets-core.js'
import '../js/aoshu-topics.js'
import '../js/fuxi-core.js'
import '../js/fuxi-g2.js'
import '../js/fuxi-yw.js'
import '../js/fuxi-yw2.js'
import '../js/yingyong.js'
import { sign, verify } from './session.js'

const SC = globalThis.SumSum.sheetsCore
const OUTLINE = (globalThis.SumSum.aoshu && globalThis.SumSum.aoshu.OUTLINE) || []
/* 和错题本（js/cuoti-main.js TAGS）同样五份：漏一份，信里就会写成 yw-cha 这样的代号 */
const FX_TAGS = Object.assign({}, ...['fuxi', 'fuxiG2', 'fuxiYw2', 'fuxiYw', 'yingyong'].map(m => (globalThis.SumSum[m] && globalThis.SumSum[m].TAGS) || {}))
/* 暂不出题的奥数课不写进「还要练」 */
const paused = id => !!(globalThis.SumSum.aoshu && globalThis.SumSum.aoshu.isPaused && globalThis.SumSum.aoshu.isPaused(id))
const DAY = 86400000
const BJ = 8 * 3600000
const SITE = 'https://zhihebi.com'
const LABEL = { kousuan: '口算', aoshu: '奥数', shizi: '识字', pinyin: '拼音', fuxi: '复习卷' }
const ORDER = ['kousuan', 'shizi', 'aoshu', 'pinyin', 'fuxi']

function pad(n) { return (n < 10 ? '0' : '') + n }
function ymdUTC(t) {
  const d = new Date(t)
  return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate())
}
function md(s) {
  const p = String(s).split('-')
  return Number(p[1]) + '/' + Number(p[2])
}

/* 上周一到上周日（北京时间），再往前一周用来比较 */
export function weekRange(now) {
  const bj = now + BJ
  const day = new Date(bj).getUTCDay() /* 0 = 周日 */
  const monday = Math.floor(bj / DAY) * DAY - ((day + 6) % 7) * DAY
  const from = ymdUTC(monday - 7 * DAY)
  const to = ymdUTC(monday - DAY)
  return {
    from: from, to: to,
    prevFrom: ymdUTC(monday - 14 * DAY), prevTo: ymdUTC(monday - 8 * DAY),
    thisMonday: ymdUTC(monday),
    label: md(from) + '–' + md(to)
  }
}

function inWeek(d, r) { return !!d && d >= r.from && d <= r.to }

function topicName(id) {
  const e = OUTLINE.filter(o => o.id === id)[0]
  return e ? e.name : id
}

function list(arr, n, quote) {
  const shown = arr.slice(0, n).map(x => quote ? '「' + x + '」' : x)
  return shown.join(quote ? '' : '、') + (arr.length > n ? '等' : '')
}

function kousuanAcc(recs, from, to) {
  let done = 0
  let wrong = 0
  recs.forEach(r => {
    if (r.module !== 'kousuan' || !SC.rated(r) || !r.date || r.date < from || r.date > to) return
    const w = {}
    ;(Array.isArray(r.wrong) ? r.wrong : []).forEach(k => { w[k] = 1 })
    ;(r.items || []).forEach(it => { done++; if (w[it.key]) wrong++ })
  })
  return { done: done, wrong: wrong }
}

/*
 * rows：一个账号的 [{ key, value }]（纸记录 + 识字错字集）。上周没打过分 → null（不发）。
 * 返回 { subject, text, stats }，text 末尾不含退订链接（发信时补）。
 */
export function buildReport(rows, range) {
  const recs = []
  let marks = null
  rows.forEach(row => {
    if (SC.isSheetKey(row.key)) {
      const r = SC.parse(row.value)
      if (r && SC.isPractice(r.module)) recs.push(r)
    } else if (row.key === 'sumsum:shizi:wrong:v3') {
      try { marks = JSON.parse(row.value) } catch (e) { marks = null }
    }
  })
  const week = recs.filter(r => inWeek(r.date, range))
  const rated = week.filter(r => SC.isDone(r) && !r.skipped)
  if (!rated.length) return null

  /* 1. 练了几张 */
  const per = {}
  week.forEach(r => { per[r.module] = (per[r.module] || 0) + 1 })
  const parts = ORDER.filter(m => per[m]).map(m => LABEL[m] + ' ' + per[m] + ' 张')
  const lines = []
  lines.push('上周（' + range.label + '）孩子练了 ' + week.length + ' 张纸：' + parts.join('、') + '，打了 ' + rated.length + ' 张的分。')

  /* 2. 做得怎么样（口算正确率，和前一周比） */
  const acc = kousuanAcc(recs, range.from, range.to)
  if (acc.done) {
    const pct = Math.round((acc.done - acc.wrong) * 100 / acc.done)
    const prev = kousuanAcc(recs, range.prevFrom, range.prevTo)
    let cmp = ''
    if (prev.done) {
      const pp = Math.round((prev.done - prev.wrong) * 100 / prev.done)
      cmp = pct > pp ? '，比前一周高 ' + (pct - pp) + ' 个百分点' : pct < pp ? '，比前一周低 ' + (pp - pct) + ' 个百分点' : '，和前一周一样'
    }
    lines.push('做得怎么样：口算打分的 ' + acc.done + ' 道里对了 ' + (acc.done - acc.wrong) + ' 道（' + pct + '%）' + cmp + '。')
  }

  /* 3. 新过关（和错题本同一套：passed 落在上周） */
  const ks = SC.reviewBook(recs, 'kousuan')
  const as = SC.reviewBook(recs, 'aoshu')
  const passK = ks.filter(e => (e.stage === 0 || e.stage === 3) && inWeek(e.passed, range) && !e.cleared)
  const passA = as.filter(e => (e.stage === 0 || e.stage === 3) && inWeek(e.passed, range) && !e.cleared)
  const fs = SC.reviewBook(recs, 'fuxi')
  const passF = fs.filter(e => (e.stage === 0 || e.stage === 3) && inWeek(e.passed, range) && !e.cleared)
  const passZ = marks ? Object.keys(marks).filter(ch => marks[ch] && inWeek(marks[ch].out, range)) : []
  const pass = []
  if (passK.length) pass.push('口算 ' + passK.length + ' 道（' + list(passK.map(e => e.key), 3) + '）')
  if (passA.length) pass.push('奥数「' + list(passA.map(e => topicName(e.key)), 2) + '」')
  if (passF.length) pass.push('复习卷「' + list(passF.map(e => FX_TAGS[e.key] || e.key), 2) + '」')
  if (passZ.length) pass.push('识字 ' + passZ.length + ' 个字（' + list(passZ, 6) + '）')
  if (pass.length) lines.push('新过关：' + pass.join('；') + '。')

  /* 4. 还要练 */
  const weak = SC.kousuanWeak(recs, range.to)
  const openK = ks.filter(e => e.stage === 1 || e.stage === 2)
  const openA = as.filter(e => (e.stage === 1 || e.stage === 2) && !paused(e.key))
  const openF = fs.filter(e => e.stage === 1 || e.stage === 2)
  const openZ = marks ? Object.keys(marks).filter(ch => marks[ch] && !marks[ch].out)
    .sort((a, b) => (marks[b].n || 1) - (marks[a].n || 1)) : []
  const todo = []
  if (weak.length) todo.push(weak.map(c => SC.CAT_LABEL[c]).join('、') + '最近错得比较多')
  else if (openK.length) todo.push('口算还有 ' + openK.length + ' 道错题没过关')
  if (openA.length) todo.push('奥数' + list(openA.map(e => topicName(e.key)), 2, true))
  if (openF.length) todo.push('复习卷里的' + list(openF.map(e => FX_TAGS[e.key] || e.key), 2, true))
  if (openZ.length) todo.push('识字' + list(openZ, 5, true) + '还没认牢')
  if (todo.length) lines.push('还要练：' + todo.join('；') + '。')

  /* 5. 这周的纸会怎么变 */
  const next = []
  if (weak.length) next.push('口算会多出一些' + weak.map(c => SC.CAT_LABEL[c]).join('、'))
  if (openK.length || openA.length || openZ.length) next.push('没过关的题和字会接着出，做对两次才算过关')
  if (openF.length) next.push('复习卷没过关的题型，可以在错题本里打一张错题练习卷')
  if (next.length) lines.push('这周的纸：' + next.join('；') + '。')

  const subject = '孩子上周练了 ' + week.length + ' 张纸 · 纸和笔周报（' + range.label + '）'
  const text = lines.join('\n\n') + '\n\n看错题本：' + SITE + '/cuoti'
  return {
    subject: subject, text: text,
    stats: { sheets: week.length, rated: rated.length, kousuan: acc, pass: passK.length + passA.length + passF.length + passZ.length, open: openK.length + openA.length + openF.length + openZ.length }
  }
}

/*
 * 多孩子（2026-11-29）：rows 里二宝三宝的键带 kid 编号（sumsum:kid2:sheet:v1:…，见 js/store.js），按孩子分开各算一份。
 * 只有一个孩子打过分：和原来一样（有两个以上孩子时标题、正文写上小名）；几个孩子都打过分：一封信里按孩子分段。
 */
const KID_RE = /^sumsum:(kid\d+):/
const KID_NAMES = ['大宝', '二宝', '三宝']
export function buildFamilyReport(rows, range) {
  const groups = {}
  let profile = null
  rows.forEach(row => {
    if (row.key === 'sumsum:profile:v1') {
      try { profile = JSON.parse(row.value) } catch (e) { profile = null }
      return
    }
    const m = KID_RE.exec(row.key)
    const kid = m ? m[1] : 'kid1'
    const key = m ? 'sumsum:' + row.key.slice(m[0].length) : row.key
    ;(groups[kid] = groups[kid] || []).push({ key: key, value: row.value })
  })
  const list = profile && Array.isArray(profile.kids) ? profile.kids : []
  const ids = list.map((k, i) => (k && /^kid\d+$/.test(String(k.id || '')) ? k.id : (i === 0 ? 'kid1' : '')))
  const order = ids.filter(Boolean)
  if (!order.length) order.push('kid1')
  const names = {}
  list.forEach((k, i) => { if (ids[i]) names[ids[i]] = String((k && k.name) || KID_NAMES[i] || '孩子' + (i + 1)).replace(/[\r\n<>]/g, '').slice(0, 8) })
  /* 档案里删掉的孩子不写（他的记录已清成 null） */
  const reps = order.map(id => ({ id: id, name: names[id] || '', rep: groups[id] ? buildReport(groups[id], range) : null })).filter(x => x.rep)
  if (!reps.length) return null
  const many = order.length > 1
  if (reps.length === 1) {
    const r = reps[0]
    if (!many) return r.rep
    return {
      subject: r.rep.subject.replace(/^孩子/, r.name),
      text: '【' + r.name + '】\n\n' + r.rep.text,
      stats: r.rep.stats
    }
  }
  const sheets = reps.reduce((n, r) => n + r.rep.stats.sheets, 0)
  const tail = '\n\n看错题本：' + SITE + '/cuoti'
  return {
    subject: reps.map(r => r.name).join('、') + '上周一共练了 ' + sheets + ' 张纸 · 纸和笔周报（' + range.label + '）',
    text: reps.map(r => '【' + r.name + '】\n\n' + r.rep.text.replace(tail, '')).join('\n\n') + tail +
      '\n错题本按孩子分开记，在「今天」页顶上切换孩子。',
    stats: { sheets: sheets, kids: reps.map(r => Object.assign({ kid: r.id }, r.rep.stats)) }
  }
}

/* ---------- 退订链接：用另一把派生密钥签，和登录 cookie 互不通用 ---------- */

function unsubSecret(env) { return (env.SESSION_SECRET || '') + ':weekly-mail' }

/* kind：weekly 每周报告 / expire 会员到期提醒（server/daily.js），各退各的 */
export async function unsubToken(env, uid, now, kind) {
  return sign({ uid: uid, pwver: 0, k: kind || 'weekly', exp: now + 400 * DAY }, unsubSecret(env))
}

export async function readUnsubToken(env, token, now, kind) {
  if (!env.SESSION_SECRET) return null
  const p = await verify(token, unsubSecret(env), now)
  return p && p.k === (kind || 'weekly') ? p.uid : null
}

/* ---------- 跑一批 ---------- */

/*
 * opts：{ limit（这次最多处理几个账号，默认 40）, dry（只算不发、不记）, uid（只看这一个账号，预览用） }
 * 返回 { week, processed, sent, skipped, remaining, previews? }
 */
export async function runWeekly(repo, env, send, now, opts) {
  opts = opts || {}
  const range = weekRange(now)
  const limit = Math.max(1, Math.min(200, Number(opts.limit) || 40))
  let users = await repo.weeklyCandidates(range.thisMonday, now)
  if (opts.uid) users = users.filter(u => u.id === opts.uid || u.email === opts.uid)
  const batch = users.slice(0, limit)
  const out = { week: range.label, processed: 0, sent: 0, skipped: 0, remaining: Math.max(0, users.length - batch.length), previews: opts.dry ? [] : undefined }
  for (const u of batch) {
    const rows = await repo.weeklyRows(u.id)
    const rep = buildFamilyReport(rows, range)
    out.processed++
    if (opts.dry) {
      out.previews.push({ email: u.email, report: rep })
      continue
    }
    if (rep) {
      const link = SITE + '/api/mail/off?t=' + encodeURIComponent(await unsubToken(env, u.id, now))
      let mail = { to: u.email, subject: rep.subject, text: rep.text + '\n不想再收周报：' + link + '\n\n—— 纸和笔' }
      /* 预览周（站长 11-29 定：第一周先发给站长看）：WEEKLY_PREVIEW_TO 设了、而且这周一不晚于 WEEKLY_PREVIEW_UNTIL，
         信改寄给站长，标题写明本来寄给谁；退订链接不放（点了会把那位会员退订掉）。过了那天自动恢复正常发 */
      if (env.WEEKLY_PREVIEW_TO && env.WEEKLY_PREVIEW_UNTIL && range.thisMonday <= env.WEEKLY_PREVIEW_UNTIL) {
        mail = { to: env.WEEKLY_PREVIEW_TO, subject: '【预览 · 本来寄给 ' + u.email + '】' + rep.subject,
          text: rep.text + '\n不想再收周报：（这里是退订链接，预览信里不放）\n\n—— 纸和笔' }
      }
      const ok = await send(env, mail)
      /* 没发出去也记成这周处理过：宁可漏一封，也不在重试里反复发、或被一个坏地址卡住整批 */
      if (ok) out.sent++
      else out.failed = (out.failed || 0) + 1
    } else {
      out.skipped++
    }
    await repo.weeklyMark(u.id, range.thisMonday)
  }
  return out
}
