/*
 * 离线缓存（Service Worker，2026-11-29 国内提速第一步）。
 *
 * 为什么要它：国内连 Cloudflare 走的是美国洛杉矶机房，实测丢包 45%，一个 7KB 小文件中位 2.5 秒，
 * 网页偶尔 20 多秒、请求偶尔 30 秒没回应。线路改不了，就让常来的家长少走这条线：
 *
 *   网页（导航请求）：先上网取；2.5 秒还没回来，就先拿上次存的同一页顶上（立刻能用），网上那份回来后悄悄存好，
 *     下次打开就是新的。网速正常时永远是新的，上线新版本不用多开一次。
 *     只存服务器标了 X-ZHB-Page 的页（正常放行的板块页、首页；上锁页、跳转不存），按路径存，不管 ?seed= 这些参数。
 *     拿旧页顶上时，往网页里塞一句 window.__SUMSUM_STALE=1：js/account.js 会在后台重新问一次登录态，
 *     和旧页里写的不一样（换了账号、开了会员、过期）就清掉存的网页再刷新——不会拿着旧身份一直用。
 *   带指纹（?v=）的 js/css：内容永远不变，存了就直接用；同一个文件的旧指纹顺手删掉。
 *   字体、图标、图片：先用存的，后台再取一份更新。没带指纹的 js/css 不存（怕新旧对不上）。
 *   今天页藏着的板块页（?embed=1）：今天页一打开就先把它们一起取回来（js/today.js warm），等真打开时直接用刚取的那份，
 *     不用再等一趟网。只放在内存里、只用一次、一分钟作废，所以登录态和版本都是新的。
 *   接口（/api/）、视频（/v/）、统计（/nx/）、别的网站：一概不管，照常走网络。
 *
 * 只在正式域名上注册（js/account.js），本机测试默认不装，免得挡住测试脚本拦截请求。
 * 改了这个文件要改 VERSION：浏览器发现文件变了才会换新的。
 */
'use strict'

var VERSION = 'zhb-sw-3'
var PAGES = 'zhb-pages'
var ASSETS = 'zhb-assets'
var PAGE_WAIT = 2500

self.addEventListener('install', function () {
  self.skipWaiting()
})

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (n) {
        if (n !== PAGES && n !== ASSETS) return caches.delete(n)
      }))
    }).then(function () { return self.clients.claim() })
  )
})

/* 页面让清掉存的网页（换账号、开会员后，js/account.js 也会直接 caches.delete） */
self.addEventListener('message', function (e) {
  if (e.data === 'zhb-clear-pages') caches.delete(PAGES)
})

self.addEventListener('fetch', function (e) {
  var req = e.request
  if (req.method !== 'GET') return
  var url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  var p = url.pathname
  if (/^\/(api|v|nx|cdn-cgi)\//.test(p) || p === '/sw.js') return
  if (req.mode === 'navigate') {
    e.respondWith(page(e, url))
    return
  }
  if (isEmbed(url)) {
    e.respondWith(warm(e, req))
    return
  }
  if (/^\/(js|css)\//.test(p) && /[?&]v=[0-9a-f]{6,}/.test(url.search)) {
    e.respondWith(stamped(req, url))
    return
  }
  /* 没带指纹的 js/css（按需加载的脚本）不管：先用旧的会和新页面对不上 */
  if (/^\/(fonts|icons|img)\//.test(p)) e.respondWith(fresh(e, req))
})

function isEmbed(url) { return /[?&]embed=1(&|$)/.test(url.search) }

function pageKey(url) {
  /* 今天页藏着的板块页（?embed=1，js/today-list.js）没有访问统计，和正常打开的分开存 */
  return url.origin + url.pathname + (isEmbed(url) ? '?embed=1' : '')
}

/* 今天页提前取的板块页：完整网址 → { t, res }。res 可能还在路上，真打开时接着等同一趟 */
var warmed = {}
var WARM_MS = 60000

function warm(e, req) {
  var net = fetch(req)
  warmed[req.url] = { t: Date.now(), res: net.then(function (r) { return r.clone() }) }
  e.waitUntil(warmed[req.url].res.then(function () {}, function () {}))
  return net
}
/* 有提前取好的就用；没有、过期、没取成、不是正常放行的网页（跳转、上锁页）都照常上网取 */
function load(req) {
  var w = warmed[req.url]
  delete warmed[req.url]
  if (!w || Date.now() - w.t > WARM_MS) return fetch(req)
  return w.res.then(function (r) { return storable(r) ? r : fetch(req) }, function () { return fetch(req) })
}
function storable(res) {
  return res.status === 200 && res.type === 'basic' && !res.redirected && res.headers.get('X-ZHB-Page') === '1'
}

function page(e, url) {
  var key = pageKey(url)
  var net = load(e.request).then(function (res) {
    if (storable(res)) {
      var copy = res.clone()
      caches.open(PAGES).then(function (c) { return c.put(key, copy) })
    }
    return res
  })
  e.waitUntil(net.then(function () {}, function () {}))
  return new Promise(function (resolve, reject) {
    var done = false
    function useCache(orElse) {
      caches.open(PAGES).then(function (c) { return c.match(key) }).then(function (hit) {
        if (done) return
        if (hit) { done = true; resolve(markStale(hit)); return }
        if (orElse) orElse()
      }, function () { if (orElse) orElse() })
    }
    var timer = setTimeout(function () { useCache(null) }, PAGE_WAIT)
    net.then(function (res) {
      clearTimeout(timer)
      if (!done) { done = true; resolve(res) }
    }, function (err) {
      clearTimeout(timer)
      /* 断网 / 连不上：有存的就用，没有就照常报错 */
      useCache(function () { if (!done) { done = true; reject(err) } })
    })
  })
}

/* 旧网页里塞一句标记，js/account.js 看到会在后台核对登录态 */
function markStale(res) {
  return res.text().then(function (html) {
    var tag = '<script>window.__SUMSUM_STALE=1</script>'
    var out = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, function (m) { return m + tag }) : tag + html
    return new Response(out, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
  })
}

function stamped(req, url) {
  return caches.open(ASSETS).then(function (c) {
    return c.match(req).then(function (hit) {
      if (hit) return hit
      return fetch(req).then(function (res) {
        if (res.status === 200 && res.type === 'basic') {
          var copy = res.clone()
          /* 同一个文件只留最新指纹 */
          c.keys().then(function (keys) {
            keys.forEach(function (k) {
              var ku = new URL(k.url)
              if (ku.pathname === url.pathname && ku.search !== url.search) c.delete(k)
            })
          })
          c.put(req, copy)
        }
        return res
      })
    })
  })
}

function fresh(e, req) {
  return caches.open(ASSETS).then(function (c) {
    return c.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res.status === 200 && res.type === 'basic') c.put(req, res.clone())
        return res
      })
      if (hit) {
        e.waitUntil(net.then(function () {}, function () {}))
        return hit
      }
      return net
    })
  })
}
