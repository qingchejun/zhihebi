-- 每周报告邮件：退订与「这周发过没有」（2026-11-29 会员方案第 4 期）。只新建一张表，不动已有数据
CREATE TABLE IF NOT EXISTS mail_prefs(
  uid TEXT PRIMARY KEY,
  weekly_off INTEGER NOT NULL DEFAULT 0,
  weekly_sent TEXT
);
