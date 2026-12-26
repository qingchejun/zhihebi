/**
 * 新手引导的规则（2026-12-26 站长定）。纯函数，页面部分在 js/today.js。tools/check-newcomer.js 校验。
 *
 * 三步：填孩子档案 → 打印第一份 → 扫码打分。自动打勾；每步能跳过，整张卡片能「不再显示」。
 * 只给上线后新注册的账号（服务器写进网页的 __SUMSUM_NEW，server/auth-core.js GUIDE_FROM）；
 * 使用说明里点「重新打开新手引导」谁都能再看（/?guide=1）。
 *
 * 状态存 sumsum:guide:v1：全家共用一份（加第二个孩子不再出现），跟着账号同步，换设备不重来。
 *   { skip: { profile|print|mark: 时间 }, printed: 时间, rated: 时间, off: 时间（不再显示）, offAt: 关的时候在哪一步,
 *     fin: 时间（三步都过了、看过收尾那句）, warned: 时间（会员快到期提醒看过了）, again: 时间（从使用说明重新打开） }
 */
;(function (root) {
  'use strict'

  var KEY = 'sumsum:guide:v1'
  var STEPS = ['profile', 'print', 'mark']
  var WARN_DAYS = 3

  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v) }
  function read(raw) {
    var s = isObj(raw) ? raw : {}
    return Object.assign({}, s, { skip: isObj(s.skip) ? s.skip : {} })
  }

  /* facts：{ isNew, full（现在能不能打分）, profile, printed, rated } → 这会儿显示什么：
     null 不显示；mode card = 整张卡片，line = 打印完等孩子做，缩成一行，done = 第一次打完分的收尾一句。
     steps 每步 todo / done / skip，cur 是眼下该做的那步（重新打开、又都做过了时是空） */
  function view(raw, facts) {
    var s = read(raw)
    if (s.off || (!facts.isNew && !s.again)) return null
    var ok = { profile: !!facts.profile, print: !!(s.printed || facts.printed), mark: !!(s.rated || facts.rated) }
    /* 打分是会员功能：体验到期还没打过分的，这一步不摆出来 */
    var ids = STEPS.filter(function (id) { return id !== 'mark' || facts.full || ok.mark })
    var steps = ids.map(function (id) { return { id: id, st: ok[id] ? 'done' : s.skip[id] ? 'skip' : 'todo' } })
    var next = steps.filter(function (x) { return x.st === 'todo' })[0]
    var cur = next ? next.id : ''
    if (s.again) return { mode: 'card', steps: steps, cur: cur }
    if (s.fin) return null
    if (cur === 'mark' && ok.print) return { mode: 'line', steps: steps, cur: cur }
    if (cur) return { mode: 'card', steps: steps, cur: cur }
    return ok.mark ? { mode: 'done', steps: steps, cur: '' } : null
  }

  function skip(raw, id, now) {
    var s = read(raw)
    var k = Object.assign({}, s.skip)
    k[id] = now
    return Object.assign(s, { skip: k })
  }
  function off(raw, at, now) {
    var s = read(raw)
    delete s.again
    return Object.assign(s, { off: now, offAt: at || '' })
  }
  /* 重新打开：跳过的都摆回来 */
  function again(raw, now) {
    var s = read(raw)
    delete s.off
    delete s.offAt
    return Object.assign(s, { skip: {}, again: now })
  }

  /* 会员体验只剩几天、还没试过打分：提醒一次。不该提醒返回 0 */
  function warnDays(raw, facts, until, now) {
    var s = read(raw)
    if (!facts.isNew || !facts.full || !facts.trial || s.off || s.warned || s.rated || facts.rated) return 0
    var d = Math.ceil((Number(until) - now) / 86400000)
    return d > 0 && d <= WARN_DAYS ? d : 0
  }

  /* 新用户第一次少打一点（一页纸五分钟）：没配过清单时只开两样 */
  function starter(grade) { return ['kousuan', Number(grade) >= 2 ? 'shizi' : 'pinyin'] }

  root.SumSum = root.SumSum || {}
  root.SumSum.newcomer = { KEY: KEY, STEPS: STEPS, read: read, view: view, skip: skip, off: off, again: again, warnDays: warnDays, starter: starter }
})(typeof window !== 'undefined' ? window : globalThis)
