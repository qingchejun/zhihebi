-- 邀请积分（第二批，docs/superpowers/specs/2026-12-24-invite-year-points-design.md；server/points-core.js）。只建新表，不动旧表。各只跑一次。
CREATE TABLE refcodes(
  uid TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE referrals(
  invitee TEXT PRIMARY KEY,
  inviter TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  verified_at INTEGER,
  day1 TEXT,
  day2 TEXT,
  status TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  settled_at INTEGER
);
CREATE INDEX idx_referrals_inviter ON referrals(inviter, created_at);
CREATE TABLE points(
  id TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  delta INTEGER NOT NULL,
  kind TEXT NOT NULL,
  ref TEXT NOT NULL,
  days INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  UNIQUE(kind, ref)
);
CREATE INDEX idx_points_uid ON points(uid, created_at);
