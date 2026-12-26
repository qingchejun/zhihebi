/**
 * 后台（admin.html，2026-12-01 改版：原「邀请码管理」）：概览 / 用户 / 邀请码 / 订单四个页签。
 * 进门 /api/auth/me——未登录提示回首页登录，非管理员显示无权访问。真门闩在服务端
 * （requireSession + users.admin），页面挡的是体验。仅站长用，桌面版。
 * 「谁在用」的口径见 server/admin-activity.js：只数登录后打印的口算、奥数、识字、拼音、复习卷。
 */
;(function (root) {
  'use strict'
  var doc = root.document
  var invites = []
  var users = null /* { now, stats, users } */
  var orders = null /* 订单列表（2026-11-28） */
  var roadmap = null /* 路线图「我想要」（2026-12-23） */
  var reports = null /* 「有错？」用户报错，合并好的（2026-12-24） */
  var referrals = null /* 邀请积分（2026-12-24，server/points-core.js） */
  var tab = 'overview'
  var filter = 'all'
  var openUid = ''
  var sheetsOf = {} /* uid → 近 30 天的纸（点开时拉） */
  var DAY = 86400000
  var STATS_URL = 'https://stats.aship.fun/11' /* Rybbit：没登录的访问只能在这里看 */
  var HIDE_KEY = 'zhihebi:admin:hidden' /* 不算进统计的账号（测试号），只记在这台电脑 */
  var MOD = { kousuan: '口算', aoshu: '奥数', shizi: '识字', pinyin: '拼音', fuxi: '复习卷', cuoti: '错题卷',
    shudu: '数独', huochai: '火柴', mima: '密码', migong: '迷宫', zhizhi: '数织' }
  var STATUS = { active: ['在用', 'activated'], cooling: ['冷了', 'claimed'], new: ['新来', 'unused'], gone: ['没在用', 'revoked'] }
  var STATUS_ORDER = { active: 0, cooling: 1, new: 2, gone: 3 }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    })
  }
  function p2(n) { return (n < 10 ? '0' : '') + n }
  function fmtTime(ms) {
    if (!ms) return '—'
    var d = new Date(ms)
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes())
  }
  /* 「3 天前」「今天 14:05」：看谁冷了比看日期快 */
  function ago(ms) {
    if (!ms) return '从没有'
    var now = (users && users.now) || Date.now()
    var d = new Date(ms), t = new Date(now)
    var day0 = new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime()
    if (ms >= day0) return '今天 ' + p2(d.getHours()) + ':' + p2(d.getMinutes())
    if (ms >= day0 - DAY) return '昨天 ' + p2(d.getHours()) + ':' + p2(d.getMinutes())
    var n = Math.ceil((day0 - ms) / DAY)
    return n + ' 天前'
  }
  function displayCode(c) { return c.slice(0, 4) + '-' + c.slice(4) }
  var STATE_LABEL = { unused: '未用', claimed: '已占用', activated: '已激活', revoked: '已作废' }

  function hidden() {
    try { return JSON.parse(root.localStorage.getItem(HIDE_KEY) || '[]') } catch (e) { return [] }
  }
  function setHidden(uid, flag) {
    var h = hidden().filter(function (x) { return x !== uid })
    if (flag) h.push(uid)
    try { root.localStorage.setItem(HIDE_KEY, JSON.stringify(h)) } catch (e) {}
  }
  /* 算进统计的家庭：验证过、不是管理员、没被标成测试号 */
  function families() {
    if (!users) return []
    var h = hidden()
    return users.users.filter(function (u) { return u.verified && !u.admin && h.indexOf(u.id) < 0 })
  }

  async function api(path, body) {
    var r = await root.fetch(path, {
      method: body === undefined ? 'GET' : 'POST',
      credentials: 'same-origin',
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body)
    })
    var data = {}
    try { data = await r.json() } catch (e) {}
    return { status: r.status, body: data }
  }

  function rowHTML(v) {
    return '<tr>' +
      '<td><button type="button" class="admin-code" data-copy="' + esc(v.code) + '" title="点击复制">' + esc(displayCode(v.code)) + '</button></td>' +
      '<td><span class="admin-note-txt" data-editnote="' + esc(v.id) + '" title="点击修改备注">' + (v.note ? esc(v.note) : '—') + '</span></td>' +
      '<td><span class="badge badge-' + esc(v.state) + '">' + (STATE_LABEL[v.state] || v.state) + '</span><br><small>' + (v.days === 0 ? '永久' : v.days === 365 ? '一年' : v.days + ' 天') + '</small></td>' +
      '<td>' + fmtTime(v.created_at) + '</td>' +
      '<td>' + (v.claimed_email ? esc(v.claimed_email) + (v.claimed_banned ? ' <span class="badge badge-revoked">已停用</span>' : '') + '<br><small>' + fmtTime(v.claimed_at) + '</small>' : '—') + '</td>' +
      '<td>' + (v.activated_at ? fmtTime(v.activated_at) : '—') + '</td>' +
      '<td>' + (v.claimed_email ? useOf(v.claimed_email) : '—') + '</td>' +
      '<td class="admin-ops">' +
        ((v.state === 'claimed' || v.state === 'activated') ? (v.claimed_banned
          ? '<button type="button" class="admin-btn" data-unban="' + esc(v.id) + '">解除停用</button> '
          : '<button type="button" class="admin-btn admin-btn-danger" data-ban="' + esc(v.id) + '">停用账号</button> ') : '') +
        ((v.state === 'activated' || v.state === 'revoked') ? '' :
          '<button type="button" class="admin-btn admin-btn-danger" data-revoke="' + esc(v.id) + '">作废</button>') +
      '</td>' +
    '</tr>'
  }

  var TABS = [['overview', '概览'], ['users', '用户'], ['videos', '视频'], ['reports', '报错'], ['referrals', '邀请朋友'], ['invites', '邀请码'], ['orders', '订单']]
  function render() {
    var el = doc.getElementById('admin-root')
    var body = tab === 'users' ? usersHTML() : tab === 'videos' ? videosHTML() : tab === 'reports' ? reportsHTML() : tab === 'referrals' ? referralsHTML() : tab === 'invites' ? invitesHTML() : tab === 'orders' ? ordersHTML() : overviewHTML()
    el.innerHTML = '<nav class="admin-tabs" role="tablist">' + TABS.map(function (x) {
      return '<button type="button" role="tab" data-tab="' + x[0] + '" aria-selected="' + (tab === x[0]) + '"' + (tab === x[0] ? ' class="on"' : '') + '>' + x[1] + (x[0] === 'reports' && reports && reports.length ? ' ' + reports.length : '') + '</button>'
    }).join('') + '</nav>' + body
    var f = doc.getElementById('admin-create')
    if (f) f.addEventListener('submit', onCreate)
  }

  /* ---------- 概览 ---------- */
  function tile(n, label, sub) {
    return '<div class="admin-tile"><b>' + n + '</b><span>' + label + '</span>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>'
  }
  function overviewHTML() {
    if (!users) return '<p class="admin-note">账号列表没拉到，刷新试试。</p>'
    var fs = families()
    var now = users.now || Date.now()
    var full = fs.filter(function (u) { return u.plan === 'full' || u.member }).length
    var trial = fs.filter(function (u) { return u.trial }).length
    var seen7 = fs.filter(function (u) { return u.last_active >= now - 7 * DAY }).length
    var print7 = fs.filter(function (u) { return u.sheets7 > 0 }).length
    var keep = fs.filter(function (u) { return u.days7 >= 3 }).length
    var sheets7 = fs.reduce(function (s, u) { return s + u.sheets7 }, 0)
    var marked7 = fs.reduce(function (s, u) { return s + u.marked7d }, 0)
    var new7 = fs.filter(function (u) { return u.created_at >= now - 7 * DAY }).length
    var paid = (orders || []).filter(function (o) { return o.status === 'paid' })
    var gone = fs.filter(function (u) { return u.status === 'gone' || u.status === 'cooling' })
    var vid7 = fs.filter(function (u) { return u.videos && u.videos.watched7 > 0 })
    var vidN = vid7.reduce(function (s, u) { return s + u.videos.watched7 }, 0)
    return '<div class="admin-tiles">' +
        tile(fs.length, '家庭', '会员 ' + full + ' · 体验中 ' + trial + ' · 免费 ' + (fs.length - full - trial)) +
        tile(seen7, '近 7 天打开过', '登录后有动静的') +
        tile(print7, '近 7 天打印过', '共 ' + sheets7 + ' 张，打分 ' + marked7 + ' 张') +
        tile(keep, '本周坚持 3 天以上', '7 天里有 3 天以上在打印') +
        tile(vid7.length, '近 7 天看过奥数视频', vid7.length ? '共看了 ' + vidN + ' 个视频' : '') +
        tile(new7, '近 7 天新注册', '') +
        tile(paid.length, '已付订单', sumText(paid)) +
      '</div>' +
      (gone.length ? '<h2 class="admin-h2">该问问的</h2><p class="admin-stats">这些家庭一周以上没打印了：' +
        gone.slice(0, 12).map(function (u) { return '<button type="button" class="admin-link" data-goto="' + esc(u.id) + '">' + esc(who(u)) + '</button>' }).join('、') + '。</p>' : '') +
      guideHTML(fs) +
      roadmapHTML() +
      '<p class="admin-note admin-scope">口径：只数登录后打印的口算、奥数、识字、拼音、复习卷（游戏、写字、知识点卡打印不留记录）；' +
        '「打开过」看登录设备和数据同步。管理员和标成测试号的账号不算。没登录直接打印的人看' +
        '<a href="' + STATS_URL + '" target="_blank" rel="noopener">访问统计</a>。</p>'
  }
  /* 新手引导上线后注册的：各走到哪步（server/admin-activity.js guideByUser） */
  function guideHTML(fs) {
    var g = fs.map(function (u) { return u.guide }).filter(Boolean)
    function n(f) { return g.filter(f).length }
    function skip(k) { return n(function (x) { return x.skip.indexOf(k) >= 0 }) }
    return '<h2 class="admin-h2">新手引导</h2><p class="admin-stats">' + (g.length
      ? '新注册 <b>' + g.length + '</b> 家 → 填档案 <b>' + n(function (x) { return x.profile }) + '</b> → 点过打印 <b>' + n(function (x) { return x.printed }) + '</b> → 打过分 <b>' + n(function (x) { return x.rated }) + '</b>。' +
        '跳过：档案 ' + skip('profile') + '、打印 ' + skip('print') + '、打分 ' + skip('mark') + '；点了「不再显示」' + n(function (x) { return x.off }) + ' 家。'
      : '上线后还没有新注册的家庭。') + '</p>'
  }
  function who(u) { return u.invite_note || u.email }
  /* 路线图：哪个功能最多人想要（测试号、管理员不算，和概览同一批家庭） */
  function roadmapHTML() {
    if (!roadmap) return '<h2 class="admin-h2">路线图「我想要」</h2><p class="admin-note">没拉到，刷新试试。</p>'
    var by = {}
    families().forEach(function (u) { by[u.id] = u })
    var list = roadmap.map(function (x) {
      return { name: x.name, us: x.users.filter(function (u) { return by[u.id] }).map(function (u) { return by[u.id] }) }
    }).sort(function (a, b) { return b.us.length - a.us.length })
    return '<h2 class="admin-h2">路线图「我想要」</h2><table class="admin-table admin-roadmap"><thead><tr><th>功能</th><th>几家想要</th><th>谁</th></tr></thead><tbody>' +
      list.map(function (x) {
        return '<tr><td>' + esc(x.name) + '</td><td>' + x.us.length + '</td><td>' + (x.us.map(function (u) { return esc(who(u)) }).join('、') || '—') + '</td></tr>'
      }).join('') + '</tbody></table>'
  }

  /* ---------- 用户 ---------- */
  var FILTERS = [['all', '全部'], ['active', '在用'], ['cooling', '冷了'], ['new', '新来'], ['gone', '没在用'], ['hidden', '测试号']]
  function usersHTML() {
    if (!users) return '<p class="admin-note">账号列表没拉到，刷新试试。</p>'
    var h = hidden()
    var list = users.users.filter(function (u) {
      var isHidden = h.indexOf(u.id) >= 0 || u.admin
      if (filter === 'hidden') return isHidden
      if (isHidden) return false
      return filter === 'all' || u.status === filter
    }).sort(function (a, b) {
      return (STATUS_ORDER[a.status] - STATUS_ORDER[b.status]) || (b.last_active - a.last_active)
    })
    var st = users.stats
    return '<div class="admin-chips">' + FILTERS.map(function (x) {
        return '<button type="button" data-filter="' + x[0] + '"' + (filter === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'
      }).join('') + '</div>' +
      '<table class="admin-table admin-users"><thead><tr>' +
        '<th>账号</th><th>状态</th><th>怎么来的</th><th>版本</th><th>注册</th><th>最近打开</th>' +
        '<th title="近 7 天：几天打印过 / 几张 / 打分几张">近 7 天</th><th>近 30 天用过</th><th title="奥数讲解视频：看过几个 / 看到 90% 以上的几个">视频</th><th></th>' +
      '</tr></thead><tbody>' +
      (list.length ? list.map(function (u) { return userRow(u, h.indexOf(u.id) >= 0) }).join('') : '<tr><td colspan="10" class="admin-note">没有。</td></tr>') +
      '</tbody></table>' +
      '<p class="admin-note">还没验证邮箱的账号 ' + st.unverified + ' 个（48 小时后自动清掉）。点邮箱看这个人近 30 天印过的纸。</p>'
  }
  function userRow(u, isHidden) {
    var s = STATUS[u.status] || ['', 'unused']
    var src = u.paid ? '付费' : u.invited ? '邀请码' + (u.invite_note ? '<br><small>' + esc(u.invite_note) + '</small>' : '') : referrals && referrals.refs.some(function (r) { return r.invitee === u.id }) ? '朋友推荐' : '自己注册'
    var plan = u.plan === 'full' ? '<span class="badge badge-activated">会员</span><br><small>永久</small>'
      : u.member ? '<span class="badge badge-activated">会员</span><br><small>到 ' + fmtTime(u.full_until).slice(0, 10) + '</small>'
      : u.trial ? '<span class="badge badge-claimed">体验中</span><br><small>到 ' + fmtTime(u.full_until).slice(0, 10) + '</small>'
      : '<span class="badge badge-unused">免费版</span>' + (u.ended ? '<br><small>体验已结束</small>' : u.lapsed ? '<br><small>会员已到期</small>' : '')
    var w = u.sheets7 ? '<b>' + u.days7 + '</b> 天 · ' + u.sheets7 + ' 张' + (u.marked7d ? ' · 打分 ' + u.marked7d : '') : '<small>没打印</small>'
    var mods = (u.modules30 || []).map(function (m) { return esc(MOD[m] || m) }).join('、') || '—'
    var ops = (u.admin || !u.verified ? '' : u.plan === 'full'
          || u.member ? '<button type="button" class="admin-btn" data-plan="free" data-uid="' + esc(u.id) + '">改回免费版</button> '
        : '<button type="button" class="admin-btn admin-btn-primary" data-plan="full" data-uid="' + esc(u.id) + '">开通永久会员</button> ') +
      (u.admin ? '' : '<button type="button" class="admin-btn" data-hide="' + esc(u.id) + '" data-on="' + (isHidden ? 0 : 1) + '">' + (isHidden ? '算进统计' : '标成测试号') + '</button>')
    var open = openUid === u.id
    return '<tr' + (open ? ' class="is-open"' : '') + '><td><button type="button" class="admin-link" data-open="' + esc(u.id) + '">' + esc(u.email) + '</button>' +
        (u.verified ? '' : ' <small>（没验证）</small>') + (u.banned ? ' <span class="badge badge-revoked">已停用</span>' : '') + '</td>' +
      '<td><span class="badge badge-' + s[1] + '">' + s[0] + '</span></td>' +
      '<td>' + src + '</td><td>' + plan + '</td>' +
      '<td>' + fmtTime(u.created_at).slice(5, 10) + '</td>' +
      '<td>' + ago(u.last_active) + '</td>' +
      '<td>' + w + '</td><td>' + mods + '</td>' +
      '<td>' + (u.videos && u.videos.watched ? '看过 ' + u.videos.watched + (u.videos.done ? ' · 看完 ' + u.videos.done : '') : '<small>—</small>') + '</td>' +
      '<td class="admin-ops"><div class="admin-ops-col">' + ops + '</div></td></tr>' +
      (open ? '<tr class="admin-detail"><td colspan="10">' + detailHTML(u.id) + '</td></tr>' : '')
  }
  function detailHTML(uid) {
    var d = sheetsOf[uid]
    if (!d) return '<p class="admin-note">正在拉这个人的纸…</p>'
    return sheetDays(d.sheets) + videoLines(d.videos)
  }
  /* 看过的奥数视频：课名、看到哪儿、几遍、最近一次 */
  function videoLines(list) {
    if (!list || !list.length) return '<p class="admin-note admin-sub">还没看过奥数讲解视频（12-01 起才开始记）。</p>'
    return '<p class="admin-sub"><b>奥数视频</b></p><div class="admin-days">' + list.map(function (v) {
      return '<div class="admin-day"><b>' + esc(ago(v.last)) + '</b><span><i>' + esc(lessonName(v.id)) + ' <small>' +
        (v.done ? '看完' : '看到 ' + v.max + '%') + ' · ' + v.n + ' 遍</small></i></span></div>'
    }).join('') + '</div>'
  }
  function sheetDays(list) {
    if (!list.length) return '<p class="admin-note">近 30 天没有登录打印过口算、奥数、识字、拼音、复习卷。</p>'
    var byDay = {}
    list.forEach(function (x) { (byDay[x.date] = byDay[x.date] || []).push(x) })
    return '<div class="admin-days">' + Object.keys(byDay).sort().reverse().map(function (d) {
      return '<div class="admin-day"><b>' + esc(d.slice(5)) + '</b><span>' + byDay[d].map(function (x) {
        var m = x.markedAt ? (x.wrong ? '错 ' + x.wrong : '全对') : x.skipped ? '没做' : '没打分'
        return '<i title="' + esc(fmtTime(x.printedAt)) + '">' + esc(x.title || MOD[x.module] || x.module) + ' <small>' + m + '</small></i>'
      }).join('') + '</span></div>'
    }).join('') + '</div>'
  }

  /* ---------- 视频（2026-12-01）：每个讲解视频几户看过、看到哪儿 ---------- */
  function lessonName(id) {
    var A = root.SumSum && root.SumSum.aoshu
    var o = A && A.OUTLINE ? A.OUTLINE.find(function (x) { return x.id === id }) : null
    return o ? A.lessonTag(o) + ' ' + o.name : id
  }
  function lessonNo(id) {
    var A = root.SumSum && root.SumSum.aoshu
    var i = A && A.OUTLINE ? A.OUTLINE.findIndex(function (x) { return x.id === id }) : -1
    return i < 0 ? 999 : i
  }
  function videosHTML() {
    if (!users) return '<p class="admin-note">账号列表没拉到，刷新试试。</p>'
    var keep = {}
    families().forEach(function (u) { keep[u.id] = true })
    var by = {}
    var V = root.SumSum && root.SumSum.aoshuVideos
    Object.keys((V && V.list) || {}).forEach(function (id) { by[id] = { id: id, dur: V.list[id], viewers: {}, done: {}, plays: 0, sum: 0, rows: 0, last: 0 } })
    ;(users.videoViews || []).forEach(function (x) {
      if (!keep[x.uid]) return
      var v = by[x.id] || (by[x.id] = { id: x.id, dur: '', viewers: {}, done: {}, plays: 0, sum: 0, rows: 0, last: 0 })
      v.viewers[x.uid] = true
      if (x.done) v.done[x.uid] = true
      v.plays += x.n
      v.sum += x.max
      v.rows++
      if (x.last > v.last) v.last = x.last
    })
    var list = Object.keys(by).map(function (k) { return by[k] }).sort(function (a, b) { return lessonNo(a.id) - lessonNo(b.id) })
    var any = list.some(function (v) { return v.rows })
    return '<p class="admin-stats">只记登录后在奥数页播放的（12-01 起）。「平均看到」是每个孩子最远看到的百分比取平均，90% 以上算看完。</p>' +
      (any ? '' : '<p class="admin-note">还没有人看过。</p>') +
      '<table class="admin-table"><thead><tr><th>课</th><th>时长</th><th>几户看过</th><th>看完</th><th>播放次数</th><th>平均看到</th><th>最近有人看</th></tr></thead><tbody>' +
      list.map(function (v) {
        var n = Object.keys(v.viewers).length
        return '<tr' + (n ? '' : ' class="admin-dim"') + '><td>' + esc(lessonName(v.id)) + '</td><td>' + esc(v.dur || '—') + '</td>' +
          '<td>' + (n || '—') + '</td><td>' + (n ? Object.keys(v.done).length : '—') + '</td>' +
          '<td>' + (v.plays || '—') + '</td><td>' + (v.rows ? Math.round(v.sum / v.rows) + '%' : '—') + '</td>' +
          '<td>' + (v.last ? esc(ago(v.last)) : '—') + '</td></tr>'
      }).join('') + '</tbody></table>'
  }

  /* ---------- 报错（2026-12-24，server/report.js）：同一处同一种问题一行，报的人多的在前 ---------- */
  var KIND = { sound: '读音不对', pinyin: '拼音不对', word: '词语或句子不合适', content: '内容写错了', question: '题目有错', answer: '答案错了',
    unclear: '看不懂', video: '讲解视频有错', look: '显示或打印不对', broken: '点了没反应', other: '其他' }
  function reportsHTML() {
    if (!reports) return '<p class="admin-note">报错没拉到，刷新试试。</p>'
    if (!reports.length) return '<p class="admin-note">没有要处理的报错。</p>'
    var many = reports.filter(function (g) { return g.people > 1 }).length
    return '<p class="admin-stats">待处理 <b>' + reports.length + '</b> 处，其中 <b>' + many + '</b> 处有 2 人以上报过，排在最前，先处理。核对后点「已改」或「没问题」收起。收起以后又有人报，会重新出现。</p>' +
      '<table class="admin-table admin-reports"><thead><tr><th>哪里</th><th>什么问题</th><th>几人报过</th><th>说了什么</th><th></th></tr></thead><tbody>' +
      reports.map(function (g, i) {
        var file = (g.items.find(function (x) { return x.ref.file }) || { ref: {} }).ref.file
        return '<tr><td><b>' + esc(g.module) + '</b><br>' + esc(g.spot || '—') + '</td>' +
          '<td>' + (KIND[g.kind] || esc(g.kind)) + (g.word ? '<br>' + esc(g.word) : '') +
            (file ? ' <button type="button" class="admin-btn" data-hear="' + esc(file) + '">听一下</button>' : '') + '</td>' +
          '<td class="admin-count' + (g.people > 1 ? ' many' : '') + '"><b>' + g.people + ' 人</b><small>共 ' + g.items.length + ' 条</small></td><td>' + g.items.map(reportItem).join('') + '</td>' +
          '<td class="admin-ops"><button type="button" class="admin-btn admin-btn-primary" data-report="' + i + '" data-status="fixed">已改</button> ' +
            '<button type="button" class="admin-btn" data-report="' + i + '" data-status="fine">没问题</button></td></tr>'
      }).join('') + '</tbody></table>'
  }
  function reportItem(x) {
    var r = x.ref
    return '<div class="admin-report"><p>' + (x.note ? esc(x.note) : '<small>没写</small>') + '</p><small>' + esc(x.email) + ' · ' + fmtTime(x.at) +
        (r.url ? ' · <a href="' + esc(r.url) + '" target="_blank" rel="noopener">打开那一页</a>' : '') + '</small>' +
      (r.text || r.set ? '<details><summary>当时的内容</summary><p>' + esc(r.text) + '</p>' +
        (r.sheet || r.set ? '<small>' + (r.sheet ? '纸号 ' + esc(r.sheet) + ' ' : '') + esc(r.set) + '</small>' : '') + '</details>' : '') + '</div>'
  }

  /* ---------- 邀请朋友 ---------- */
  var REF_STATE = { pending: ['等着用', 'claimed'], credited: ['已到账', 'activated'], expired: ['过期没用满', 'unused'], rejected: ['不算', 'revoked'], cancelled: ['已取消', 'revoked'] }
  var REF_WHY = { browser: '同一浏览器', email: '同一邮箱', again: '以前注册过' }
  function referralsHTML() {
    var d = referrals
    if (!d) return '<p class="admin-note">邀请记录没拉到，刷新试试。</p>'
    var f = d.funnel
    return '<div class="admin-tiles">' + tile(f.signed, '朋友注册', '验证了邮箱 ' + f.verified) + tile(f.used, '用过至少 1 天', '用满 2 天到账 ' + f.credited) +
        tile(f.paid, '后来付费', '') + tile(d.open, '还没换的积分', '已换出去 ' + d.days + ' 天') + '</div>' +
      '<h2 class="admin-h2">每人积分</h2>' + (d.people.length ? '<table class="admin-table"><thead><tr><th>账号</th><th>邀请了几人</th><th>剩余积分</th><th>换过几天</th></tr></thead><tbody>' +
        d.people.map(function (p) { return '<tr><td>' + esc(p.email) + '</td><td>' + p.friends + '</td><td>' + p.points + '</td><td>' + (p.days || '—') + '</td></tr>' }).join('') + '</tbody></table>' : '<p class="admin-note">还没有人得分。</p>') +
      '<h2 class="admin-h2">谁邀请了谁</h2>' + (d.refs.length ? '<table class="admin-table"><thead><tr><th>朋友</th><th>邀请人</th><th>注册</th><th>用了几天</th><th>结果</th><th></th></tr></thead><tbody>' +
        d.refs.map(function (r) {
          var s = REF_STATE[r.status] || [r.status, 'unused']
          return '<tr><td>' + (esc(r.friend) || '已注销') + (r.verified ? '' : ' <small>（没验证）</small>') + (r.paid ? ' <span class="badge badge-activated">付费</span>' : '') + (r.bonus ? ' <small>已奖励 ' + r.bonus + ' 分</small>' : '') + '</td><td>' + esc(r.by) + '</td><td>' + fmtTime(r.created_at) + '</td><td>' + r.days + '</td>' +
            '<td><span class="badge badge-' + s[1] + '">' + esc(s[0]) + '</span>' + (REF_WHY[r.reason] ? '<br><small>' + REF_WHY[r.reason] + '</small>' : '') + '</td>' +
            '<td class="admin-ops">' + (r.status === 'credited' || r.status === 'pending' ? '<button type="button" class="admin-btn admin-btn-danger" data-refcancel="' + esc(r.invitee) + '" data-back="' + (r.status === 'credited' ? 200 + r.bonus : 0) + '">取消</button>' : '') + '</td></tr>'
        }).join('') + '</tbody></table>' : '<p class="admin-note">还没有人用推荐码注册。</p>')
  }

  /* ---------- 邀请码 ---------- */
  function invitesHTML() {
    return '<form class="admin-form" id="admin-create">' +
        '<input type="text" name="note" placeholder="备注：发给谁（如 张三妈妈）" maxlength="100">' +
        '<select name="count"><option value="1">1 张</option><option value="2">2 张</option><option value="3">3 张</option><option value="5">5 张</option><option value="10">10 张</option><option value="20">20 张</option></select>' +
        '<button type="submit" class="admin-btn admin-btn-primary">生成</button>' +
      '</form>' +
      '<table class="admin-table"><thead><tr>' +
        '<th>邀请码</th><th>备注</th><th>状态</th><th>生成时间</th><th>占用（邮箱/时间）</th><th>激活时间</th><th>用得怎么样</th><th></th>' +
      '</tr></thead><tbody>' +
      (invites.length ? invites.map(rowHTML).join('') : '<tr><td colspan="8" class="admin-note">还没有邀请码，先生成几张。</td></tr>') +
      '</tbody></table>'
  }
  /* 领了邀请码的人用得怎么样：从用户列表里找同一个邮箱 */
  function useOf(email) {
    var u = users && email ? users.users.find(function (x) { return x.email === email }) : null
    if (!u) return '—'
    var s = STATUS[u.status] || ['', 'unused']
    return '<span class="badge badge-' + s[1] + '">' + s[0] + '</span> <small>最近打开 ' + ago(u.last_active) + '</small>'
  }

  /* 订单（2026-11-28 付费开通，server/pay-core.js）：7 天内可以点退款 */
  var ORDER_LABEL = { pending: '待付', paid: '已付', refunded: '已退款', mismatch: '金额不对' }
  function ordersHTML() {
    if (!orders) return '<p class="admin-note">订单没拉到，刷新试试。</p>'
    var paid = orders.filter(function (o) { return o.status === 'paid' })
    /* 人民币、美元分开合计（2026-11-29 加美元价） */
    var shown = orders.filter(function (o) { return o.status !== 'pending' }).concat(orders.filter(function (o) { return o.status === 'pending' }).slice(0, 10))
    return '<p class="admin-stats">已付 <b>' + paid.length + '</b> 单，共 <b>' + sumText(paid) + '</b>（不含已退款）。付款 7 天内可以退款。</p>' +
      (shown.length ? '<table class="admin-table"><thead><tr><th>订单号</th><th>邮箱</th><th>金额</th><th>状态</th><th>下单</th><th>付款</th><th></th></tr></thead><tbody>' +
        shown.map(function (o) {
          var canRefund = o.status === 'paid'
          var late = o.paid_at && Date.now() - o.paid_at > 7 * 86400 * 1000
          return '<tr><td><small>' + esc(o.id) + '</small></td><td>' + esc(o.email) + '</td>' +
            '<td>' + (o.amount / 100).toFixed(2) + ' ' + esc(o.currency) + '</td>' +
            '<td><span class="badge badge-' + (o.status === 'paid' ? 'activated' : o.status === 'refunded' ? 'revoked' : 'unused') + '">' + (ORDER_LABEL[o.status] || esc(o.status)) + '</span></td>' +
            '<td>' + fmtTime(o.created_at) + '</td><td>' + (o.paid_at ? fmtTime(o.paid_at) : '—') + '</td>' +
            '<td class="admin-ops">' + (canRefund ? '<button type="button" class="admin-btn admin-btn-danger" data-refund="' + esc(o.id) + '" data-late="' + (late ? 1 : 0) + '">退款</button>' : '') + '</td></tr>'
        }).join('') + '</tbody></table>' : '<p class="admin-note">还没有订单。</p>')
  }

  /* 人民币、美元分开合计（2026-11-29 加美元价） */
  function sumText(paid) {
    var sums = {}
    paid.forEach(function (o) { sums[o.currency] = (sums[o.currency] || 0) + o.amount })
    return Object.keys(sums).sort().map(function (c) { return c === 'USD' ? '$' + (sums[c] / 100).toFixed(2) : (sums[c] / 100).toFixed(2) + ' ' + (c === 'CNY' ? '元' : esc(c)) }).join(' + ') || '0.00 元'
  }

  async function load() {
    var res = await Promise.all([api('/api/admin/users'), api('/api/admin/orders'), api('/api/admin/invites'), api('/api/admin/roadmap'), api('/api/admin/reports'), api('/api/admin/referrals')])
    users = res[0].status === 200 ? res[0].body : null
    orders = res[1].status === 200 ? res[1].body.orders || [] : null
    roadmap = res[3].status === 200 ? res[3].body.items || [] : null
    reports = res[4].status === 200 ? res[4].body.groups || [] : null
    referrals = res[5].status === 200 ? res[5].body : null
    if (res[2].status !== 200) {
      doc.getElementById('admin-root').innerHTML = '<p class="admin-note">' + esc(res[2].body.error || '列表没拉到，刷新试试。') + '</p>'
      return
    }
    invites = res[2].body.invites || []
    /* 改了版本、备注后重拉：展开着的那个人先留着旧的纸，后台再刷新，免得闪一下 */
    var keep = openUid && sheetsOf[openUid]
    sheetsOf = {}
    if (keep) sheetsOf[openUid] = keep
    if (openUid) loadSheets(openUid)
    render()
  }
  async function loadSheets(uid) {
    var r = await api('/api/admin/users/sheets?id=' + encodeURIComponent(uid))
    sheetsOf[uid] = r.status === 200 ? { sheets: r.body.sheets || [], videos: r.body.videos || [] } : { sheets: [], videos: [] }
    render()
  }

  async function onCreate(e) {
    e.preventDefault()
    var f = e.target
    var r = await api('/api/admin/invites', { note: f.note.value.trim(), count: parseInt(f.count.value, 10) || 1 })
    if (r.status !== 200) { root.alert(r.body.error || '没生成成功，稍后再试。'); return }
    await load()
  }

  async function doRevoke(id) {
    var r = await api('/api/admin/invites/revoke', { id: id })
    if (r.status !== 200) { root.alert(r.body.error || '没作废成功，稍后再试。'); return }
    await load()
  }

  async function doBan(id, flag) {
    var r = await api('/api/admin/invites/ban', { id: id, banned: flag })
    if (r.status !== 200) { root.alert(r.body.error || '操作没成功，稍后再试。'); return }
    await load()
  }

  /* 备注格内直接改：点文字变输入框，回车/失焦保存，Esc 取消 */
  function startNoteEdit(el) {
    var id = el.dataset.editnote
    var v = invites.find(function (x) { return x.id === id })
    if (!v) return
    var td = el.parentNode
    td.innerHTML = '<input type="text" class="admin-note-input" maxlength="100" value="' + esc(v.note || '') + '">'
    var inp = td.firstChild
    inp.focus()
    inp.select()
    var done = false
    function save() {
      if (done) return
      done = true
      api('/api/admin/invites/note', { id: id, note: inp.value.trim() }).then(function (r) {
        if (r.status !== 200) root.alert(r.body.error || '备注没保存成功，稍后再试。')
        load()
      })
    }
    inp.addEventListener('blur', save)
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); save() }
      else if (e.key === 'Escape') { done = true; render() }
    })
  }

  function onRootClick(e) {
    var tb = e.target.closest('[data-tab]')
    if (tb) { tab = tb.dataset.tab; render(); return }
    var hr = e.target.closest('[data-hear]')
    if (hr) { new root.Audio('/img/shizi/audio/' + hr.dataset.hear + '.mp3').play().catch(function () { root.alert('这个录音放不出来。') }); return }
    var rp = e.target.closest('[data-report]')
    if (rp) {
      var g = reports[rp.dataset.report]
      rp.disabled = true
      api('/api/admin/reports', { module: g.module, spot: g.spot, kind: g.kind, word: g.word, last: g.last, status: rp.dataset.status }).then(function (r) {
        if (r.status !== 200) root.alert(r.body.error || '没收起来，稍后再试。')
        load()
      })
      return
    }
    var fl = e.target.closest('[data-filter]')
    if (fl) { filter = fl.dataset.filter; render(); return }
    var gt = e.target.closest('[data-goto]')
    if (gt) { tab = 'users'; filter = 'all'; openUser(gt.dataset.goto); return }
    var op = e.target.closest('[data-open]')
    if (op) { openUser(openUid === op.dataset.open ? '' : op.dataset.open); return }
    var hd = e.target.closest('[data-hide]')
    if (hd) { setHidden(hd.dataset.hide, hd.dataset.on === '1'); render(); return }
    var cp = e.target.closest('[data-copy]')
    if (cp) {
      root.navigator.clipboard.writeText(displayCode(cp.dataset.copy))
      var old = cp.textContent
      cp.textContent = '已复制 ✓'
      setTimeout(function () { cp.textContent = old }, 1200)
      return
    }
    var ed = e.target.closest('[data-editnote]')
    if (ed) { startNoteEdit(ed); return }
    var bn = e.target.closest('[data-ban]')
    if (bn && root.confirm('停用后这个账号立刻无法登录、也收不到任何邮件，确定？')) { doBan(bn.dataset.ban, true); return }
    var ub = e.target.closest('[data-unban]')
    if (ub && root.confirm('恢复这个账号的登录资格？')) { doBan(ub.dataset.unban, false); return }
    var pl = e.target.closest('[data-plan]')
    if (pl) {
      var full = pl.dataset.plan === 'full'
      if (!root.confirm(full ? '给这个账号开通永久会员？（要给一年的，生成一张邀请码发给 TA）' : '把这个账号改回免费版？打分、错题本、奥数第 4 课以后会锁上。')) return
      api('/api/admin/users/plan', { id: pl.dataset.uid, plan: pl.dataset.plan }).then(function (r) {
        if (r.status !== 200) root.alert(r.body.error || '操作没成功，稍后再试。')
        load()
      })
      return
    }
    var rc = e.target.closest('[data-refcancel]')
    if (rc) {
      if (!root.confirm(rc.dataset.back !== '0' ? '取消这笔邀请，扣回 ' + rc.dataset.back + ' 分？已经换掉的会员时间不收回。' : '取消这笔邀请？以后朋友用了也不给分。')) return
      rc.disabled = true
      api('/api/admin/referrals', { invitee: rc.dataset.refcancel }).then(function (r) {
        if (r.status !== 200) root.alert(r.body.error || '没取消成功，稍后再试。')
        load()
      })
      return
    }
    var rf = e.target.closest('[data-refund]')
    if (rf) {
      var warn = rf.dataset.late === '1' ? '这单付款已经超过 7 天。' : ''
      if (!root.confirm(warn + '全额退款，并取消这一年的会员？')) return
      rf.disabled = true
      api('/api/admin/orders/refund', { id: rf.dataset.refund }).then(function (r) {
        if (r.status !== 200) root.alert(r.body.error || '退款没成功，稍后再试。')
        load()
      })
      return
    }
    var rv = e.target.closest('[data-revoke]')
    if (rv && root.confirm('作废后这张码就再也没人能用了，确定？')) doRevoke(rv.dataset.revoke)
  }

  function openUser(uid) {
    openUid = uid
    if (uid && !sheetsOf[uid]) loadSheets(uid)
    render()
  }

  async function boot() {
    var r = await api('/api/auth/me')
    var el = doc.getElementById('admin-root')
    if (r.status !== 200 || !r.body.ok) {
      el.innerHTML = '<p class="admin-note">请先回<a href="index.html">首页</a>登录站长账号，再打开这个页面。</p>'
      return
    }
    if (!r.body.admin) {
      el.innerHTML = '<p class="admin-note">这个页面只有管理员能看。</p>'
      return
    }
    el.addEventListener('click', onRootClick)
    await load()
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot)
  else boot()
})(window)
