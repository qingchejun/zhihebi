-- 一次性迁移：邀请码改一年（2026-12-24）。加一列「开通几天」，0 = 永久。
-- 要在代码上线【之前】跑；旧代码不认这一列，不受影响。只能跑一次（第二次会报列已存在，不改任何东西）。
-- 已经用掉的码当时开的是永久会员，记成 0；没用过的按新规矩 365 天。账号表不动，永久会员仍是永久。
ALTER TABLE invites ADD COLUMN days INTEGER NOT NULL DEFAULT 365;
UPDATE invites SET days=0 WHERE activated_at IS NOT NULL;
