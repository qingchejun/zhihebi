/**
 * 账号：浏览器端只做一层 PBKDF2（SHA-256、60 万轮、盐=小写邮箱+固定串），
 * 明文密码不出浏览器，服务器再叠一层 SHA-256。API 封装带登录态广播，
 * UI（account-ui.js）只认这里的 state 与 onChange。
 */
;(function (root) {
  'use strict'

  var SALT_SUFFIX = 'lianxizhi-account-v1'
  var ITER = 600000

  function normEmail(v) {
    return String(v || '').trim().toLowerCase()
  }
  function validEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim())
  }
  function validPassword(p) {
    return typeof p === 'string' && p.length >= 8
  }

  var te = new TextEncoder()
  function toHex(buf) {
    return Array.from(new Uint8Array(buf)).map(function (b) {
      return (b < 16 ? '0' : '') + b.toString(16)
    }).join('')
  }

  async function hashPassword(email, password) {
    var key = await root.crypto.subtle.importKey('raw', te.encode(password), 'PBKDF2', false, ['deriveBits'])
    var bits = await root.crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: te.encode(normEmail(email) + SALT_SUFFIX), iterations: ITER },
      key, 256
    )
    return toHex(bits)
  }

  /*
   * 网络请求。国内连海外线路丢包重（2026-11-29 实测请求偶尔 30 秒没回应），所以加超时：
   * 读（GET）10 秒没回来就放弃重发一次；写（POST）给 20 秒、不重发（免得重复提交），超时就报错，
   * 由调用的地方提示「网络不好，再试一次」。测试传进来的 fetchFn 不加超时。
   */
  var GET_WAIT = 10000
  var POST_WAIT = 20000
  function timed(f, path, opts, wait) {
    if (typeof root.AbortController !== 'function') return f(path, opts)
    var ctl = new root.AbortController()
    var t = setTimeout(function () { ctl.abort() }, wait)
    return f(path, Object.assign({}, opts, { signal: ctl.signal })).then(
      function (r) { clearTimeout(t); return r },
      function (e) { clearTimeout(t); throw e }
    )
  }

  async function request(path, body, fetchFn) {
    var f = fetchFn || root.fetch
    var get = body === undefined
    var opts = {
      method: get ? 'GET' : 'POST',
      credentials: 'same-origin',
      headers: get ? {} : { 'Content-Type': 'application/json' },
      body: get ? undefined : JSON.stringify(body)
    }
    var r
    if (fetchFn) {
      r = await f(path, opts)
    } else if (get) {
      try {
        r = await timed(f, path, opts, GET_WAIT)
      } catch (e) {
        r = await timed(f, path, opts, GET_WAIT)
      }
    } else {
      r = await timed(f, path, opts, POST_WAIT)
    }
    var text = await r.text()
    var data = null
    try {
      data = text ? JSON.parse(text) : {}
    } catch (e) {
      data = {}
    }
    return { status: r.status, body: data }
  }

  var state = { loggedIn: false, email: '', admin: false, plan: '', base: '', fullUntil: 0, trial: false }
  var listeners = []
  /* plan：free = 免费版（口算、数独和游戏组），full = 会员；没给就沿用服务器写进网页的 __SUMSUM_PLAN */
  /* base / fullUntil：账号本身的版本和会员到期日（2026-11-27 起免费账号注册送 7 天体验），「今天」页写还剩几天 */
  function setLogin(email, admin, plan, base, fullUntil, trial) {
    state.base = !email ? '' : (base === 'free' || base === 'full' ? base : (plan === 'free' ? 'free' : 'full'))
    state.fullUntil = !email ? 0 : Number(fullUntil) || 0
    state.trial = !!email && !!trial /* 这个到期日是注册送的 7 天体验，不是一年会员 */
    state.loggedIn = !!email
    state.email = email || ''
    state.admin = !!email && !!admin
    state.plan = !email ? '' : (plan === 'free' || plan === 'full' ? plan : (root.__SUMSUM_PLAN || 'full'))
    if (email) root.__SUMSUM_PLAN = state.plan
    listeners.forEach(function (fn) { fn(state) })
  }

  /* 页面打开先探一下登录态（me 401 = 没登录，不算错） */
  async function init(fetchFn) {
    /* 服务器发网页时已经验过登录、写进了页面（functions/_middleware.js），直接用，省一个请求。
       只用一次：之后（测试里、或没注入的页面）照常问 /api/auth/me */
    var pre = !fetchFn && root.__SUMSUM_ME
    if (pre && typeof pre === 'object') {
      root.__SUMSUM_ME = null
      if (pre.ok) setLogin(pre.email, pre.admin, pre.plan, pre.base, pre.full_until, pre.trial)
      if (pre.ok && typeof pre.moveTo === 'string') state.moveTo = pre.moveTo /* 旧网址：同步完要跳到新网址（account-ui） */
      /* 为什么又要登录：被第 4 台设备挤掉 / 设备上限上线前的旧登录（登录页说一句，account-ui） */
      state.why = pre.ok ? '' : pre.kicked ? 'kicked' : pre.relogin ? 'relogin' : ''
      if (root.SumSum.store && root.SumSum.store.embed) return state /* 藏在今天页里出题：登录态由今天页核对 */
      if (root.__SUMSUM_STALE) checkStale(whoOf(pre))
      else rememberWho(whoOf(pre))
      return state
    }
    var r = await request('/api/auth/me', undefined, fetchFn)
    if (r.status === 200 && r.body.ok) setLogin(r.body.email, r.body.admin, r.body.plan, r.body.base, r.body.full_until, r.body.trial)
    return state
  }


  /* ---------- 离线缓存（sw.js）配合，2026-11-29 ----------
     网慢时 sw.js 会先拿上次存的网页顶上（页面里有 __SUMSUM_STALE）。那份网页里写的登录态可能过时了：
     后台再问一次，对不上就清掉存的网页、重新打开。正常打开的网页则记下「这台电脑现在是谁」，
     换了人 / 开了会员 / 过期了，就把以前存的网页清掉（它们属于原来的身份）。 */
  var WHO_KEY = 'zhb-who'
  function whoOf(me) {
    return me && me.ok ? [me.email, me.plan, me.base, me.full_until].join('|') : ''
  }
  function clearPages() {
    try { if (root.caches) return root.caches.delete('zhb-pages') } catch (e) {}
    return Promise.resolve()
  }
  function rememberWho(who) {
    try {
      var old = root.localStorage.getItem(WHO_KEY)
      if (old !== null && old !== who) clearPages()
      root.localStorage.setItem(WHO_KEY, who)
    } catch (e) {}
  }
  function checkStale(cachedWho) {
    request('/api/auth/me').then(function (r) {
      var now = whoOf(r.status === 200 ? r.body : null)
      if (now === cachedWho) return
      try { root.localStorage.setItem(WHO_KEY, now) } catch (e) {}
      clearPages().then(function () { root.location.reload() })
    }, function () {})
  }
  /* 只在正式网站装离线缓存；本机测试要试，localStorage 里设 zhb-sw=1 */
  function registerSW() {
    try {
      var nav = root.navigator
      if (!nav || !nav.serviceWorker || !root.location) return
      var host = root.location.hostname
      var on = host === 'zhihebi.com' || /\.zhihebi\.com$/.test(host) || root.localStorage.getItem('zhb-sw') === '1'
      if (!on) return
      root.addEventListener('load', function () { nav.serviceWorker.register('/sw.js').catch(function () {}) })
    } catch (e) {}
  }
  if (root.document) registerSW()

  /* 只有服务器确认清掉了登录 cookie 才算退出；断网 / 出错就抛出，由界面提示重试（共用电脑时别让人误以为退出了） */
  async function logout(fetchFn) {
    var r = await request('/api/auth/logout', {}, fetchFn)
    if (r.status !== 200) throw new Error('logout failed: ' + r.status)
    clearPages()
    setLogin('')
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.account = {
    normEmail: normEmail,
    validEmail: validEmail,
    validPassword: validPassword,
    hashPassword: hashPassword,
    request: request,
    init: init,
    logout: logout,
    setLogin: setLogin,
    state: state,
    onChange: function (fn) {
      if (typeof fn === 'function') listeners.push(fn)
    }
  }
})(typeof window !== 'undefined' ? window : globalThis)
