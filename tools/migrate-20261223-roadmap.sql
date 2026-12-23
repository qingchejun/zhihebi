-- 一次性迁移：路线图「我想要」（2026-12-23）。只新建一张表，不动已有数据；带 IF NOT EXISTS，重复跑也没事。
-- 要在代码上线【之前】跑：删账号（repo-d1 deleteUser）会一起清这张表，表不存在删账号会失败。
CREATE TABLE IF NOT EXISTS roadmap_votes(
  uid TEXT NOT NULL,
  item TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY(uid, item)
);
