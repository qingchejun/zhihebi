/** repo 的 D1 实现：auth-core 只认这个接口，SQL 全部收在这里。 */
/* 这位朋友的付费奖励给过、没收回（邀请记录里用） */
const BONUS = "EXISTS(SELECT 1 FROM points p WHERE p.kind='paid' AND p.ref=r.invitee) AND NOT EXISTS(SELECT 1 FROM points p WHERE p.kind='paid-cancel' AND p.ref=r.invitee) AS bonus"

export function repo(db) {
  const changed = r => !!(r && r.meta && r.meta.changes > 0)
  const granted = (r, i) => changed(r[i]) || changed(r[i + 1])
  const MINE = ' AND EXISTS(SELECT 1 FROM invites WHERE id=? AND claimed_by=? AND activated_at IS NULL AND days'
  const grantStmts = (inviteId, uid, now) => [
    db.prepare("UPDATE users SET full_until = MAX(?, COALESCE(full_until, 0)) + (SELECT days FROM invites WHERE id=?) * 86400000, invite_id=? WHERE id=? AND plan='free'" + MINE + '>0)')
      .bind(now, inviteId, inviteId, uid, inviteId, uid),
    db.prepare("UPDATE users SET plan='full', invite_id=? WHERE id=? AND plan='free'" + MINE + '=0)').bind(inviteId, uid, inviteId, uid),
    db.prepare('UPDATE invites SET activated_at=? WHERE id=? AND claimed_by=? AND activated_at IS NULL').bind(now, inviteId, uid)
  ]
  return {
    async userByEmail(email) {
      return (await db.prepare('SELECT * FROM users WHERE email=?').bind(email).first()) || null
    },
    async userById(id) {
      return (await db.prepare('SELECT * FROM users WHERE id=?').bind(id).first()) || null
    },
    async insertUser(u) {
      await db.prepare('INSERT INTO users(id,email,pw_hash,pw_salt,pwver,verified,admin,invite_id,created_at,plan,full_until) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
        .bind(u.id, u.email, u.pw_hash, u.pw_salt, u.pwver, u.verified || 0, u.admin || 0, u.invite_id || null, u.created_at, u.plan || 'free', u.full_until || 0).run()
    },
    /* 改账号版本（管理员手动开通 / 改回免费版） */
    async setPlan(id, plan) {
      await db.prepare('UPDATE users SET plan=? WHERE id=?').bind(plan, id).run()
    },
    /* 注册时填了码：记下是哪张，验证邮箱后才开通（inviteGrant） */
    async setInvite(id, inviteId) {
      await db.prepare('UPDATE users SET invite_id=? WHERE id=?').bind(inviteId, id).run()
    },
    /* 邀请码开通（2026-12-24 起按 invites.days 加天数，0 = 永久）：码要先归这个账号、还没开通过。
       没到期就接着加，过期了从现在算。加天数和记开通时间在一个事务里（D1 batch），重复调用只加一次 */
    async inviteGrant(inviteId, uid, now) {
      const r = await db.batch(grantStmts(inviteId, uid, now))
      return granted(r, 0)
    },
    /* 补填邀请码：占码 + 开通在同一个事务里。码被别人抢先占了、或账号是永久会员，都不动 */
    async redeemInvite(inviteId, uid, now) {
      const r = await db.batch([
        db.prepare("UPDATE invites SET claimed_by=?, claimed_at=? WHERE id=? AND claimed_by IS NULL AND revoked_at IS NULL AND EXISTS(SELECT 1 FROM users WHERE id=? AND plan='free')")
          .bind(uid, now, inviteId, uid),
        ...grantStmts(inviteId, uid, now)
      ])
      return granted(r, 1)
    },
    /* ---- 邀请积分（server/points-core.js，tools/migrate-20261225-points.sql） ---- */
    async refcodeGet(code) {
      return await db.prepare('SELECT * FROM refcodes WHERE code=?').bind(code).first()
    },
    async refcodeOf(uid) {
      return await db.prepare('SELECT * FROM refcodes WHERE uid=?').bind(uid).first()
    },
    async refcodeInsert(uid, code, now) {
      await db.prepare('INSERT OR IGNORE INTO refcodes(uid, code, created_at) VALUES(?,?,?)').bind(uid, code, now).run()
    },
    async refGet(invitee) {
      return await db.prepare('SELECT * FROM referrals WHERE invitee=?').bind(invitee).first()
    },
    /* 注册时记：还没验证邮箱的重新注册，以最后一次填的为准；验证过就不能换 */
    async refPut(r) {
      await db.prepare('INSERT INTO referrals(invitee,inviter,created_at,status,reason) VALUES(?,?,?,?,?) ' +
        'ON CONFLICT(invitee) DO UPDATE SET inviter=excluded.inviter, created_at=excluded.created_at, status=excluded.status, reason=excluded.reason WHERE referrals.verified_at IS NULL')
        .bind(r.invitee, r.inviter, r.created_at, r.status, r.reason).run()
    },
    async refVerified(invitee, now) {
      await db.prepare('UPDATE referrals SET verified_at=? WHERE invitee=? AND verified_at IS NULL').bind(now, invitee).run()
    },
    /* 注册后补填：记推荐 + 加天数一个事务。created_at 这一行是不是这次插的，决定加不加天数 */
    async refBind(r, days, now) {
      const out = await db.batch([
        db.prepare("UPDATE users SET full_until=MAX(?, COALESCE(full_until,0))+? WHERE id=? AND plan='free' AND ?>0 AND NOT EXISTS(SELECT 1 FROM referrals WHERE invitee=?)")
          .bind(now, days * 86400000, r.invitee, days, r.invitee),
        db.prepare('INSERT OR IGNORE INTO referrals(invitee,inviter,created_at,verified_at,status,reason) VALUES(?,?,?,?,?,?)')
          .bind(r.invitee, r.inviter, now, now, r.status, r.reason)
      ])
      return changed(out[1])
    },
    async refDay1(invitee, day) {
      await db.prepare("UPDATE referrals SET day1=? WHERE invitee=? AND status='pending' AND day1 IS NULL").bind(day, invitee).run()
    },
    /* 第二天用了：改成已到账 + 邀请人加分，一个事务。停用的邀请人不到账；重复调用只加一次 */
    async refCredit(invitee, inviter, day, delta, now) {
      const out = await db.batch([
        db.prepare("INSERT OR IGNORE INTO points(id,uid,delta,kind,ref,created_at) SELECT ?,r.inviter,?,'invite',r.invitee,? FROM referrals r JOIN users u ON u.id=r.inviter AND u.banned=0 " +
          "WHERE r.invitee=? AND r.inviter=? AND r.status='pending' AND r.day1 IS NOT NULL AND r.day1<>?").bind(crypto.randomUUID(), delta, now, invitee, inviter, day),
        db.prepare("UPDATE referrals SET day2=?, status='credited', settled_at=? WHERE invitee=? AND status='pending' AND EXISTS(SELECT 1 FROM points WHERE kind='invite' AND ref=?)")
          .bind(day, now, invitee, invitee)
      ])
      return changed(out[0])
    },
    /* 验证后过了 14 天还没用满两天的，改成过期。inviter 为 null = 全站（后台看的时候） */
    async refExpire(inviter, before, now) {
      await db.prepare("UPDATE referrals SET status='expired', settled_at=?1 WHERE status='pending' AND verified_at IS NOT NULL AND verified_at<?2 AND (?3 IS NULL OR inviter=?3)")
        .bind(now, before, inviter).run()
    },
    async refCancel(invitee, delta, now) {
      const out = await db.batch([
        db.prepare("INSERT OR IGNORE INTO points(id,uid,delta,kind,ref,created_at) SELECT ?,inviter,?,'invite-cancel',invitee,? FROM referrals WHERE invitee=? AND status='credited'")
          .bind(crypto.randomUUID(), -delta, now, invitee),
        db.prepare("INSERT OR IGNORE INTO points(id,uid,delta,kind,ref,created_at) SELECT ?,uid,-delta,'paid-cancel',ref,? FROM points WHERE kind='paid' AND ref=?")
          .bind(crypto.randomUUID(), now, invitee),
        db.prepare("UPDATE referrals SET status='cancelled', reason='admin', settled_at=? WHERE invitee=? AND status IN ('pending','credited')").bind(now, invitee)
      ])
      return changed(out[2])
    },
    /* 朋友付费满 7 天（before 之前付的）没退款：邀请人加分。推荐要已到账；先付费后到账的，到账后第二天补上。返回加了几笔 */
    async paidReward(delta, before, now) {
      const r = await db.prepare("INSERT OR IGNORE INTO points(id,uid,delta,kind,ref,created_at) SELECT lower(hex(randomblob(16))),r.inviter,?,'paid',r.invitee,? " +
        "FROM referrals r JOIN users u ON u.id=r.inviter AND u.banned=0 WHERE r.status='credited' AND EXISTS(SELECT 1 FROM orders o WHERE o.uid=r.invitee AND o.status='paid' AND o.paid_at<=?)")
        .bind(delta, now, before).run()
      return r.meta.changes
    },
    /* 给过分以后朋友退款了（也没有别的付费订单）：收回。删了号的朋友编号已换掉，查不到订单，不会误收 */
    async paidTakeBack(now) {
      const r = await db.prepare("INSERT OR IGNORE INTO points(id,uid,delta,kind,ref,created_at) SELECT lower(hex(randomblob(16))),p.uid,-p.delta,'paid-cancel',p.ref,? FROM points p " +
        "WHERE p.kind='paid' AND EXISTS(SELECT 1 FROM orders o WHERE o.uid=p.ref AND o.status='refunded') AND NOT EXISTS(SELECT 1 FROM orders o WHERE o.uid=p.ref AND o.status='paid')")
        .bind(now).run()
      return r.meta.changes
    },
    /* 会员到期提醒（server/daily.js）：快到期的一年会员（付费、邀请码、积分换的），体验不算；这个到期日发过的、退订的不算 */
    async expiringMembers(now, before, after, limit) {
      const r = await db.prepare("SELECT u.id, u.email, u.full_until FROM users u LEFT JOIN mail_prefs m ON m.uid=u.id " +
        "WHERE u.plan='free' AND u.verified=1 AND u.banned=0 AND u.full_until>? AND u.full_until<=? AND u.id>? " +
        "AND COALESCE(m.expire_off,0)=0 AND COALESCE(m.expire_sent,0)<>u.full_until " +
        "AND (EXISTS(SELECT 1 FROM orders o WHERE o.uid=u.id AND o.status='paid') OR EXISTS(SELECT 1 FROM invites i WHERE i.claimed_by=u.id AND i.activated_at IS NOT NULL) " +
        "OR EXISTS(SELECT 1 FROM points p WHERE p.uid=u.id AND p.kind='redeem')) ORDER BY u.id LIMIT ?")
        .bind(now, before, after, limit).all()
      return r.results || []
    },
    async expireMark(uid, until) {
      await db.prepare('INSERT INTO mail_prefs(uid, expire_sent) VALUES(?, ?) ON CONFLICT(uid) DO UPDATE SET expire_sent=excluded.expire_sent').bind(uid, until).run()
    },
    async expireOff(uid, off) {
      await db.prepare('INSERT INTO mail_prefs(uid, expire_off) VALUES(?, ?) ON CONFLICT(uid) DO UPDATE SET expire_off=excluded.expire_off').bind(uid, off ? 1 : 0).run()
    },
    async refsBy(inviter) {
      const r = await db.prepare("SELECT r.*, u.email, " + BONUS + " FROM referrals r LEFT JOIN users u ON u.id=r.invitee WHERE r.inviter=? ORDER BY r.created_at DESC LIMIT 200").bind(inviter).all()
      return r.results || []
    },
    async refsAll() {
      const r = await db.prepare("SELECT r.*, f.email AS friend, b.email AS by_email, " + BONUS + " FROM referrals r LEFT JOIN users f ON f.id=r.invitee LEFT JOIN users b ON b.id=r.inviter ORDER BY r.created_at DESC LIMIT 1000").all()
      return r.results || []
    },
    async pointsBalance(uid) {
      return (await db.prepare('SELECT COALESCE(SUM(delta),0) AS n FROM points WHERE uid=?').bind(uid).first()).n
    },
    async pointsByRef(kind, ref) {
      return await db.prepare('SELECT * FROM points WHERE kind=? AND ref=?').bind(kind, ref).first()
    },
    /* 兑换和取消的流水；永久会员换到的邀请码按编号带出来 */
    async pointsLog(uid) {
      const r = await db.prepare("SELECT p.*, i.code, i.claimed_by, i.revoked_at FROM points p LEFT JOIN invites i ON i.id=p.id WHERE p.uid=? AND p.kind NOT IN ('invite','paid') ORDER BY p.created_at DESC LIMIT 200").bind(uid).all()
      return r.results || []
    },
    async pointsTotals() {
      const r = await db.prepare('SELECT p.uid, u.email, SUM(p.delta) AS points, SUM(p.days) AS days FROM points p LEFT JOIN users u ON u.id=p.uid GROUP BY p.uid ORDER BY points DESC').all()
      return r.results || []
    },
    /* 换过会员时间的账号（后台分「会员」和「体验」用） */
    async redeemedUids() {
      const r = await db.prepare("SELECT DISTINCT uid FROM points WHERE kind='redeem'").all()
      return (r.results || []).map(x => x.uid)
    },
    /* 兑换：够分、没超一年次数、账号正常才插得进负分；加天数 / 生成邀请码只跟着这一行走，都在一个事务里 */
    async pointsRedeem(o) {
      const out = await db.batch([
        db.prepare("INSERT OR IGNORE INTO points(id,uid,delta,kind,ref,days,created_at) SELECT ?1,?2,-?3,'redeem',?4,?5,?6 " +
          'WHERE (SELECT COALESCE(SUM(delta),0) FROM points WHERE uid=?2)>=?3 ' +
          "AND (SELECT COUNT(*) FROM points WHERE uid=?2 AND kind='redeem' AND created_at>?7)<?8 " +
          "AND EXISTS(SELECT 1 FROM users WHERE id=?2 AND banned=0 AND (plan<>'free')=?9)")
          .bind(o.id, o.uid, o.cost, o.ref, o.days, o.now, o.since, o.max, o.forever ? 1 : 0),
        o.forever
          ? db.prepare("INSERT INTO invites(id,code,note,created_at,days) SELECT ?1,?2,'积分换的',?3,?4 WHERE EXISTS(SELECT 1 FROM points WHERE id=?1)").bind(o.id, o.code, o.now, o.days)
          : db.prepare("UPDATE users SET full_until=MAX(?,COALESCE(full_until,0))+? WHERE id=? AND plan='free' AND EXISTS(SELECT 1 FROM points WHERE id=?)")
            .bind(o.now, o.days * 86400000, o.uid, o.id)
      ])
      return changed(out[0])
    },
    /* 原子计数：窗口（windowStart 之后）内没到 max 就加一并返回 true；到了返回 false。
       一条语句完成，两个请求同时来也不会多放一个 */
    async counterBump(scope, kind, windowStart, max) {
      const row = await db.prepare(
        'INSERT INTO limits(scope,kind,n,ts,until) VALUES(?,?,1,?,0) ' +
        'ON CONFLICT(scope,kind) DO UPDATE SET ' +
        'n = CASE WHEN limits.ts < ?3 THEN 1 ELSE limits.n + 1 END, ' +
        'ts = CASE WHEN limits.ts < ?3 THEN ?3 ELSE limits.ts END ' +
        'WHERE limits.ts < ?3 OR limits.n < ?4 RETURNING n'
      ).bind(scope, kind, windowStart, max).first()
      return !!row
    },
    /* 清理：48 小时没验证的账号（连同验证码、数据、占着的码），以及过期的限流记录。每次最多清 20 个 */
    async purgeUnverified(before, now) {
      const r = await db.prepare('SELECT id FROM users WHERE verified=0 AND admin=0 AND created_at < ? LIMIT 20').bind(before).all()
      const ids = (r.results || []).map(x => x.id)
      const stmts = []
      /* 每句都再确认一次「还没验证」：查出来到删之间刚好有人验证了，就一样都不动 */
      const STILL = ' AND EXISTS(SELECT 1 FROM users WHERE id=? AND verified=0)'
      for (const id of ids) {
        stmts.push(db.prepare('UPDATE invites SET claimed_by=NULL, claimed_at=NULL WHERE claimed_by=? AND activated_at IS NULL' + STILL).bind(id, id))
        stmts.push(db.prepare('DELETE FROM tokens WHERE user_id=?' + STILL).bind(id, id))
        stmts.push(db.prepare('DELETE FROM data WHERE user_id=?' + STILL).bind(id, id))
        stmts.push(db.prepare('DELETE FROM referrals WHERE invitee=?' + STILL).bind(id, id))
        stmts.push(db.prepare('DELETE FROM users WHERE id=? AND verified=0').bind(id))
      }
      stmts.push(db.prepare('DELETE FROM limits WHERE until < ? AND ts < ?').bind(now, now - 2 * 86400 * 1000))
      await db.batch(stmts)
      return ids.length
    },
    /* 登录设备（sessions 表，见 auth-core openSession） */
    async sessionGet(id) {
      return await db.prepare('SELECT * FROM sessions WHERE id=?').bind(id).first()
    },
    async sessionInsert(s) {
      await db.prepare('INSERT INTO sessions(id,uid,created_at,last_seen) VALUES(?,?,?,?)').bind(s.id, s.uid, s.created_at, s.last_seen).run()
    },
    async sessionsAlive(uid, since) {
      const r = await db.prepare('SELECT id, last_seen FROM sessions WHERE uid=? AND ended_at IS NULL AND created_at>?').bind(uid, since).all()
      return r.results || []
    },
    async sessionEnd(id, now, reason) {
      await db.prepare('UPDATE sessions SET ended_at=?, ended_reason=? WHERE id=? AND ended_at IS NULL').bind(now, reason, id).run()
    },
    async sessionsEndAll(uid, now, reason) {
      await db.prepare('UPDATE sessions SET ended_at=?, ended_reason=? WHERE uid=? AND ended_at IS NULL').bind(now, reason, uid).run()
    },
    async sessionTouch(id, now) {
      await db.prepare('UPDATE sessions SET last_seen=? WHERE id=?').bind(now, id).run()
    },
    async sessionsPrune(uid, endedBefore, createdBefore) {
      await db.batch([
        db.prepare('DELETE FROM sessions WHERE uid=? AND ((ended_at IS NOT NULL AND ended_at<?) OR created_at<?)').bind(uid, endedBefore, createdBefore),
        /* 结束的记录每个账号最多留 20 条：有人反复登录也撑不大表 */
        db.prepare('DELETE FROM sessions WHERE uid=? AND ended_at IS NOT NULL AND id NOT IN (SELECT id FROM sessions WHERE uid=? AND ended_at IS NOT NULL ORDER BY ended_at DESC LIMIT 20)').bind(uid, uid)
      ])
    },
    /* 「开通时通知我」（wants 表，tools/migrate-20261125-wants.sql） */
    async wantAdd(uid, now) {
      await db.prepare('INSERT OR IGNORE INTO wants(uid, created_at) VALUES(?, ?)').bind(uid, now).run()
    },
    async wantAt(uid) {
      const r = await db.prepare('SELECT created_at FROM wants WHERE uid=?').bind(uid).first()
      return r ? r.created_at : null
    },
    /* 路线图「我想要」（roadmap_votes 表，server/roadmap.js，tools/migrate-20261223-roadmap.sql） */
    async roadmapOf(uid) {
      const r = await db.prepare('SELECT item FROM roadmap_votes WHERE uid=?').bind(uid).all()
      return (r.results || []).map(x => x.item)
    },
    async roadmapAdd(uid, item, now) {
      await db.prepare('INSERT OR IGNORE INTO roadmap_votes(uid, item, created_at) VALUES(?, ?, ?)').bind(uid, item, now).run()
    },
    async roadmapRemove(uid, item) {
      await db.prepare('DELETE FROM roadmap_votes WHERE uid=? AND item=?').bind(uid, item).run()
    },
    async roadmapAll() {
      const r = await db.prepare('SELECT v.item, v.uid, u.email FROM roadmap_votes v JOIN users u ON u.id=v.uid ORDER BY v.created_at').all()
      return r.results || []
    },
    /* 「有错？」（reports 表，server/report.js，tools/migrate-20261224-reports.sql） */
    async reportAdd(r) {
      await db.prepare('INSERT INTO reports(id, uid, module, spot, kind, word, note, ref, created_at) VALUES(?,?,?,?,?,?,?,?,?)')
        .bind(r.id, r.uid, r.module, r.spot, r.kind, r.word, r.note, r.ref, r.created_at).run()
    },
    async reportsOpen() {
      const r = await db.prepare("SELECT r.module, r.spot, r.kind, r.word, r.note, r.ref, r.created_at, u.email FROM reports r JOIN users u ON u.id=r.uid WHERE r.status='open' ORDER BY r.created_at DESC LIMIT 500").all()
      return r.results || []
    },
    async reportsClose(g, now) {
      await db.prepare("UPDATE reports SET status=?, closed_at=? WHERE status='open' AND module=? AND spot=? AND kind=? AND word=? AND created_at<=?")
        .bind(g.status, now, g.module, g.spot, g.kind, g.word, g.last).run()
    },
    /* ---- 订单（会员年卡，2026-11-28，server/pay-core.js） ---- */
    async orderInsert(o) {
      await db.prepare('INSERT INTO orders(id,uid,email,amount,currency,days,status,created_at) VALUES(?,?,?,?,?,?,?,?)')
        .bind(o.id, o.uid, o.email, o.amount, o.currency, o.days, o.status, o.created_at).run()
    },
    /* 限时价名额（server/pay-core.js PRICES）：这个货币、这个价已付没退的账号 + since 之后点了开通还没付的账号，不算 exceptUid 自己 */
    async tierTaken(amount, since, exceptUid, currency) {
      const r = await db.prepare("SELECT COUNT(DISTINCT uid) AS n FROM orders WHERE amount=? AND currency=? AND uid<>? AND (status='paid' OR (status='pending' AND created_at>=?))")
        .bind(amount, currency || 'CNY', exceptUid || '', since).first()
      return r ? r.n : 0
    },
    /* 名额没满才插入（一条语句，D1 逐条执行，并发不超卖）→ 插进去了没有 */
    async orderInsertCapped(o, cap, since) {
      const r = await db.prepare('INSERT INTO orders(id,uid,email,amount,currency,days,status,created_at) SELECT ?,?,?,?,?,?,?,? ' +
        "WHERE (SELECT COUNT(DISTINCT uid) FROM orders WHERE amount=? AND currency=? AND uid<>? AND (status='paid' OR (status='pending' AND created_at>=?))) < ?")
        .bind(o.id, o.uid, o.email, o.amount, o.currency, o.days, o.status, o.created_at, o.amount, o.currency, o.uid, since, cap).run()
      return !!(r && r.meta && r.meta.changes)
    },
    /* 付过款、没退的账号（续买不再给限名额的价） */
    async userHasPaid(uid) {
      const r = await db.prepare("SELECT 1 AS x FROM orders WHERE uid=? AND status='paid' LIMIT 1").bind(uid).first()
      return !!r
    },
    async orderById(id) {
      return await db.prepare('SELECT * FROM orders WHERE id=?').bind(id).first()
    },
    async orderSetSession(id, sessionId) {
      await db.prepare('UPDATE orders SET waffo_session=? WHERE id=?').bind(sessionId, id).run()
    },
    async ordersPendingSince(uid, since) {
      const r = await db.prepare("SELECT COUNT(*) AS n FROM orders WHERE uid=? AND status='pending' AND created_at>=?").bind(uid, since).first()
      return r ? r.n : 0
    },
    /* 待付 → 已付 + 账号加天数，一个事务（D1 batch）：记已付只有一次能成功，加天数只跟着那一次走（granted_at 为空才加），
       到期日用 SQL 原子地算：没过期接着加、过期了从 now 算（安全复审 11-28：别读出来再写回去，并发会丢） */
    async orderGrant(id, paymentId, now, uid, ms) {
      await db.batch([
        db.prepare("UPDATE orders SET status='paid', waffo_payment_id=?, paid_at=? WHERE id=? AND status='pending'").bind(paymentId, now, id),
        db.prepare("UPDATE users SET full_until = MAX(?, COALESCE(full_until, 0)) + ? WHERE id=? AND EXISTS(SELECT 1 FROM orders WHERE id=? AND status='paid' AND granted_at IS NULL)")
          .bind(now, ms, uid, id),
        db.prepare("UPDATE orders SET granted_at=? WHERE id=? AND status='paid' AND granted_at IS NULL").bind(now, id)
      ])
      const o = await db.prepare('SELECT granted_at, paid_at FROM orders WHERE id=?').bind(id).first()
      return !!(o && o.granted_at === now && o.paid_at === now)
    },
    async orderMarkMismatch(id, paymentId) {
      await db.prepare("UPDATE orders SET status='mismatch', waffo_payment_id=? WHERE id=? AND status='pending'").bind(paymentId, id).run()
    },
    /* 已付 → 已退 + 扣回天数，一个事务；只扣一次（revoked_at 为空才扣） */
    async orderRevoke(id, ticket, now, uid, ms) {
      await db.batch([
        db.prepare("UPDATE orders SET status='refunded', refund_ticket=?, refunded_at=? WHERE id=? AND status='paid'").bind(ticket || null, now, id),
        db.prepare("UPDATE users SET full_until = MAX(0, COALESCE(full_until, 0) - ?) WHERE id=? AND EXISTS(SELECT 1 FROM orders WHERE id=? AND status='refunded' AND granted_at IS NOT NULL AND revoked_at IS NULL)")
          .bind(ms, uid, id),
        db.prepare("UPDATE orders SET revoked_at=? WHERE id=? AND status='refunded' AND revoked_at IS NULL").bind(now, id)
      ])
      const o = await db.prepare('SELECT revoked_at, refunded_at FROM orders WHERE id=?').bind(id).first()
      return !!(o && o.revoked_at === now && o.refunded_at === now)
    },
    /* aship 读订单、账号（server/agent.js）：新的在前，分页；search 按订单号或邮箱 */
    async agentOrders(q) {
      const where = []
      const args = []
      if (q.search) { where.push("(o.id LIKE ? ESCAPE '\\' OR u.email LIKE ? ESCAPE '\\' OR o.email LIKE ? ESCAPE '\\')"); const p = '%' + q.search.replace(/[\\%_]/g, c => '\\' + c) + '%'; args.push(p, p, p) }
      if (q.status) { where.push('o.status = ?'); args.push(q.status) }
      const w = where.length ? ' WHERE ' + where.join(' AND ') : ''
      const n = await db.prepare('SELECT COUNT(*) AS n FROM orders o LEFT JOIN users u ON u.id=o.uid' + w).bind(...args).first()
      const r = await db.prepare('SELECT o.*, u.email AS user_email FROM orders o LEFT JOIN users u ON u.id=o.uid' + w + ' ORDER BY o.created_at DESC, o.id DESC LIMIT ? OFFSET ?')
        .bind(...args, q.pageSize, (q.page - 1) * q.pageSize).all()
      return { total: n ? n.n : 0, items: r.results || [] }
    },
    async agentUsers(q) {
      const where = []
      const args = []
      if (q.search) { where.push("email LIKE ? ESCAPE '\\'"); args.push('%' + q.search.replace(/[\\%_]/g, c => '\\' + c) + '%') }
      const w = where.length ? ' WHERE ' + where.join(' AND ') : ''
      const n = await db.prepare('SELECT COUNT(*) AS n FROM users' + w).bind(...args).first()
      const r = await db.prepare('SELECT id, email, admin, created_at FROM users' + w + ' ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?')
        .bind(...args, q.pageSize, (q.page - 1) * q.pageSize).all()
      return { total: n ? n.n : 0, items: r.results || [] }
    },
    async ordersList(limit) {
      const r = await db.prepare('SELECT o.*, u.email AS user_email FROM orders o LEFT JOIN users u ON u.id=o.uid ORDER BY o.created_at DESC LIMIT ?').bind(limit || 200).all()
      return r.results || []
    },
    async deleteUser(id) {
      /* 邀请积分：自己的推荐码、积分、邀请记录一起删；作为朋友已经给别人算过分的，记录留着、编号换成随机的 */
      const gone = 'gone-' + crypto.randomUUID()
      await db.batch([
        db.prepare('DELETE FROM refcodes WHERE uid=?').bind(id),
        db.prepare('DELETE FROM points WHERE uid=?').bind(id),
        db.prepare('DELETE FROM referrals WHERE inviter=?').bind(id),
        db.prepare("DELETE FROM referrals WHERE invitee=? AND status NOT IN ('credited','cancelled')").bind(id),
        db.prepare("UPDATE points SET ref=? WHERE ref=? AND kind IN ('invite','invite-cancel','paid','paid-cancel')").bind(gone, id),
        db.prepare('UPDATE referrals SET invitee=? WHERE invitee=?').bind(gone, id),
        db.prepare('DELETE FROM data WHERE user_id=?').bind(id),
        db.prepare('DELETE FROM tokens WHERE user_id=?').bind(id),
        db.prepare('DELETE FROM sessions WHERE uid=?').bind(id),
        db.prepare('DELETE FROM wants WHERE uid=?').bind(id),
        db.prepare('DELETE FROM roadmap_votes WHERE uid=?').bind(id),
        db.prepare('DELETE FROM reports WHERE uid=?').bind(id),
        db.prepare('DELETE FROM mail_prefs WHERE uid=?').bind(id),
        db.prepare('DELETE FROM users WHERE id=?').bind(id)
      ])
    },
    async updateUser(id, f) {
      const cur = await this.userById(id)
      if (!cur) return
      await db.prepare('UPDATE users SET pw_hash=?, pw_salt=?, pwver=?, verified=? WHERE id=?')
        .bind(
          f.pw_hash !== undefined ? f.pw_hash : cur.pw_hash,
          f.pw_salt !== undefined ? f.pw_salt : cur.pw_salt,
          f.pwver !== undefined ? f.pwver : cur.pwver,
          f.verified !== undefined ? f.verified : cur.verified,
          id
        ).run()
    },
    async setFullUntil(id, t) {
      await db.prepare('UPDATE users SET full_until=? WHERE id=?').bind(t, id).run()
    },
    async setVerified(id) {
      await db.prepare('UPDATE users SET verified=1 WHERE id=?').bind(id).run()
    },
    async setBanned(id, flag) {
      await db.prepare('UPDATE users SET banned=? WHERE id=?').bind(flag, id).run()
    },
    async tokenInsert(t) {
      await db.prepare('INSERT INTO tokens(token_hash,user_id,kind,expires_at) VALUES(?,?,?,?)')
        .bind(t.token_hash, t.user_id, t.kind, t.expires_at).run()
    },
    async tokenListByUser(uid, kind) {
      const r = await db.prepare('SELECT * FROM tokens WHERE user_id=? AND kind=?').bind(uid, kind).all()
      return r.results || []
    },
    async tokenGet(hash) {
      return (await db.prepare('SELECT * FROM tokens WHERE token_hash=?').bind(hash).first()) || null
    },
    async tokenUse(hash) {
      await db.prepare('UPDATE tokens SET used_at=1 WHERE token_hash=?').bind(hash).run()
    },
    async tokensClear(uid, kind) {
      await db.prepare('UPDATE tokens SET used_at=1 WHERE user_id=? AND kind=?').bind(uid, kind).run()
    },
    async limitGet(scope, kind) {
      return (await db.prepare('SELECT * FROM limits WHERE scope=? AND kind=?').bind(scope, kind).first()) || null
    },
    async limitSet(scope, kind, row) {
      await db.prepare(
        'INSERT INTO limits(scope,kind,n,ts,until) VALUES(?,?,?,?,?) ' +
        'ON CONFLICT(scope,kind) DO UPDATE SET n=excluded.n, ts=excluded.ts, until=excluded.until'
      ).bind(scope, kind, row.n, row.ts, row.until).run()
    },
    async inviteInsert(v) {
      await db.prepare('INSERT INTO invites(id,code,note,created_at) VALUES(?,?,?,?)')
        .bind(v.id, v.code, v.note, v.created_at).run()
    },
    async inviteGetByCode(code) {
      return (await db.prepare('SELECT * FROM invites WHERE code=?').bind(code).first()) || null
    },
    async inviteGetById(id) {
      return (await db.prepare('SELECT * FROM invites WHERE id=?').bind(id).first()) || null
    },
    async inviteClaim(id, uid, now) {
      const r = await db.prepare(
        'UPDATE invites SET claimed_by=?, claimed_at=? WHERE id=? AND claimed_by IS NULL AND revoked_at IS NULL'
      ).bind(uid, now, id).run()
      return !!(r.meta && r.meta.changes > 0)
    },
    async inviteRevoke(id, now) {
      await db.prepare('UPDATE invites SET revoked_at=? WHERE id=? AND revoked_at IS NULL').bind(now, id).run()
    },
    async inviteSetNote(id, note) {
      await db.prepare('UPDATE invites SET note=? WHERE id=?').bind(note, id).run()
    },
    async sheetRowsSince(since) {
      /* 纸记录（扫码登记）最近有改动的行；admin-core 再按打分时间细数 */
      /* 二宝三宝的纸键名带孩子编号（sumsum:kid2:sheet:v1:…，js/store.js），一起算 */
      const r = await db.prepare("SELECT user_id, value FROM data WHERE (key LIKE 'sumsum:sheet:v1:%' OR key GLOB 'sumsum:kid[0-9]*:sheet:v1:*') AND updated_at>=?")
        .bind(since).all()
      return r.results || []
    },
    /* 每周报告（server/weekly.js）：会员、验证过、没封、没退订、这周还没处理过的账号 */
    async weeklyCandidates(monday, now) {
      const r = await db.prepare(
        "SELECT u.id, u.email FROM users u LEFT JOIN mail_prefs m ON m.uid=u.id " +
        "WHERE u.verified=1 AND u.banned=0 AND (u.plan='full' OR u.full_until>?) " +
        "AND COALESCE(m.weekly_off,0)=0 AND COALESCE(m.weekly_sent,'')<>? ORDER BY u.created_at"
      ).bind(now, monday).all()
      return r.results || []
    },
    async weeklyRows(uid) {
      const r = await db.prepare(
        "SELECT key, value FROM data WHERE user_id=? AND (key LIKE 'sumsum:sheet:v1:%' OR key='sumsum:shizi:wrong:v3' " +
        "OR key LIKE 'sumsum:kid%:sheet:v1:%' OR key LIKE 'sumsum:kid%:shizi:wrong:v3' OR key='sumsum:profile:v1')"
      ).bind(uid).all()
      return r.results || []
    },
    async weeklyMark(uid, monday) {
      await db.prepare('INSERT INTO mail_prefs(uid, weekly_sent) VALUES(?, ?) ON CONFLICT(uid) DO UPDATE SET weekly_sent=excluded.weekly_sent')
        .bind(uid, monday).run()
    },
    async weeklyOff(uid, off) {
      await db.prepare('INSERT INTO mail_prefs(uid, weekly_off) VALUES(?, ?) ON CONFLICT(uid) DO UPDATE SET weekly_off=excluded.weekly_off')
        .bind(uid, off ? 1 : 0).run()
    },
    async weeklyIsOff(uid) {
      const r = await db.prepare('SELECT weekly_off FROM mail_prefs WHERE uid=?').bind(uid).first()
      return !!(r && r.weekly_off)
    },
    async usersList() {
      /* invite_note：邀请码的备注（发给谁），后台「怎么来的」一列用 */
      const r = await db.prepare('SELECT u.id, u.email, u.plan, u.full_until, u.verified, u.banned, u.admin, u.invite_id, u.created_at, i.note AS invite_note FROM users u LEFT JOIN invites i ON i.id=u.invite_id ORDER BY u.created_at DESC').all()
      return r.results || []
    },
    /* 后台活跃度（2026-12-01）：每个账号最近一次打开（登录设备最多一小时记一次）、最近一次同步数据、付过钱没有 */
    async lastSeenAll() {
      const r = await db.prepare('SELECT uid, MAX(last_seen) AS t FROM sessions GROUP BY uid').all()
      return r.results || []
    },
    async lastDataAll() {
      const r = await db.prepare('SELECT user_id AS uid, MAX(updated_at) AS t FROM data GROUP BY user_id').all()
      return r.results || []
    },
    async paidUids() {
      const r = await db.prepare("SELECT DISTINCT uid FROM orders WHERE status='paid'").all()
      return (r.results || []).map(function (x) { return x.uid })
    },
    async sheetRowsOf(uid, since) {
      const r = await db.prepare("SELECT user_id, value FROM data WHERE user_id=? AND (key LIKE 'sumsum:sheet:v1:%' OR key GLOB 'sumsum:kid[0-9]*:sheet:v1:*') AND updated_at>=?")
        .bind(uid, since).all()
      return r.results || []
    },
    /* 奥数视频看到哪儿（js/video-log.js，每个孩子一条） */
    async videoRows() {
      const r = await db.prepare("SELECT user_id, key, value FROM data WHERE key='sumsum:aoshu:videos:v1' OR key GLOB 'sumsum:kid[0-9]*:aoshu:videos:v1'").all()
      return r.results || []
    },
    /* 新手引导走到哪步（js/newcomer.js）：档案和引导状态各一条，全家共用 */
    async guideRows() {
      const r = await db.prepare("SELECT user_id, key, value FROM data WHERE key IN ('sumsum:profile:v1','sumsum:guide:v1')").all()
      return r.results || []
    },
    async videoRowsOf(uid) {
      const r = await db.prepare("SELECT user_id, key, value FROM data WHERE user_id=? AND (key='sumsum:aoshu:videos:v1' OR key GLOB 'sumsum:kid[0-9]*:aoshu:videos:v1')").bind(uid).all()
      return r.results || []
    },
    async invitesList() {
      const r = await db.prepare(
        'SELECT i.*, u.email AS claimed_email, u.banned AS claimed_banned FROM invites i LEFT JOIN users u ON u.id=i.claimed_by ORDER BY i.created_at DESC'
      ).all()
      return r.results || []
    },
    async dataRows(uid) {
      const r = await db.prepare('SELECT key, value, updated_at FROM data WHERE user_id=?').bind(uid).all()
      return (r.results || []).map(x => ({ key: x.key, value: x.value, updated_at: x.updated_at }))
    },
    async dataDeletePrefixBefore(uid, prefix, before) {
      /* prefix 只来自代码常量，不含 LIKE 通配符 */
      await db.prepare('DELETE FROM data WHERE user_id=? AND key LIKE ? AND updated_at<?')
        .bind(uid, prefix + '%', before).run()
    },
    /* 纸记录清理：没打过分（rating 为空）的早于 before 删，打过分的早于 ratedBefore 删。
       值坏了（不是 JSON）的按没打分算。CASE 保证 json_extract 只碰合法 JSON */
    async dataDeleteSheetsBefore(uid, prefix, before, ratedBefore) {
      await db.prepare(
        "DELETE FROM data WHERE user_id=? AND key LIKE ? AND (updated_at<? OR (updated_at<? AND " +
        "COALESCE(CASE WHEN json_valid(value) THEN json_extract(value,'$.rating') END,'{}') IN ('{}','null')))"
      ).bind(uid, prefix + '%', ratedBefore, before).run()
    },
    async dataBytes(uid) {
      const r = await db.prepare('SELECT COALESCE(SUM(LENGTH(value)),0) AS n FROM data WHERE user_id=?').bind(uid).first()
      return r.n
    },
    async dataUpsert(uid, key, value, updated_at) {
      const r = await db.prepare(
        'INSERT INTO data(user_id,key,value,updated_at) VALUES(?,?,?,?) ' +
        'ON CONFLICT(user_id,key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at ' +
        'WHERE excluded.updated_at>data.updated_at'
      ).bind(uid, key, value, updated_at).run()
      return !!(r.meta && r.meta.changes > 0)
    }
  }
}
