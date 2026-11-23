# 项目规格 v0.1 · 小瞳宝 UveaPal（葡萄膜黑色素瘤）

状态：Analyst 交付稿（M1–M2）。确认人/日期：待 coordinator 确认。0 患者访谈如实标注。

## 1 问题、用户与最小闭环
- 用户：葡萄膜黑色素瘤患者与照护者（本机优先）。
- 闭环：录入眼部超声/视力/眼压/肝脏监测 → 4 组 8 项指标卡 + 一图秀回顾 → 复诊清单导出（排除私密）→ 试验线索三档匹配。
- 不做：判读、分期推算、疗效/预后结论、药物推荐。

## 2 方案与 ADR
- ADR-1 数据库：SQLite（`node:sqlite`），schema 28 张表、0 判读列，`schema/0001_initial.sql` 冻结（sha256 见 `schema/freeze-contract.md`）。
- ADR-2 试验：直接用 ClinicalTrials.gov 真实快照（331 条，2026-11-23），不手写假数据。
- ADR-3 一图秀：对标小粉宝（`breast-cancer-workbench`）曲线/节点规范，见 `ONE-CHART-SPEC.md`。

## 3 指标（4 组 8 项，全站唯一顺序）
`liver_surveillance`：LDH、GGT ｜ `liver_function`：ALP、ALT ｜ `ocular_metrics`：TUMOR_THICKNESS、BCVA_DECIMAL ｜ `ocular_symptom`：IOP、VISUAL_DISTRESS。
详见 `CLINICAL-DATA.md` §6。×ULN 型缺 `ref_high` → `needsUln`；TUMOR_THICKNESS 变化 `±mm`；VISUAL_DISTRESS 仅离散节点。

## 4 A/B 合成演示档案数据契约

> 全部为合成数据，非真实患者。`is_demo=1`。ULN 取各行自带 `ref_high`（L4）。

### 档案 A · 苏明哲（`demo_a_su`）
- 52 岁男；右眼脉络膜黑色素瘤；`documented_ajcc_text`="T2a"（报告原文）；基底直径 11.2 mm；超声厚度 4.8 mm（2026-07-28）。
- 分子（`molecular_prognosis`，2026-08-02，细针穿刺活检）：GEP Class 1A；二体 3 号染色体；EIF1AX 突变；驱动 GNAQ 突变。
- `hla_typing`：HLA-A*02:01 待查（`result_state`='待查'）。
- 治疗：碘-125 敷贴近距离放疗，2026-08-14 植入、2026-08-20 取出，顶点剂量医嘱 85 Gy，144 h。锚点 `anchor_date`=2026-08-20，`anchor_label`="敷贴取出日"，状态卡：放疗后约 3 个月（保眼随访期，`care_phase`="敷贴放疗后随访期"）。
- 基线肝脏 MRI 2026-08-05：报告原话「肝脏未见明确占位」，下次复查医嘱 2027-02。
- 指标（单点为主）：

| 指标 | 日期 | 值 | `ref_high` |
|---|---|---|---|
| LDH | 2026-11-12 | 198 U/L | 250 |
| GGT | 2026-11-12 | 36 U/L | 60 |
| ALP | 2026-11-12 | 88 U/L | 125 |
| ALT | 2026-11-12 | 28 U/L | 50 |
| TUMOR_THICKNESS | 2026-07-28 / 2026-11-12 | 4.8 / 4.6 mm | — |
| BCVA_DECIMAL | 2026-07-28 / 2026-11-12 | 0.9 / 0.8 | — |
| IOP | 2026-11-12 | 14 mmHg | — |
| VISUAL_DISTRESS | 2026-11-12 | 5 | — |

- 私密：`feelings_logs` ×2 `is_private=1`（kind=anxiety，如「复查前一周睡不好，担心肝转移」「不敢告诉母亲具体病情」）。另 1 条 `visit_prep_items` `is_private=1`。
- 复诊清单（公开）：问医生下次超声与肝脏 MRI 时间；HLA-A*02:01 检测何时出结果。

### 档案 B · 林佩瑶（`demo_b_lin`）
- 61 岁女；左眼脉络膜黑色素瘤；`documented_ajcc_text`="T3a"；基底直径 14.2 mm；治疗前超声厚度 6.9 mm（2024-12-20）。
- 分子（2024-12-26）：Monosomy 3；BAP1 突变；GEP Class 2；8q 扩增；驱动 GNA11 突变；PRAME 阳性（报告原话）。
- `hla_typing`：HLA-A*02:01 阳性。
- 治疗：碘-125 敷贴 2025-01-08 植入、2025-01-14 取出（顶点剂量医嘱 85 Gy，138 h）。锚点 2025-01-14，"敷贴取出日"，状态卡：放疗后 22 个月（`care_phase`="长期随访期"）。
- 抗 VEGF 眼内注射（放射性黄斑水肿，医生记录原话）`anti_vegf_injections` ×5：2025-08-15（CMT 420 μm）、2025-09-16、2025-10-17、2026-03-02、2026-06-01（药名原话「雷珠单抗 0.5 mg」）。
- `liver_surveillance_imaging`：每 3 个月肝脏 MRI，共 8 次，与指标日期一致；报告原话均为「肝脏未见新发明确占位」（合成）。`systemic_liver_therapies` 0 条（如实为空）。
- **完整 8 点曲线**（季度）：

| 日期 | 2025-02-10 | 2025-05-12 | 2025-08-11 | 2025-11-10 | 2026-02-09 | 2026-05-11 | 2026-08-10 | 2026-11-09 |
|---|---|---|---|---|---|---|---|---|
| LDH（ULN 250） | 182 | 190 | 176 | 205 | 198 | 210 | 201 | 195 |
| GGT（ULN 45） | 32 | 35 | 38 | 41 | 44（**缺 ref_high → needsUln**） | 40 | 43 | 39 |
| ALP（ULN 125） | 78 | 82 | 85 | 90 | 88 | 95 | 92 | 89 |
| ALT（ULN 40） | 19 | 22 | 21 | 25 | 23 | 27 | 24 | 22 |
| TUMOR_THICKNESS mm | 6.2 | 5.6 | 5.1 | 4.8 | 4.5 | 4.3 | 4.2 | 4.1 |
| BCVA_DECIMAL | 0.6 | 0.5 | 0.4 | 0.5 | 0.6 | 0.6 | 0.5 | 0.5 |
| IOP mmHg | 15 | 16 | 14 | 17 | 16 | 18 | 17 | 16 |
| VISUAL_DISTRESS（离散） | 4 | 5 | 6 | 4 | 3 | 3 | 4 | 3 |

  8 点的 `care_phase` 均为"长期随访期"；ALP/ALT 的 `ref_high` 分别 125/40 全程自带；LDH 250、GGT 45（除 2026-02-09 缺失外）。
- 私密隔离样本：`feelings_logs` ×3 `is_private=1`（kind=anxiety/family，如「每次 MRI 前三天紧张」「不想让女儿看到我的复查单」）；`visit_prep_items` 私密 ×1。
- 复诊清单（公开）：问下一次肝脏 MRI 预约；左眼黄斑水肿是否需继续监测 OCT；全身随访周期。
- 治疗轨（一图秀泳道）：敷贴放疗 2025-01-14（菱形）；抗 VEGF 5 次（菱形）；阶段色带「长期随访期」。

### 验收（契约自检）
- A：指标单点为主、含 ≥2 条 `is_private=1`；B：8 项指标均 8 点（VISUAL_DISTRESS 只画节点）、含 1 个 `needsUln` 点、≥3 条私密。
- 三出口（看板摘要 / 导出 / AI 上下文）0 条私密泄漏。

## 5 功能范围
链接 FEATURE-INVENTORY.csv（builder 维护）。9 大一级视图、≥24 叶子路由、0 孤儿页由 builder 落地。

## 6 医学边界
见 `CLINICAL-DATA.md` §8。
