# 开发计划（DEV-PLAN）· 小瞳宝 UveaPal

- **目标版本**：`0.1.0`
- **多智能体分工**：
  - **M1–M2（`uveal-analyst`，已完成）**：ClinicalTrials.gov 真实快照抓取（331 条去重，277 条葡萄膜黑色素瘤强相关）、医学边界与分子预后分层规范（`CLINICAL-DATA.md`）、规格与 A/B 双档案契约（`SPEC.md`）、规范化 SQLite Schema 28 表冻结（`schema/schema.sql` + `0001_initial.sql` + `freeze-contract.md`）。
  - **M3–M6（`uveal-builder`，当前棒）**：
    1. M3：构建 `prototypes/v0.1/index.html`（静谧靛蓝/星瞳蓝主视觉、`瞳` 徽标、4 组 8 项 194px 3D 翻转卡、参考小粉宝的一图秀独立归一化曲线+离散自评节点+顶部保眼敷贴与抗VEGF注射泳道、24+ 叶子路由 0 孤儿页、331 条试验四段匹配、疾病概要 `?` 整页视图、私密三出口隔离、A/B 档案切换 + 新建档案）。
    2. M4–M5：实现 `lib/db.mjs`、`src/client.js`、`lib/client.js`、`dsh/`、`scripts/migrate-public.mjs`（同步 `public/`）、`scripts/check-derivative-leftovers.mjs`（覆盖全量底本禁词表）、三套 Playwright 探针与 ≥45 条单元测试。
    3. M6：版本四处同源（`0.1.0`）、README 疾病概要+截图墙实渲、打包 `release/xyb-community-uveal-melanoma-workbench-0.1.0.tgz` 并通过解包活服验证。
  - **M7（`uveal-auditor`）**：独立运行全套硬门禁及其 `--self-test`、面板契约、探针验收、`npm test`、`npm run audit` 与发版签认。
