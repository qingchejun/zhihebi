/**
 * 全站 localStorage 写入的统一收口（2026-11 账号同步起）。
 *
 * 为什么要有它：云同步按「每键最后写入时间」（LWW）合并，写入时间必须和写入动作
 * 绑在一起记，散在各模块的 localStorage.setItem 做不到。所有 sumsum:* 的写入
 * （设置、进度、错字集……）都走这里：真正写 localStorage 的同时把 mtime 记进
 * sumsum:sync:meta，并广播给订阅者（js/sync.js 拿它做防抖推送）。
 *
 * mtime 表本身不进备份也不进同步（js/backup.js 的 SKIP 同款），不然导入老备份
 * 会把别台机器的时间戳一起搬进来。
 *
 * 本文件无 DOM 依赖；localStorage 不可用（隐私模式）时写操作静默失败，
 * 页面照常可用，只是同步不了。
 */
;(function (root) {
  'use strict'

  var META_KEY = 'sumsum:sync:meta'
  /* 本机这份数据属于哪个账号（小写邮箱）。只在本机、不同步不备份：换账号登录时据此先清本机，
     否则上一个人的进度会被当成新账号的推上云端 */
  var OWNER_KEY = 'sumsum:sync:owner'
  var SKIP = { 'sumsum:help:seen': true, 'sumsum:sync:meta': true, 'sumsum:sync:owner': true }

  var listeners = [] /* 拿真实键名（同步用） */
  var appListeners = [] /* 拿当前孩子的键名（各页面用） */

  /* ---------------- 多孩子（2026-11-29 会员第 6 期） ----------------
   * 一个账号最多 3 个孩子。大宝沿用原来的键名（老数据一条不搬）；二宝、三宝的键在 sumsum: 后面加孩子编号：
   *   sumsum:kousuan:mode:v1  →  sumsum:kid2:kousuan:mode:v1
   * 各页面照旧用原来的键名读写（get / set / remove / keys），这里按「现在是哪个孩子」换成真实键名。
   * 同步、备份、换账号清本机用 store.raw（真实键名，所有孩子一起）。
   * 全家共用、不分孩子的键：档案本身（里面是孩子名单）、同步记录、看过的说明、新手引导。
   * 这台设备现在是哪个孩子记在 localStorage zhb-kid（只在本机，不同步）：电脑上选二宝，手机上不跟着变。
   * 只有会员能切到二宝、三宝；会员到期后回到大宝，二宝三宝的记录留着。
   */
  var KID_LOCAL = 'zhb-kid'
  var KID_RE = /^sumsum:(kid\d+):/
  var PROFILE_KEY = 'sumsum:profile:v1'
  function family(k) {
    return k === PROFILE_KEY || k === 'sumsum:guide:v1' || k === 'sumsum:today:intro:v1' || k.indexOf('sumsum:sync:') === 0 || k.indexOf('sumsum:help:seen') === 0
  }
  /* 档案里登记过的孩子编号（大宝 kid1 = 不加前缀） */
  function kidIds() {
    var out = ['kid1']
    try {
      var p = JSON.parse(root.localStorage.getItem(PROFILE_KEY))
      ;(p && Array.isArray(p.kids) ? p.kids : []).forEach(function (k, i) {
        if (i > 0 && k && /^kid\d+$/.test(k.id) && out.indexOf(k.id) < 0) out.push(k.id)
      })
    } catch (e) { /* 读不了就只有大宝 */ }
    return out
  }
  function readKid() {
    var v = ''
    try { v = root.localStorage.getItem(KID_LOCAL) || '' } catch (e) { /* 隐私模式 */ }
    if (!/^kid\d+$/.test(v) || v === 'kid1') return 'kid1'
    if (root.__SUMSUM_PLAN !== 'full') return 'kid1' /* 没登录、免费版、会员到期：只有大宝 */
    return kidIds().indexOf(v) >= 0 ? v : 'kid1'
  }
  var kid = readKid()
  function scoped(k) {
    if (kid === 'kid1' || typeof k !== 'string' || k.indexOf('sumsum:') !== 0 || KID_RE.test(k) || family(k)) return k
    return 'sumsum:' + kid + ':' + k.slice(7)
  }
  /* 真实键名 → { kid, key }（key 是去掉孩子编号的键名） */
  function split(raw) {
    var m = KID_RE.exec(raw)
    return m ? { kid: m[1], key: 'sumsum:' + raw.slice(m[0].length) } : { kid: 'kid1', key: raw }
  }
  function mine(raw) {
    if (typeof raw !== 'string') return false
    return split(raw).kid === kid
  }

  function syncable(k) {
    return typeof k === 'string' && k.indexOf('sumsum:') === 0 && !SKIP[k]
  }

  function loadMeta() {
    try {
      var v = root.localStorage.getItem(META_KEY)
      var o = v ? JSON.parse(v) : null
      return o && typeof o === 'object' ? o : {}
    } catch (e) {
      return {}
    }
  }

  function saveMeta(m) {
    try {
      root.localStorage.setItem(META_KEY, JSON.stringify(m))
    } catch (e) { /* 存不了就没记上，最多少同步一次 */ }
  }

  function fire(raw) {
    for (var i = 0; i < listeners.length; i++) listeners[i](raw)
    if (!mine(raw) && !family(raw)) return
    var key = split(raw).key
    for (var j = 0; j < appListeners.length; j++) appListeners[j](key)
  }

  /* ---------------- 嵌入模式（2026-12-23） ----------------
   * 今天页把板块页藏在 iframe 里出题（name="zhb-embed:板块"），再把纸搬过去看、去打印。这时：
   *   设置类的写入只留在这一页的内存里（不然份数、答案、列数会写回板块自己的设置，还同步到云端）；
   *   进度类的（KEEP：识字卷和错字集、奥数当天定死的卷、拼音卷、纸记录）交给今天页的 store 写，由它负责同步。
   * 开始时内存里先铺好今天页给的设置（today.js 的 todayEmbed）。
   */
  var KEEP = /^sumsum:(?:kid\d+:)?(?:aoshu:(?:composite-day|batches)|pinyin:(?:sheet|mark)|shizi:(?:daily|wrong|picks|undo|log)|sheet):/
  var embed = (function () {
    try {
      var m = /^zhb-embed:([a-z]+)$/.exec(root.name || '')
      if (!m || !root.parent || root.parent === root) return null
      var up = root.parent.SumSum
      var given = up.todayEmbed(m[1])
      root.__SUMSUM_PLAN = root.parent.__SUMSUM_PLAN /* 离线缓存里的旧网页可能写着旧版本 */
      kid = readKid()
      var out = Object.assign({}, given, { mem: {}, up: up })
      Object.keys(given.overlay || {}).forEach(function (k) { out.mem[scoped(k)] = JSON.stringify(given.overlay[k]) })
      return out
    } catch (e) {
      return null
    }
  })()

  function readItem(key) {
    if (embed && Object.prototype.hasOwnProperty.call(embed.mem, key)) return embed.mem[key]
    return root.localStorage.getItem(key)
  }

  function rawGet(key) {
    try {
      var v = readItem(key)
      return v == null ? null : JSON.parse(v)
    } catch (e) {
      return null
    }
  }

  function rawGetString(key) {
    try {
      return readItem(key)
    } catch (e) {
      return null
    }
  }

  function rawSet(key, value) {
    if (embed) {
      if (KEEP.test(key)) embed.up.store.raw.set(key, value)
      else embed.mem[key] = JSON.stringify(value)
      return
    }
    var had = rawGetString(key)
    try {
      root.localStorage.setItem(key, JSON.stringify(value))
    } catch (e) {
      return
    }
    if (syncable(key)) {
      var m = loadMeta()
      /* 内容一个字没变就不算改动：各板块一打开就会把设置原样存一遍，那时还没从云端拉，
         盖了「现在」会压过手机刚改的（2026-12-23：手机打分自动加进综合卷的课，被电脑一开页就盖回去） */
      if (had === JSON.stringify(value) && key in m) return
      /* 首次写入 = 播种（页面加载生成的默认值/当日卷）：mtime 记 1，
         任何云端真实数据都 newer；键已存在再写才是用户改动，盖「现在」。
         没有这条，新机器一打开页面就把空错字集标成最新，登录后会反过来盖掉云端。 */
      m[key] = had == null ? 1 : Date.now()
      saveMeta(m)
      fire(key)
    }
  }

  /*
   * 档案（孩子名单）整条同步、后写的赢：一台设备加了二宝，另一台旧设备随后自动换学期写了档案，
   * 二宝就会从名单上消失。所以拉下来的档案和本机的按孩子编号合并：两边都有的孩子用云端的，
   * 只有一边有的留着；删掉的孩子记在 gone 里，哪边都不再加回来（2026-11-29 复审）。
   */
  function kidKey(k, i) { return k && /^kid\d+$/.test(String(k.id || '')) ? k.id : (i === 0 ? 'kid1' : '') }
  function mergeProfile(localRaw, remoteRaw) {
    var a, b
    try { a = JSON.parse(localRaw) } catch (e) { a = null }
    try { b = JSON.parse(remoteRaw) } catch (e) { b = null }
    if (!a || !Array.isArray(a.kids) || !b || !Array.isArray(b.kids)) return remoteRaw
    var gone = {}
    ;[].concat(a.gone || [], b.gone || []).forEach(function (id) { if (/^kid\d+$/.test(String(id))) gone[id] = 1 })
    var out = []
    var seen = {}
    b.kids.forEach(function (k, i) {
      var id = kidKey(k, i)
      if (!id || gone[id] || seen[id]) return
      seen[id] = 1
      out.push(id === 'kid1' && k && !k.id ? Object.assign({}, k, { id: 'kid1' }) : k)
    })
    a.kids.forEach(function (k, i) {
      var id = kidKey(k, i)
      if (!id || gone[id] || seen[id]) return
      seen[id] = 1
      if (id === 'kid1') out.unshift(k)
      else out.push(k)
    })
    var merged = Object.assign({}, b, {
      kids: out,
      seq: Math.max(Number(a.seq) || 1, Number(b.seq) || 1),
      gone: Object.keys(gone)
    })
    if (!merged.gone.length) delete merged.gone
    return JSON.stringify(merged)
  }

  /* 名单本身（孩子编号 + 删掉的编号）：合并后名单和云端一样就照常写，不算本机改动 */
  function rosterOf(json) {
    try {
      var p = JSON.parse(json)
      var ks = (p && Array.isArray(p.kids) ? p.kids : []).map(kidKey).join(',')
      return ks + '|' + (p && Array.isArray(p.gone) ? p.gone.slice().sort().join(',') : '')
    } catch (e) { return '' }
  }

  /* 同步拉取专用：云端赢了就写本地，mtime 记云端的 updated_at，不再触发推送 */
  function applyRemote(key, raw, mtime) {
    if (key === PROFILE_KEY) {
      var local = rawGetString(key)
      var merged = local == null ? raw : mergeProfile(local, raw)
      if (merged !== raw && rosterOf(merged) !== rosterOf(raw)) {
        /* 合并出了云端没有的孩子：按本机改动处理（盖现在、推上去） */
        try { root.localStorage.setItem(key, merged) } catch (e) { return }
        var mm = loadMeta()
        mm[key] = Math.max(Date.now(), Number(mtime) + 1)
        saveMeta(mm)
        fire(key)
        return
      }
    }
    try {
      root.localStorage.setItem(key, raw)
    } catch (e) {
      return
    }
    if (syncable(key)) {
      var m = loadMeta()
      m[key] = mtime
      saveMeta(m)
    }
  }

  function rawRemove(key) {
    if (embed) {
      if (KEEP.test(key)) embed.up.store.raw.remove(key)
      else embed.mem[key] = null
      return
    }
    try {
      root.localStorage.removeItem(key)
    } catch (e) {
      return
    }
    if (syncable(key)) {
      var m = loadMeta()
      delete m[key]
      saveMeta(m)
      fire(key)
    }
  }

  /* 导入备份后给备份里的键盖「现在」：导入是用户的明确意图，这些值要压过云端 */
  function noteImport(data) {
    var m = loadMeta()
    var hit = false
    Object.keys(data).forEach(function (k) {
      if (syncable(k)) {
        m[k] = Date.now()
        hit = true
      }
    })
    if (hit) saveMeta(m)
  }

  /* 首登确认选「本机为准」后用：给指定键盖现在的时间，让它们赢过云端 */
  function stampNow(keys) {
    if (embed) return embed.up.store.raw.stampNow(keys.filter(function (k) { return KEEP.test(k) }))
    var m = loadMeta()
    var hit = false
    keys.forEach(function (k) {
      if (syncable(k)) {
        m[k] = Date.now()
        hit = true
      }
    })
    if (hit) saveMeta(m)
  }

  function meta() {
    return loadMeta()
  }

  /* 现存的所有可同步键。直接扫 localStorage：老数据没走 set、meta 里没有它们 */
  function rawKeys() {
    var out = []
    try {
      for (var i = 0; i < root.localStorage.length; i++) {
        var k = root.localStorage.key(i)
        if (syncable(k)) out.push(k)
      }
    } catch (e) { /* 读不了就当没有 */ }
    return out
  }

  function owner() {
    try { return root.localStorage.getItem(OWNER_KEY) } catch (e) { return null }
  }
  function setOwner(v) {
    try { root.localStorage.setItem(OWNER_KEY, v) } catch (e) { /* 存不了就算了 */ }
  }
  /* 清掉本机全部练习数据和同步时间表（不广播：清的是别人的数据，不能触发推送） */
  function wipe() {
    rawKeys().forEach(function (k) {
      try { root.localStorage.removeItem(k) } catch (e) { /* 忽略 */ }
    })
    try { root.localStorage.removeItem(META_KEY) } catch (e) { /* 忽略 */ }
    /* 换账号：上一个人选的「现在是二宝」也清掉，免得新账号一进来就是二宝 */
    try { root.localStorage.removeItem(KID_LOCAL) } catch (e) { /* 忽略 */ }
    kid = 'kid1'
  }

  function onChange(fn) {
    appListeners.push(fn)
    return fn
  }
  function onRawChange(fn) {
    listeners.push(fn)
    return fn
  }

  /* 各页面用：键名按当前孩子换算 */
  function get(k) { return rawGet(scoped(k)) }
  function getString(k) { return rawGetString(scoped(k)) }
  function set(k, v) { rawSet(scoped(k), v) }
  function remove(k) { rawRemove(scoped(k)) }
  /* 当前孩子的键（去掉孩子编号）。大宝的也含全家共用的键，二宝三宝的不含 */
  function keys() {
    return rawKeys().filter(function (r) { return split(r).kid === kid }).map(function (r) { return split(r).key })
  }

  /* 当前孩子的只读「localStorage」：给要 getItem / key / length 的老读法用（今天页、拼音），键名不带孩子编号 */
  function asStorage() {
    var ks = keys()
    return {
      get length() { return ks.length },
      key: function (i) { return ks[i] == null ? null : ks[i] },
      getItem: function (k) { return getString(k) }
    }
  }

  /* 切换孩子：记在本机，页面要重新打开才生效（各板块只在加载时读存储） */
  function setKid(id) {
    try {
      if (!id || id === 'kid1') root.localStorage.removeItem(KID_LOCAL)
      else root.localStorage.setItem(KID_LOCAL, id)
    } catch (e) { /* 存不了就不切 */ }
    kid = readKid()
    return kid
  }
  /* 只这一页用别的孩子（扫码打分：纸是二宝的，就记到二宝名下），不改本机记着的 */
  function useKid(id) {
    kid = /^kid\d+$/.test(id) ? id : 'kid1'
  }
  /* 这个键（去掉孩子编号的键名）在哪个孩子名下：先看当前孩子，再看别的。都没有 → '' */
  function findKid(k) {
    if (rawGetString(scoped(k)) !== null) return kid
    var ids = kidIds()
    for (var i = 0; i < ids.length; i++) {
      var r = ids[i] === 'kid1' ? k : 'sumsum:' + ids[i] + ':' + k.slice(7)
      if (rawGetString(r) !== null) return ids[i]
    }
    return ''
  }
  /* 删掉一个孩子的全部记录：写成 null（同步只会覆盖、不会删，写空值才能把云端那份也清掉） */
  function clearKid(id) {
    if (!/^kid\d+$/.test(id) || id === 'kid1') return 0
    var n = 0
    rawKeys().forEach(function (r) {
      if (split(r).kid === id && rawGetString(r) !== 'null') { rawSet(r, null); n++ }
    })
    return n
  }

  root.SumSum = root.SumSum || {}
  var raw = {
    META_KEY: META_KEY,
    syncable: syncable,
    get: rawGet,
    getString: rawGetString,
    set: rawSet,
    applyRemote: applyRemote,
    remove: rawRemove,
    noteImport: noteImport,
    stampNow: stampNow,
    keys: rawKeys,
    meta: meta,
    owner: owner,
    setOwner: setOwner,
    wipe: wipe,
    onChange: onRawChange
  }
  root.SumSum.store = {
    META_KEY: META_KEY,
    syncable: syncable,
    get: get,
    getString: getString,
    set: set,
    remove: remove,
    keys: keys,
    onChange: onChange,
    /* 同步、备份、换账号用（真实键名、所有孩子） */
    raw: raw,
    applyRemote: applyRemote,
    noteImport: noteImport, /* 备份里是真实键名 */
    stampNow: function (ks) { return stampNow((ks || []).map(scoped)) },
    meta: meta,
    owner: owner,
    setOwner: setOwner,
    wipe: wipe,
    /* 多孩子 */
    kid: function () { return kid },
    asStorage: asStorage,
    kidIds: kidIds,
    setKid: setKid,
    useKid: useKid,
    findKid: findKid,
    clearKid: clearKid,
    split: split,
    mergeProfile: mergeProfile,
    scoped: scoped,
    embed: embed, /* 藏在今天页里出题时才有，见「嵌入模式」 */
    KID_LOCAL: KID_LOCAL
  }
})(typeof window !== 'undefined' ? window : globalThis)
