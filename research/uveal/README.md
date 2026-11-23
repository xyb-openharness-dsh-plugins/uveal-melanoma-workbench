# 葡萄膜黑色素瘤（Uveal Melanoma · 小瞳宝 UveaPal）2026 临床试验实采快照

- **病种**：葡萄膜黑色素瘤（Uveal Melanoma / Choroidal/Ocular Melanoma，ICD-10: C69）
- **快照日期**：2026-11-23
- **抓取时间（UTC）**：2026-11-23T01:59:30.247Z
- **数据来源**：ClinicalTrials.gov API v2（`https://clinicaltrials.gov/api/v2/studies`）
- **采集脚本**：`scripts/fetch-uveal-trials-2026.mjs`
- **去重后总记录数**：331 条
- **标题/适应症直接含葡萄膜黑色素瘤关键词**：277 条
- **登记状态为 RECRUITING（招募中，未核实）**：46 条
- **含中国/港澳台研究中心**：6 条

## 检索词与通道终态
- `uveal melanoma`：SUCCESS（抓取 298 / API totalCount=298）
- `choroidal melanoma`：SUCCESS（抓取 86 / API totalCount=86）
- `ocular melanoma`：SUCCESS（抓取 313 / API totalCount=313）

## 四件套文件
1. `manifest.json`：快照元数据与 SHA-256 校验
2. `trials-2026.jsonl`：标准 12 字段 JSONL（331 行）
3. `uveal_trials_2026.sqlite`：结构化 SQLite 数据库（`trials` 表 331 行、`trial_details` 表 331 行、`source_statuses` 表 3 行）
4. `README.md`：本说明文档

## 口径声明
- 登记状态 ≠ 有效 ≠ 安全 ≠ 可入组；快照随时间过期，实际入组资格以研究中心与主诊医生核实为准
- 当前快照直接采自 ClinicalTrials.gov API v2 公开登记接口；ChiCTR/CDE 离线语料未覆盖葡萄膜黑色素瘤，如需国内中心补充需现场联网核验官方登记库
