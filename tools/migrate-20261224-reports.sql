-- 一次性迁移：「有错？」用户报错（2026-12-24）。只新建一张表和它的索引，不动已有数据；带 IF NOT EXISTS，重复跑也没事。
-- 要在代码上线【之前】跑：删账号（repo-d1 deleteUser）会一起清这张表，表不存在删账号会失败。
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
