-- BOX WMS 默认数据预置（幂等，可重复执行）
-- 部门：上面 / 下面；小店：HC（上面）、QC（下面）

INSERT OR IGNORE INTO departments (id, name, created_at, updated_at)
VALUES ('dept-shangmian', '上面', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000);

INSERT OR IGNORE INTO departments (id, name, created_at, updated_at)
VALUES ('dept-xiamian', '下面', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000);

INSERT OR IGNORE INTO shops (id, department_id, name, created_at, updated_at)
VALUES ('shop-hc', 'dept-shangmian', 'HC', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000);

INSERT OR IGNORE INTO shops (id, department_id, name, created_at, updated_at)
VALUES ('shop-qc', 'dept-xiamian', 'QC', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000);
