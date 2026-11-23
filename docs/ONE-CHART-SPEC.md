# 病情一图秀规格 · 小瞳宝（严格对标小粉宝 breast-cancer-workbench）

## 1 总则
- 一图叠加 8 项指标；每条数值曲线**全期独立归一化**（各自 min–max），互不影响纵轴。
- 曲线用 `smoothPath` 平滑插值；节点为白边立体圆点；末点做标签避让。
- 单点记录（仅 1 个观测）与 `VISUAL_DISTRESS`（离散自评）**只画节点，不连线**。
- 点选节点 Pin，可回源到对应记录；超限（如 ×ULN 超出）值回弹到绘图区边界，标注真实值。
- 变化文案：LDH/GGT/ALP/ALT 标 ×ULN（缺上限显示「需补充化验单上限」= `needsUln`）；`TUMOR_THICKNESS` 标 `±mm`，不标 `%`。

## 2 指标与色板（顺序全站唯一）
| 序 | key | 组 | 模式 |
|---|---|---|---|
| 1 | LDH | liver_surveillance | curve |
| 2 | GGT | liver_surveillance | curve |
| 3 | ALP | liver_function | curve |
| 4 | ALT | liver_function | curve |
| 5 | TUMOR_THICKNESS | ocular_metrics | curve（±mm）|
| 6 | BCVA_DECIMAL | ocular_metrics | curve |
| 7 | IOP | ocular_symptom | curve |
| 8 | VISUAL_DISTRESS | ocular_symptom | discrete_node |

## 3 治疗轨（顶部独立泳道）
- 菱形竖虚线：敷贴放疗（`plaque_radiation_records`）、抗 VEGF 眼内注射（`anti_vegf_injections`）。
- 阶段色带：敷贴放疗后随访期 / 长期随访期；全身/肝定向治疗（如有）。
- 开关治疗轨**不得改变**任何数值曲线 `path[d]` 坐标（独立泳道，不占曲线绘图区）。

## 4 隐私
- `is_private=1` 记录不进入一图秀节点标签、导出与 AI 上下文。

## 5 验收
- A 档案：单点节点不连线；B 档案：7 条曲线各 8 点 + VISUAL_DISTRESS 8 个离散节点；GGT 第 5 点 needsUln；治疗轨 6 个菱形（1 放疗 + 5 注射）；开关治疗轨前后 `path[d]` 逐字符相等。
