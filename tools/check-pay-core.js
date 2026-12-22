/* 会员年卡收款（server/pay-core.js）：内存 repo + 假 Waffo，node 直跑。
 *   下单门槛、开通只一次、金额不对不开通、到期日怎么加、轮询兜底、回调验签、退款扣回。 */
'use strict'
let ok = 0
let bad = 0
function check(name, cond, extra) {
  if (cond) { ok++; console.log('✓', name) } else { bad++; console.log('✗', name, extra === undefined ? '' : JSON.stringify(extra)) }
}
const DAY = 86400 * 1000

function memRepo() {
  const users = {}
  const orders = {}
  return {
    users, orders,
    async userById(id) { return users[id] || null },
    async setFullUntil(id, t) { users[id].full_until = t },
    async orderInsert(o) { orders[o.id] = Object.assign({}, { waffo_session: null, waffo_payment_id: null, refund_ticket: null, paid_at: null, refunded_at: null }, o) },
    async tierTaken(amount, since, except, currency) {
      return new Set(Object.values(orders).filter(o => o.amount === amount && (o.currency || 'CNY') === (currency || 'CNY') && o.uid !== except && (o.status === 'paid' || (o.status === 'pending' && o.created_at >= since))).map(o => o.uid)).size
    },
    async orderInsertCapped(o, cap, since) {
      if ((await this.tierTaken(o.amount, since, o.uid, o.currency)) >= cap) return false
      await this.orderInsert(Object.assign({}, o)); return true
    },
    async userHasPaid(uid) { return Object.values(orders).some(o => o.uid === uid && o.status === 'paid') },
    async orderById(id) { return orders[id] ? Object.assign({}, orders[id]) : null },
    async orderSetSession(id, s) { orders[id].waffo_session = s },
    async ordersPendingSince(uid, since) { return Object.values(orders).filter(o => o.uid === uid && o.status === 'pending' && o.created_at >= since).length },
    async orderGrant(id, pid, now, uid, ms) {
      const o = orders[id]
      if (!o || o.status !== 'pending') return false
      if (pid && Object.values(orders).some(x => x.waffo_payment_id === pid)) throw new Error('UNIQUE waffo_payment_id')
      Object.assign(o, { status: 'paid', waffo_payment_id: pid, paid_at: now, granted_at: now })
      if (users[uid]) users[uid].full_until = Math.max(now, users[uid].full_until || 0) + ms
      return true
    },
    async orderMarkMismatch(id, pid) { if (orders[id].status === 'pending') Object.assign(orders[id], { status: 'mismatch', waffo_payment_id: pid }) },
    async orderRevoke(id, t, now, uid, ms) {
      const o = orders[id]
      if (!o || o.status !== 'paid') return false
      Object.assign(o, { status: 'refunded', refund_ticket: t, refunded_at: now, revoked_at: now })
      if (users[uid]) users[uid].full_until = Math.max(0, (users[uid].full_until || 0) - ms)
      return true
    },
    async ordersList() { return Object.values(orders).map(o => Object.assign({ user_email: users[o.uid] && users[o.uid].email }, o)) }
  }
}

function fakeW(state) {
  return {
    async createCheckout(env, o) { state.checkouts.push(o); if (state.failCheckout) throw new Error('down'); return { sessionId: 'S_' + o.orderNo, checkoutUrl: 'https://pay.example/' + o.orderNo + '#token=T' } },
    async findPayment(env, orderNo) { return state.paid[orderNo] || { paid: false } },
    async refund(env, r) { state.refunds.push(r); if (state.failRefund) throw new Error('refund rejected'); return { ok: true, ticketId: 'TKT_' + r.orderNo } },
    async verifyWebhook(env, payload, header) { if (header !== 'good') throw new Error('bad sig'); return JSON.parse(payload) },
    paidFromEvent(ev) {
      const d = ev.data || {}
      return { orderNo: d.orderMerchantExternalId, paymentId: d.paymentId, amount: d.total == null ? null : Math.round(Number(d.total) * 100), currency: String(d.currency || '').toUpperCase() }
    }
  }
}

import('../server/pay-core.js').then(async P => {
  const env = { WAFFO_MERCHANT_ID: 'MER_x', WAFFO_PRIVATE_KEY: 'k', WAFFO_PRODUCT_ID: 'PROD_x', WAFFO_ENV: 'prod' }
  const now = Date.UTC(2026, 11, 20, 4, 0, 0)
  const repo = memRepo()
  const st = { checkouts: [], paid: {}, refunds: [] }
  const W = fakeW(st)
  repo.users.u1 = { id: 'u1', email: 'a@x.com', pwver: 1, verified: 1, plan: 'free', full_until: now + 3 * DAY }
  repo.users.u2 = { id: 'u2', email: 'b@x.com', pwver: 1, verified: 1, plan: 'full', full_until: 0 }
  repo.users.u3 = { id: 'u3', email: 'c@x.com', pwver: 1, verified: 0, plan: 'free', full_until: 0 }
  repo.users.adm = { id: 'adm', email: 'z@x.com', pwver: 1, verified: 1, plan: 'full', admin: 1 }
  const s1 = { uid: 'u1', pwver: 1 }

  // 下单门槛
  check('收款没配：不开放', (await P.createOrder(repo, W, {}, s1, now, 'https://zhihebi.com')).status === 503)
  check('没登录：401', (await P.createOrder(repo, W, env, null, now, 'https://zhihebi.com')).status === 401)
  check('改过密码的旧登录：401', (await P.createOrder(repo, W, env, { uid: 'u1', pwver: 0 }, now, 'x')).status === 401)
  check('邮箱没验证：403', (await P.createOrder(repo, W, env, { uid: 'u3', pwver: 1 }, now, 'x')).status === 403)
  check('测试环境：普通账号下不了单', (await P.createOrder(repo, W, Object.assign({}, env, { WAFFO_ENV: 'test' }), s1, now, 'x')).status === 503)
  check('邀请码永久会员：不卖', (await P.createOrder(repo, W, env, { uid: 'u2', pwver: 1 }, now, 'x')).status === 409)
  const c1 = await P.createOrder(repo, W, env, s1, now, 'https://zhihebi.com/')
  const id1 = c1.body.order
  check('下单：拿到收银台地址', c1.status === 200 && c1.body.url === 'https://pay.example/' + id1 + '#token=T', c1)
  check('下单：第一次买、首发价 19.9 元、365 天', repo.orders[id1].status === 'pending' && repo.orders[id1].amount === 1990 && repo.orders[id1].currency === 'CNY' && repo.orders[id1].days === 365)
  check('下单：回来的地址带订单号', st.checkouts[0].successUrl === 'https://zhihebi.com/?paid=' + id1, st.checkouts[0].successUrl)
  check('下单：订单号格式', /^zh20261220[a-z0-9]{10}$/.test(id1), id1)
  st.failCheckout = true
  check('收银台打不开：502', (await P.createOrder(repo, W, env, s1, now, 'x')).status === 502)
  st.failCheckout = false

  // 轮询：没付
  let s = await P.orderStatus(repo, W, env, s1, id1, now)
  check('轮询：还没付', s.body.state === 'pending' && !s.mail)
  check('轮询：别人的订单看不到', (await P.orderStatus(repo, W, env, { uid: 'adm', pwver: 1 }, id1, now)).status === 404)

  // 回调：签名不对
  const ev = (o, total, pid) => JSON.stringify({ eventType: 'order.completed', eventId: pid, data: { orderMerchantExternalId: o, paymentId: pid, total, currency: 'CNY' } })
  check('回调：签名不对 401，不开通', (await P.webhook(repo, W, env, ev(id1, '99.00', 'PAY_1'), 'bad', now)).status === 401 && repo.orders[id1].status === 'pending')

  // 伪造回调：签名真（Waffo 平台钥匙），但我们店里查不到这笔付款 → 不开通
  const forged = await P.webhook(repo, W, env, ev(id1, '99.00', 'PAY_EVIL'), 'good', now + 500)
  check('别人店里的付款冒用我们的订单号：查不到就不开通', !forged.body.granted && repo.orders[id1].status === 'pending' && repo.users.u1.full_until === now + 3 * DAY)

  // 回调开通（回调只是提示，去 Waffo 查到才算）
  st.paid[id1] = { paid: true, paymentId: 'PAY_1', amount: 9900, currency: 'CNY' }
  const w1 = await P.webhook(repo, W, env, ev(id1, '9.00', 'PAY_WRONG'), 'good', now + 1000)
  check('回调：按查到的付款开通（不看回调里写的金额、付款号）', w1.status === 200 && w1.body.granted && repo.orders[id1].status === 'paid' && repo.orders[id1].waffo_payment_id === 'PAY_1')
  check('到期日：没过期的体验接着加一年', repo.users.u1.full_until === now + 3 * DAY + 365 * DAY, repo.users.u1.full_until - now)
  check('开通发邮件，写了到期日和 7 天退款', w1.mail && w1.mail.to === 'a@x.com' && /到期日/.test(w1.mail.text) && /7 天内/.test(w1.mail.text) && /hi@zhihebi.com/.test(w1.mail.text))
  const before = repo.users.u1.full_until
  const w2 = await P.webhook(repo, W, env, ev(id1, '99.00', 'PAY_1'), 'good', now + 2000)
  check('同一回调再来一次：不再加', !w2.body.granted && repo.users.u1.full_until === before && !w2.mail)
  s = await P.orderStatus(repo, W, env, s1, id1, now + 3000)
  check('轮询：已付、会员、不重复开通', s.body.state === 'paid' && s.body.plan === 'full' && repo.users.u1.full_until === before && !s.mail)

  // 轮询兜底开通（回调丢了）
  const c2 = await P.createOrder(repo, W, env, s1, now + DAY, 'https://zhihebi.com')
  const id2 = c2.body.order
  st.paid[id2] = { paid: true, paymentId: 'PAY_2', amount: 9900, currency: 'CNY' }
  s = await P.orderStatus(repo, W, env, s1, id2, now + DAY)
  check('回调丢了：轮询查到已付就开通，续一年接在后面', s.body.state === 'paid' && repo.users.u1.full_until === before + 365 * DAY && s.mail)

  // 过期以后买：从现在算
  repo.users.u4 = { id: 'u4', email: 'd@x.com', pwver: 1, verified: 1, plan: 'free', full_until: now - 30 * DAY }
  const c4 = await P.createOrder(repo, W, env, { uid: 'u4', pwver: 1 }, now, 'x')
  st.paid[c4.body.order] = { paid: true, paymentId: 'PAY_4', amount: 9900, currency: 'CNY' }
  await P.webhook(repo, W, env, ev(c4.body.order, '99.00', 'PAY_4'), 'good', now)
  check('过期以后买：从付款那天算一年', repo.users.u4.full_until === now + 365 * DAY)

  // 金额不对
  const c5 = await P.createOrder(repo, W, env, { uid: 'u4', pwver: 1 }, now, 'x')
  const u4before = repo.users.u4.full_until
  st.paid[c5.body.order] = { paid: true, paymentId: 'PAY_5', amount: 1990, currency: 'CNY' }
  await P.webhook(repo, W, env, ev(c5.body.order, '99.00', 'PAY_5'), 'good', now)
  check('金额不对：不开通，记 mismatch', repo.orders[c5.body.order].status === 'mismatch' && repo.users.u4.full_until === u4before)
  const c6 = await P.createOrder(repo, W, env, { uid: 'u4', pwver: 1 }, now, 'x')
  st.paid[c6.body.order] = { paid: true, paymentId: 'PAY_6', amount: 9900, currency: 'USD' }
  await P.webhook(repo, W, env, JSON.stringify({ eventType: 'order.completed', data: { orderMerchantExternalId: c6.body.order, paymentId: 'PAY_6', total: '99.00', currency: 'CNY' } }), 'good', now)
  check('币种不对：不开通', repo.orders[c6.body.order].status === 'mismatch' && repo.users.u4.full_until === u4before)
  check('不认识的订单号：回 200 不报错', (await P.webhook(repo, W, env, ev('zhnope', '99.00', 'PAY_X'), 'good', now)).status === 200)
  check('别的事件：忽略', (await P.webhook(repo, W, env, JSON.stringify({ eventType: 'subscription.updated', data: {} }), 'good', now)).body.ignored === 'subscription.updated')

  // 下单太多
  for (let i = 0; i < 12; i++) await P.createOrder(repo, W, env, { uid: 'u4', pwver: 1 }, now, 'x')
  check('一小时下单太多次：429', (await P.createOrder(repo, W, env, { uid: 'u4', pwver: 1 }, now, 'x')).status === 429)

  // 退款
  const sa = { uid: 'adm', pwver: 1 }
  check('非管理员不能退', (await P.adminRefund(repo, W, env, s1, now, { id: id2 })).status === 403)
  check('非管理员看不到订单', (await P.listOrders(repo, s1)).status === 403)
  const list = await P.listOrders(repo, sa)
  check('管理员看订单列表', list.status === 200 && list.body.orders.length >= 4 && list.body.orders.some(o => o.id === id2 && o.email === 'a@x.com'))
  const u1before = repo.users.u1.full_until
  st.failRefund = true
  check('Waffo 退款失败：502，不扣天数', (await P.adminRefund(repo, W, env, sa, now, { id: id2 })).status === 502 && repo.users.u1.full_until === u1before && repo.orders[id2].status === 'paid')
  st.failRefund = false
  const rf = await P.adminRefund(repo, W, env, sa, now + 2 * DAY, { id: id2 })
  check('退款：成功、订单已退、扣回 365 天', rf.status === 200 && repo.orders[id2].status === 'refunded' && repo.users.u1.full_until === u1before - 365 * DAY)
  check('退款：按付款号、按这一单的价退', st.refunds.length === 2 && st.refunds[1].paymentId === 'PAY_2' && st.refunds[1].amount === repo.orders[id2].amount)
  check('退过的再退：409', (await P.adminRefund(repo, W, env, sa, now, { id: id2 })).status === 409)
  await P.webhook(repo, W, env, JSON.stringify({ eventType: 'refund.succeeded', data: { orderMerchantExternalId: id2 } }), 'good', now)
  check('退款回调后到：不再扣', repo.users.u1.full_until === u1before - 365 * DAY)
  const uB = repo.users.u4.full_until
  await P.webhook(repo, W, env, JSON.stringify({ eventType: 'refund.succeeded', data: { orderMerchantExternalId: c4.body.order } }), 'good', now)
  check('退款回调不当真（防伪造回调扣别人一年）：只认管理页发起的退款', repo.orders[c4.body.order].status === 'paid' && repo.users.u4.full_until === uB)
  check('收款信息：原价 99.9 元/年；没写环境不算开', P.payInfo(env).on && P.payInfo(env).price === 9990 && !P.payInfo({}).on && !P.payInfo(Object.assign({}, env, { WAFFO_ENV: '' })).on)

  // 限时价名额（11-29）：前 10 个 19.9、再 10 个 29.9、之后 49.9；退款让出名额；待付先占 30 分钟；续买不占名额
  {
    const R = memRepo()
    const S2 = { checkouts: [], paid: {}, refunds: [] }
    const W2 = fakeW(S2)
    const t0 = now
    for (let i = 0; i < 45; i++) R.users['p' + i] = { id: 'p' + i, email: 'p' + i + '@x.com', pwver: 1, verified: 1, plan: 'free', full_until: 0 }
    const buy = async (u, t) => (await P.createOrder(R, W2, env, { uid: u, pwver: 1 }, t, 'x')).body
    const pay = async (o, t) => { S2.paid[o.order] = { paid: true, paymentId: 'PY_' + o.order, amount: R.orders[o.order].amount, currency: 'CNY' }; await P.webhook(R, W2, env, ev(o.order, '0', 'PY_' + o.order), 'good', t) }
    const q0 = await P.quote(R, '', t0)
    check('报价：没人买时首发价 19.9、剩 10 个、之后 29.9、原价 99.9', q0.price === 1990 && q0.left === 10 && q0.next === '29.9 元' && q0.list === '99.9 元' && q0.label === '首发价 19.9 元/年', q0)
    const first = []
    for (let i = 0; i < 9; i++) { const o = await buy('p' + i, t0); first.push(o); await pay(o, t0) }
    check('报价：付了 9 个，首发价剩 1 个', (await P.quote(R, 'p20', t0)).left === 1)
    const hold = await buy('p9', t0)
    check('第 10 个点了开通没付：占住最后一个名额，别人看到抢先价 29.9', R.orders[hold.order].amount === 1990 && (await P.quote(R, 'p20', t0)).price === 2990)
    check('自己再点一次开通：还是首发价（自己的待付单不占自己的名额）', R.orders[(await buy('p9', t0 + 1000)).order].amount === 1990)
    const late = await buy('p10', t0 + 1000)
    check('第 11 个人：下单就是 29.9', R.orders[late.order].amount === 2990)
    check('待付超过 30 分钟：名额放回来', (await P.quote(R, 'p20', t0 + 31 * 60 * 1000)).price === 1990)
    await pay(hold, t0 + 2000)
    check('首发价用完：报抢先价 29.9、剩 19 个（第 11 个人那单还在占）、之后 49.9', (q => q.price === 2990 && q.left === 19 && q.next === '49.9 元')(await P.quote(R, 'p20', t0 + 3000)))
    check('付过首发价的人续买：直接早鸟价 49.9、不显示名额', (q => q.price === 4990 && q.left === null && q.name === '早鸟价')(await P.quote(R, 'p0', t0)))
    check('付过首发价的人续买下单：49.9', R.orders[(await buy('p0', t0 + 4000)).order].amount === 4990)
    const sa2 = { uid: 'adm', pwver: 1 }
    R.users.adm = { id: 'adm', email: 'z@x.com', pwver: 1, verified: 1, plan: 'full', admin: 1 }
    await P.adminRefund(R, W2, env, sa2, t0 + 5000, { id: first[0].order })
    check('退一单首发价：名额让出来，又能买 19.9', (await P.quote(R, 'p21', t0 + 31 * 60 * 1000)).price === 1990)
    for (let i = 11; i < 32; i++) await pay(await buy('p' + i, t0 + 40 * 60 * 1000), t0 + 40 * 60 * 1000)
    const q3 = await P.quote(R, 'p24', t0 + 80 * 60 * 1000)
    check('前两档都卖完：早鸟价 49.9、不限名额', q3.price === 4990 && q3.left === null && q3.next === null, q3)
    check('早鸟价说明：原价 99.9', q3.list === '99.9 元' && q3.label === '早鸟价 49.9 元/年')
    check('早鸟价写到哪天', q3.until === '2027 年 1 月 31 日')
    const jan = Date.UTC(2027, 0, 31, 16, 0, 0) /* 2026-12-23 站长把早鸟价延到 2027-01-31 */
    const qj = await P.quote(R, 'p40', jan)
    check('2027 年 2 月 1 日（北京时间）起：早鸟价结束，按原价 99.9', qj.price === 9990 && qj.name === '原价' && qj.label === '99.9 元/年', qj)
    check('1 月 31 日最后一刻：还是早鸟价', (await P.quote(R, 'p40', jan - 1)).price === 4990)
    check('早鸟价结束后下单：99.9', R.orders[(await buy('p40', jan + 1000)).order].amount === 9990)
    check('元的写法：9.9、19.9、49.9、99.9、100', P.yuan(990) === '9.9' && P.yuan(1990) === '19.9' && P.yuan(2990) === '29.9' && P.yuan(4990) === '49.9' && P.yuan(9990) === '99.9' && P.yuan(10000) === '100')
  }

  // 美元价（11-29）：首发 $14.99、抢先 $19.99、早鸟 $29.99、原价 $49.99；名额和人民币各算各的
  {
    const R = memRepo()
    const S3 = { checkouts: [], paid: {}, refunds: [] }
    const W3 = fakeW(S3)
    for (let i = 0; i < 14; i++) R.users['d' + i] = { id: 'd' + i, email: 'd' + i + '@x.com', pwver: 1, verified: 1, plan: 'free', full_until: 0 }
    const qu = await P.quote(R, '', now, 'USD')
    check('美元报价：首发价 $14.99、剩 10 个、之后 $19.99、原价 $49.99、付款方式写银行卡', qu.currency === 'USD' && qu.price === 1499 && qu.left === 10 && qu.next === '$19.99' && qu.list === '$49.99' && qu.label === '首发价 $14.99/年' && qu.short === '$14.99/年' && /Apple Pay/.test(qu.methods) && qu.cap === 10, qu)
    check('美元价格说明：原价 $49.99、10 位 $14.99、20 位 $19.99、早鸟 $29.99', qu.ladder === '原价 $49.99 一年；现在是限时优惠，最早的 10 位 $14.99、接下来 20 位 $19.99，之后早鸟价 $29.99（到 2027 年 1 月 31 日），以会员页显示的为准。', qu.ladder)
    check('人民币价格说明不变', (await P.quote(R, '', now, 'CNY')).ladder === '原价 99.9 元一年；现在是限时优惠，最早的 10 位 19.9 元、接下来 20 位 29.9 元，之后早鸟价 49.9 元（到 2027 年 1 月 31 日），以会员页显示的为准。')
    const c = await P.createOrder(R, W3, env, { uid: 'd0', pwver: 1 }, now, 'x', 'USD')
    check('美元下单：订单 1499 USD、收银台也是 USD', R.orders[c.body.order].amount === 1499 && R.orders[c.body.order].currency === 'USD' && S3.checkouts[0].currency === 'USD' && S3.checkouts[0].amount === 1499)
    S3.paid[c.body.order] = { paid: true, paymentId: 'PU_0', amount: 1499, currency: 'USD' }
    await P.webhook(R, W3, env, ev(c.body.order, '14.99', 'PU_0'), 'good', now)
    check('美元付款：开通一年', R.orders[c.body.order].status === 'paid' && R.users.d0.full_until > now + 364 * DAY)
    for (let i = 1; i < 10; i++) { const o = await P.createOrder(R, W3, env, { uid: 'd' + i, pwver: 1 }, now, 'x', 'USD'); S3.paid[o.body.order] = { paid: true, paymentId: 'PU_' + i, amount: 1499, currency: 'USD' }; await P.webhook(R, W3, env, ev(o.body.order, '14.99', 'PU_' + i), 'good', now) }
    check('美元首发 10 个卖完：美元报抢先价 $19.99', (await P.quote(R, 'd12', now, 'USD')).price === 1999)
    check('美元卖完不影响人民币：人民币首发价还剩 10 个', (q => q.price === 1990 && q.left === 10)(await P.quote(R, 'd12', now, 'CNY')))
    const cn = await P.createOrder(R, W3, env, { uid: 'd11', pwver: 1 }, now, 'x', 'CNY')
    check('同一时间人民币下单：19.9 元 CNY', R.orders[cn.body.order].amount === 1990 && R.orders[cn.body.order].currency === 'CNY')
    S3.paid[cn.body.order] = { paid: true, paymentId: 'PC_1', amount: 1990, currency: 'USD' }
    await P.webhook(R, W3, env, ev(cn.body.order, '19.90', 'PC_1'), 'good', now)
    check('人民币单子付成美元：币种对不上，不开通', R.orders[cn.body.order].status === 'mismatch')
    check('美元续买：早鸟价 $29.99', (await P.quote(R, 'd0', now, 'USD')).price === 2999)
    check('没写货币：按人民币', (await P.quote(R, '', now)).currency === 'CNY' && (await P.quote(R, '', now, 'EUR')).currency === 'CNY')
    check('早鸟价结束后美元按原价 $49.99', (q => q.price === 4999 && q.label === '$49.99/年')(await P.quote(R, 'd0', Date.UTC(2027, 0, 31, 16, 0, 0), 'USD')))
  }

  // 用哪种货币：时区或 IP 在中国大陆 → 人民币；都在海外 → 美元；不知道 → 人民币；爬虫 → 人民币
  {
    const f = P.currencyFor
    check('货币：IP 在美国、时区北京（国内开翻墙工具）→ 人民币', f('US', 'Asia/Shanghai', '') === 'CNY')
    check('货币：IP 在中国、时区纽约 → 人民币', f('CN', 'America/New_York', '') === 'CNY')
    check('货币：IP 在美国、时区纽约 → 美元', f('US', 'America/New_York', '') === 'USD')
    check('货币：IP 在美国、还没记时区（第一次来）→ 美元', f('US', '', '') === 'USD')
    check('货币：香港 → 美元', f('HK', 'Asia/Hong_Kong', '') === 'USD')
    check('货币：什么都不知道（本机）→ 人民币', f('', '', '') === 'CNY' && f('XX', '', '') === 'CNY')
    check('货币：本机带了海外时区 → 美元', f('', 'America/Los_Angeles', '') === 'USD')
    check('货币：谷歌爬虫 → 人民币', f('US', '', 'Mozilla/5.0 (compatible; Googlebot/2.1)') === 'CNY')
    const req = (country, cookie, ua) => ({ cf: country ? { country } : undefined, headers: { get: k => ({ Cookie: cookie || '', 'User-Agent': ua || '' })[k] || null } })
    check('请求：读 cookie 里的时区', P.requestTz(req('US', 'a=1; zh_tz=Asia%2FShanghai; b=2')) === 'Asia/Shanghai' && P.requestCurrency(req('US', 'zh_tz=Asia%2FShanghai')) === 'CNY')
    check('请求：海外 IP 海外时区 → 美元', P.requestCurrency(req('US', 'zh_tz=America%2FChicago')) === 'USD')
  }

  console.log('\n' + ok + ' 通过，' + bad + ' 失败')
  process.exit(bad ? 1 : 0)
}).catch(e => { console.error(e); process.exit(1) })
