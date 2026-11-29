/* 周报退订（server/weekly.js unsubToken）。GET 只显示一页确认（邮箱的链接预取不会误退订），
   页面上点按钮 POST 才真的改；也能点「继续收」改回来 */
import { json, readBody } from '../../../server/http.js'
import { repo } from '../../../server/repo-d1.js'
import { readUnsubToken } from '../../../server/weekly.js'

const PAGE = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>周报邮件 · 纸和笔</title><style>
body{margin:0;font:16px/1.7 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;background:#eceef1;color:#1a1d23}
main{max-width:420px;margin:12vh auto;padding:28px;background:#fff;border:1px solid #d9dde3;border-radius:12px}
h1{margin:0 0 8px;font-size:20px}p{margin:0 0 16px;color:#4a505b}
button{font:inherit;padding:9px 18px;border-radius:8px;border:1px solid #c9ced6;background:#fff;cursor:pointer}
button.main{background:#2a55c9;border-color:#2a55c9;color:#fff}a{color:#2a55c9}</style></head><body><main>
<h1 id="t">不再收每周报告？</h1><p id="m">每周一早上的周报邮件会停掉，账号和练习记录都不受影响。</p>
<div id="b"><button class="main" data-on="0">不再收</button> <a href="/">回纸和笔</a></div></main>
<script>
var t=new URLSearchParams(location.search).get('t')||''
document.getElementById('b').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return
var on=b.getAttribute('data-on')==='1'
fetch('/api/mail/off',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({t:t,on:on})}).then(function(r){return r.json()}).then(function(d){
if(!d.ok){document.getElementById('m').textContent=d.error||'没改成，请稍后再试。';return}
document.getElementById('t').textContent=on?'好的，继续每周一发':'已退订'
document.getElementById('m').textContent=on?'每周一早上 8 点照常收到周报。':'以后不再发每周报告。想重新收，点下面的按钮。'
document.getElementById('b').innerHTML=on?'<a href="/">回纸和笔</a>':'<button data-on="1">点错了，继续收</button> <a href="/">回纸和笔</a>'
}).catch(function(){document.getElementById('m').textContent='网络不太好，请稍后再试。'})})
</script></body></html>`

export async function onRequestGet() {
  return new Response(PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' } })
}

export async function onRequestPost(context) {
  const body = await readBody(context.request)
  const uid = await readUnsubToken(context.env, String(body.t || ''), Date.now())
  if (!uid) return json({ ok: false, error: '这个链接不对或者过期了。' }, 400)
  await repo(context.env.DB).weeklyOff(uid, !body.on)
  return json({ ok: true, on: !!body.on })
}
