# 临床研究与数据底稿 · 葡萄膜黑色素瘤（小瞳宝 UveaPal）

更新：2026-11-23 · 角色：Analyst。本台「仅回顾，不解读」。所有医学阈值均标来源层级：
**L1 国家/中国官方指南** · **L2 国际指南（NCCN/AJCC，未取得原件）** · **L3 文献/二次来源** · **L4 化验单自带参考范围**。未核验一律「待核」。

## 1 疾病与解剖

| 亚位 | 说明（事实陈述） |
|---|---|
| 脉络膜 | 最常见起源部位 |
| 睫状体 | 次之；AJCC 以「睫状体受累」作 T 分期后缀 b |
| 虹膜 | 较少；AJCC 第 8 版另有虹膜独立 T 分类，本台不展开 |

与皮肤黑色素瘤区别：驱动基因 GNAQ / GNA11（另有 CYSLTR2、PLCB4），不是 BRAF（L3）。

## 2 AJCC T 分期录入口径（L2，未取得原件）

- 脉络膜/睫状体按「最大基底直径（mm）」与「超声瘤体厚度（mm）」分 1–4 类，后缀 a/b/c/d 表示有无睫状体受累与巩膜外侵犯。
- **本台不推算 T**：`uveal_pathology.documented_ajcc_text` 仅原文照录（如「T2a」）；基底直径、厚度分列存客观毫米值。
- 瘤体厚度变化标 `±mm`，不标 `%`。

## 3 分子与预后分层（登记报告原话，不下结论）

| 项目 | 记录字段 | 层级 |
|---|---|---|
| 驱动突变 GNAQ/GNA11 | `driver_gene_text` | L3 |
| 3 号染色体（二体 / 单体 Monosomy 3） | `chr3_text` | L3 |
| 8q 扩增 | `chr8q_text` | L3 |
| BAP1 / SF3B1 / EIF1AX | `prognostic_gene_text` | L3 |
| GEP Class 1A / 1B / 2 | `gep_class_text` | L3 |
| PRAME | `prame_text` | L3 |
| HLA-A*02:01 | `hla_typing.allele_text / result_state` | L3（tebentafusp 靶向免疫门槛）|

- 「中国适应证」只认中国官方来源（NMPA 批件 / 国家卫健委 / CSCO）。tebentafusp 的中国批准状态**未核验**，本台界面不得写「已获批/可用」，只显示「HLA-A*02:01 结果：阳性/阴性/待查」及「适应证以中国官方来源为准，待核」。
- 分子结果如何影响随访强度，归医生解读。

## 4 保眼局部治疗与并发症随访

- 碘-125 / 钌-106 敷贴近距离放疗、质子治疗 vs 眼球摘除：`plaque_radiation_records` 记录方式、起止日、顶点剂量（医嘱原值 Gy）、时长（h）。取舍归医生。
- 放射性视网膜病变/黄斑水肿：`ocular_exam_logs` 记眼底/OCT 报告原话；抗 VEGF 眼内注射入 `anti_vegf_injections`（药名、日期、注射原因原话、OCT 中心黄斑厚度 μm）。
- 随访指标：`BCVA_DECIMAL`（0.01–1.2）、`IOP`（mmHg）、`TUMOR_THICKNESS`（mm）。
- 通用参考范围不预置：眼压正常范围与视力阈值若展示，须标 L3/L4 并「待核」。

## 5 肝脏转移监测

- 转移性疾病中肝脏为最主要部位（文献常引约 90%，L3）。监测手段类别：肝脏 MRI / 超声 + LDH、GGT、ALP、ALT。具体间隔（如每 3–6 月）依医嘱，指南间隔条文待核（L2 未取得原件）。
- `liver_surveillance_imaging`：影像日期、模态、报告原话、医嘱下次复查日。
- `systemic_liver_therapies`：全身 / 肝定向治疗（灌注、栓塞、消融、免疫治疗）原话记录。
- 本台只显示数值、×ULN 与趋势，不判定「转移」「进展」。

## 6 核心监测指标 4 组 8 项（全站唯一顺序）

| 组 | key | 指标 | 单位 | 变化口径 | 图形 |
|---|---|---|---|---|---|
| liver_surveillance | `LDH` | 乳酸脱氢酶 | U/L | ×ULN；缺上限 → `needsUln`；% | 曲线 |
| liver_surveillance | `GGT` | γ-谷氨酰转移酶 | U/L | ×ULN；缺上限 → `needsUln`；% | 曲线 |
| liver_function | `ALP` | 碱性磷酸酶 | U/L | ×ULN；缺上限 → `needsUln`；% | 曲线 |
| liver_function | `ALT` | 谷丙转氨酶 | U/L | ×ULN；缺上限 → `needsUln`；% | 曲线 |
| ocular_metrics | `TUMOR_THICKNESS` | 眼部超声瘤体厚度 | mm | `±mm`，不标 % | 曲线 |
| ocular_metrics | `BCVA_DECIMAL` | 患眼最佳矫正视力（小数记录 0.01–1.2） | — | 绝对差 | 曲线 |
| ocular_symptom | `IOP` | 患眼眼压 | mmHg | % 或绝对差（取 abs） | 曲线 |
| ocular_symptom | `VISUAL_DISTRESS` | 视觉干扰/畏光/疲劳自评 | 0–10 分 | 绝对差 | **仅离散节点，不连线** |

- ×ULN 必须使用**该张化验单自带上限**（`ref_high`），不得借用通用上限；缺则返回 `needsUln`。
- 可比组 = care_phase + method + org + unit，不跨组合并。
- 分级/报警仅在有 L4 或 L1/L2 来源时展示，且标来源层级。

## 7 临床试验快照（真实数据）

- 来源：ClinicalTrials.gov API v2；脚本 `scripts/fetch-uveal-trials-2026.mjs`；快照日期 2026-11-23。
- 检索：`uveal melanoma`（298）、`choroidal melanoma`（86）、`ocular melanoma`（313）；去重 **331** 条，直接含葡萄膜/脉络膜/眼部黑色素瘤关键词 277，招募中 46，含中国中心 6。
- 产物：`research/trials-snapshot.json`；`research/uveal/{manifest.json,trials-2026.jsonl,uveal_trials_2026.sqlite,README.md}`；`node scripts/check-trial-snapshot.mjs .` PASS。
- 状态均为「登记状态，未核实」；三档匹配只比对字段，不判定入组资格。

## 8 医学边界（红线）

1. 仅回顾，不解读；解读归医生。
2. 中国适应证只认中国官方来源。
3. 阈值标来源层级，未核验标「待核」。
4. **0 患者访谈**：本项目未做任何患者/医生访谈，设计依据为公开文献与自查，如实标注。
5. 私密记录三出口隔离（看板 / 导出 / AI 上下文），`is_private=1` 一律排除。
6. 演示档案 A/B 为合成数据，非真实患者。
