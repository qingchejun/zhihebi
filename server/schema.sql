-- 已存在库的增量迁移见 tools/migrate-*.sql（各只跑一次）
CREATE TABLE IF NOT EXISTS users(
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  pw_hash TEXT NOT NULL,
  pw_salt TEXT NOT NULL,
  pwver INTEGER NOT NULL DEFAULT 1,
  verified INTEGER NOT NULL DEFAULT 0,
  admin INTEGER NOT NULL DEFAULT 0,
  banned INTEGER NOT NULL DEFAULT 0,
  invite_id TEXT,
  created_at INTEGER NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free', /* free = 免费版；full = 永久会员（2026-12-24 前的邀请码、管理员手动开通）。见 tools/migrate-20261124-plan.sql */
  full_until INTEGER NOT NULL DEFAULT 0 /* 免费账号的完整版到期时间（毫秒）：7 天体验、年卡、邀请码（2026-12-24 起一年）都写这里。见 tools/migrate-20261127-full-until.sql */
);
CREATE TABLE IF NOT EXISTS data(
  user_id TEXT NOT NULL,
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, key)
);
CREATE TABLE IF NOT EXISTS tokens(
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  used_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_tokens_user ON tokens(user_id, kind);
CREATE TABLE IF NOT EXISTS limits(
  scope TEXT NOT NULL,
  kind TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  ts INTEGER NOT NULL DEFAULT 0,
  until INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (scope, kind)
);
CREATE TABLE IF NOT EXISTS invites(
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  revoked_at INTEGER,
  claimed_by TEXT,
  claimed_at INTEGER,
  activated_at INTEGER,
  days INTEGER NOT NULL DEFAULT 365 -- 开通几天，0 = 永久（tools/migrate-20261224-invite-days.sql）
);
CREATE INDEX IF NOT EXISTS idx_invites_claimed ON invites(claimed_by);
CREATE INDEX IF NOT EXISTS idx_users_unverified ON users(verified, created_at); -- 清理 48 小时没验证的账号用
CREATE TABLE IF NOT EXISTS sessions( -- 登录设备：一个账号最多 3 台同时登录（见 auth-core openSession、tools/migrate-20261124-sessions.sql）
  id TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  last_seen INTEGER NOT NULL,
  ended_at INTEGER,
  ended_reason TEXT -- kicked = 被第 4 台挤掉；logout = 自己退出；pw = 改 / 重设密码
);
CREATE INDEX IF NOT EXISTS idx_sessions_uid ON sessions(uid, ended_at);
CREATE TABLE IF NOT EXISTS wants( -- 「开通时通知我」：付费开通上线前想买完整版的账号（tools/migrate-20261125-wants.sql）
  uid TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS roadmap_votes( -- 路线图「我想要」：每个账号每项一行（tools/migrate-20261223-roadmap.sql；server/roadmap.js）
  uid TEXT NOT NULL,
  item TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(uid, item)
);
-- 「有错？」用户报错（tools/migrate-20261224-reports.sql；server/report.js）
CREATE TABLE IF NOT EXISTS reports(
  id TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  module TEXT NOT NULL,
  spot TEXT NOT NULL,
  kind TEXT NOT NULL,
  word TEXT NOT NULL,
  note TEXT NOT NULL,
  ref TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  closed_at INTEGER
);
CREATE INDEX IF NOT EXISTS reports_status ON reports(status, created_at);
CREATE INDEX IF NOT EXISTS reports_uid ON reports(uid);
CREATE TABLE IF NOT EXISTS orders( -- 完整版年卡订单（Waffo 收款，2026-11-28，tools/migrate-20261128-orders.sql；server/pay-core.js）
  id TEXT PRIMARY KEY,            -- 我们的订单号，也是 Waffo 的 orderMerchantExternalId
  uid TEXT NOT NULL,              -- 账号（删账号不删订单，留作账目）
  email TEXT NOT NULL,            -- 下单时的邮箱
  amount INTEGER NOT NULL,        -- 分
  currency TEXT NOT NULL,
  days INTEGER NOT NULL,          -- 这单加几天完整版
  status TEXT NOT NULL,           -- pending 待付 / paid 已付 / refunded 已退 / mismatch 金额对不上（没开通，人工看）
  waffo_session TEXT,
  waffo_payment_id TEXT,          -- 付款号：同一笔只开通一次
  refund_ticket TEXT,
  created_at INTEGER NOT NULL,
  paid_at INTEGER,
  granted_at INTEGER,             -- 加过天数的时间（和记已付同一事务，只加一次）
  refunded_at INTEGER,
  revoked_at INTEGER              -- 退款后扣回天数的时间（只扣一次）
);
CREATE INDEX IF NOT EXISTS idx_orders_uid ON orders(uid, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_payment ON orders(waffo_payment_id) WHERE waffo_payment_id IS NOT NULL;
CREATE TABLE IF NOT EXISTS mail_prefs( -- 每周报告邮件（2026-11-29 会员方案第 4 期，server/weekly.js；tools/migrate-20261129-mail-prefs.sql）
  uid TEXT PRIMARY KEY,
  weekly_off INTEGER NOT NULL DEFAULT 0, -- 1 = 点了退订
  weekly_sent TEXT,                      -- 最近一次处理到哪一周（那周周一的日期）：同一周不重发
  expire_off INTEGER NOT NULL DEFAULT 0, -- 1 = 退订了会员到期提醒（server/daily.js；tools/migrate-20261225-expire-mail.sql）
  expire_sent INTEGER NOT NULL DEFAULT 0 -- 提醒过的是哪个到期日（full_until）：同一个只发一次
);
-- 邀请积分（tools/migrate-20261225-points.sql；server/points-core.js）
CREATE TABLE IF NOT EXISTS refcodes( -- 每个账号的推荐码（6 位；会员邀请码是 8 位，按长度分辨）
  uid TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS referrals( -- 谁邀请了谁：一个账号只有一个邀请人
  invitee TEXT PRIMARY KEY,       -- 被邀请的账号；到账后删号的换成 gone- 开头的随机编号
  inviter TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  verified_at INTEGER,            -- 验证邮箱（或补填推荐码）的时间，14 天从这里算
  day1 TEXT, day2 TEXT,           -- 用过的头两天（北京日期，按服务器收到同步的时间）
  status TEXT NOT NULL,           -- pending 等着用 / credited 已到账 / expired 过了 14 天 / rejected 不算 / cancelled 站长取消
  reason TEXT NOT NULL DEFAULT '', -- rejected：browser 同一浏览器、email 同一邮箱、again 删号重来；cancelled：admin
  settled_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_referrals_inviter ON referrals(inviter, created_at);
CREATE TABLE IF NOT EXISTS points( -- 积分流水：只加行不改行，余额 = 求和
  id TEXT PRIMARY KEY,            -- 永久会员兑换到的邀请码，invites.id 就是这个编号
  uid TEXT NOT NULL,
  delta INTEGER NOT NULL,
  kind TEXT NOT NULL,             -- invite 朋友用起来了 / invite-cancel 站长取消 / paid 朋友付费 / paid-cancel 退款或取消，收回 / redeem 兑换
  ref TEXT NOT NULL,              -- 被邀请的账号，或「账号:页面给的兑换编号」
  days INTEGER NOT NULL DEFAULT 0, -- 兑换到的天数
  created_at INTEGER NOT NULL,
  UNIQUE(kind, ref)               -- 同一件事只记一次
);
CREATE INDEX IF NOT EXISTS idx_points_uid ON points(uid, created_at);
