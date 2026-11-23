# 差异矩阵（DIFF-MATRIX）· 葡萄膜黑色素瘤（Uveal Melanoma · 小瞳宝 UveaPal）

- **核查日期**：2026-11-23
- **重名率门禁**：≤ 70%（严禁带入 MH/NK/LSCD/FHL/TIO/VWD/CerviPal/PinkyPal/MerkelPal 等其他病种词条）

## 核心差异项比对

| 维度 | 参考工程底本（Vulvar / Breast） | 葡萄膜黑色素瘤（Uveal Melanoma · 小瞳宝 UveaPal） | 判定 |
|---|---|---|---|
| **病种与分期** | FIGO 外阴癌 / 乳腺癌 TNM | AJCC 第 8 版葡萄膜（脉络膜/睫状体/虹膜）黑色素瘤 T 分期（基于基底最大直径与超声厚度） | 完全独立（0% 重叠） |
| **分子预后分型** | HPV 双通路 / HR/HER2 | GEP Class 1A/1B/2、3 号染色体单体（Monosomy 3）、BAP1/EIF1AX、GNAQ/GNA11 突变与 HLA-A*02:01 | 专病独有（0% 重叠） |
| **核心指标 1 组** | SCC_AG, CRP / CA15-3, CEA | `LDH`（乳酸脱氢酶）、`GGT`（γ-谷氨酰转肽酶） | 肝转移核心监测标志酶 |
| **核心指标 2 组** | HB, ALB / WBC, ANC | `ALP`（碱性磷酸酶）、`ALT`（谷丙转氨酶） | 肝脏代谢与生化耐受 |
| **核心指标 3 组** | 腿围差, 切口评分 / 臂围差 | `TUMOR_THICKNESS`（眼部超声瘤体隆起厚度 mm）、`BCVA_DECIMAL`（最佳矫正视力小数） | 眼科超声与视功能客观指标 |
| **核心指标 4 组** | 外阴痛痒, 放疗脱皮 / 体重 | `IOP`（眼内压 mmHg）、`VISUAL_DISTRESS`（视觉干扰与畏光生活质量自评 NRS） | 眼内压与视觉生活质量 |
| **特异性业务表** | `vulvar_pathology`, `surgery_margin_sln` | `uveal_pathology`, `molecular_prognosis`, `hla_typing`, `ocular_ultrasound`, `plaque_radiation_records`, `anti_vegf_injections`, `ocular_exam_logs`, `liver_surveillance_imaging`, `systemic_liver_therapies`, `visual_distress_logs` | 完全独立（0% 重叠） |
| **品牌与视觉** | 小槿宝 VulvaPal / 小粉宝 PinkyPal | **小瞳宝 UveaPal**（Logo: `瞳`，静谧深靛蓝/星瞳蓝护眼主题） | 0% 重叠 |

**结论**：专病词条与业务实体 0% 重名，通过差异核验门禁。
