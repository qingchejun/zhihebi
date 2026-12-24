/* 邮件退订：每周报告、会员到期提醒，各退各的（server/weekly.js unsubToken）。GET 只显示一页确认（邮箱的链接预取不会误退订），
   页面上点按钮 POST 才真的改；也能点「继续收」改回来 */
import { json, readBody } from '../../../server/http.js'
import { repo } from '../../../server/repo-d1.js'
import { readUnsubToken } from '../../../server/weekly.js'

const KINDS = {
  weekly: { title: '不再收每周报告？', body: '每周一早上的周报邮件会停掉，账号和练习记录都不受影响。', on: '好的，继续每周一发', onBody: '每周一早上 8 点照常收到周报。', off: '以后不再发每周报告。想重新收，点下面的按钮。' },
  expire: { title: '不再收到期提醒？', body: '会员快到期时不再发邮件，会员时间和练习记录都不受影响。', on: '好的，到期前照常提醒', onBody: '会员到期前 7 天会发一封邮件。', off: '会员快到期时不再发邮件。想重新收，点下面的按钮。' }
}
async function read(env, token) {
  for (const kind of Object.keys(KINDS)) {
    const uid = await readUnsubToken(env, token, Date.now(), kind)
    if (uid) return { uid: uid, kind: kind }
  }
  return null
}

const page = K => `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>邮件设置 · 纸和笔</title><style>
body{margin:0;font:16px/1.7 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;background:#eceef1;color:#1a1d23}
main{max-width:420px;margin:12vh auto;padding:28px;background:#fff;border:1px solid #d9dde3;border-radius:12px}
h1{margin:0 0 8px;font-size:20px}p{margin:0 0 16px;color:#4a505b}
button{font:inherit;padding:9px 18px;border-radius:8px;border:1px solid #c9ced6;background:#fff;cursor:pointer}
button.main{background:#2a55c9;border-color:#2a55c9;color:#fff}a{color:#2a55c9}</style></head><body><main>
<h1 id="t">${K.title}</h1><p id="m">${K.body}</p>
<div id="b"><button class="main" data-on="0">不再收</button> <a href="/">回纸和笔</a></div></main>
<script>
var t=new URLSearchParams(location.search).get('t')||''
document.getElementById('b').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return
var on=b.getAttribute('data-on')==='1'
fetch('/api/mail/off',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({t:t,on:on})}).then(function(r){return r.json()}).then(function(d){
if(!d.ok){document.getElementById('m').textContent=d.error||'没改成，请稍后再试。';return}
document.getElementById('t').textContent=on?'${K.on}':'已退订'
document.getElementById('m').textContent=on?'${K.onBody}':'${K.off}'
document.getElementById('b').innerHTML=on?'<a href="/">回纸和笔</a>':'<button data-on="1">点错了，继续收</button> <a href="/">回纸和笔</a>'
}).catch(function(){document.getElementById('m').textContent='网络不太好，请稍后再试。'})})
</script></body></html>`

export async function onRequestGet(context) {
  const t = await read(context.env, new URL(context.request.url).searchParams.get('t') || '')
  return new Response(page(KINDS[t ? t.kind : 'weekly']), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' } })
}

export async function onRequestPost(context) {
  const body = await readBody(context.request)
  const t = await read(context.env, String(body.t || ''))
  if (!t) return json({ ok: false, error: '这个链接不对或者过期了。' }, 400)
  const R = repo(context.env.DB)
  await (t.kind === 'expire' ? R.expireOff(t.uid, !body.on) : R.weeklyOff(t.uid, !body.on))
  return json({ ok: true, on: !!body.on })
}
