-- 会员到期提醒邮件（第三批，docs/superpowers/specs/2026-12-24-invite-year-points-design.md 第 5 节；server/daily.js）。只加列，不动旧数据。只跑一次。
ALTER TABLE mail_prefs ADD COLUMN expire_off INTEGER NOT NULL DEFAULT 0;
ALTER TABLE mail_prefs ADD COLUMN expire_sent INTEGER NOT NULL DEFAULT 0;
