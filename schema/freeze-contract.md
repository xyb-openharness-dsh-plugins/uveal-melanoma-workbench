# 数据库迁移冻结合同（小瞳宝 UveaPal）

> 门禁脚本 `scripts/check-schema-words.mjs` 核对本文件记录的 `0001_initial.sql` SHA-256。
> 原则：`0001_initial.sql` 冻结后只增不改；后续结构变更只允许新增 `0003_*.sql`。

- **主 Schema 基准**：`schema/schema.sql`（与 `schema/0001_initial.sql` 同源）
- **冻结日期**：2026-11-23
- **0001_initial.sql SHA-256**：`8c24a00cc32182b3d3ddebdfb2c941f4e970cb2cd5cc9aee7b30a60bf6860b88`
- **0002_app_setting.sql**：运行时键值配置表（`data_root`）
- **表数**：28 张（含 app_setting）；0 判读列
