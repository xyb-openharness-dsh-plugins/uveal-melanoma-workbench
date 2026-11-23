# 开发需求与默认值 · 小瞳宝 UveaPal（葡萄膜黑色素瘤工作台）

> 研发窗口（2026-11-23）：继承 Track B 任务书与 M1–M2 分析定稿。

## 一、范围与不可让步约束

1. **资料目录真入口**：`cordis.patch.yml` 配置 `config.root: !!js dshHomePath('uveal')`，设置页调用 `uiWorkspace.pickDirectory()`/`showDirectoryPicker()` 并硬拒主目录、桌面、下载根目录、tmp。
2. **临床试验四段齐全**：接入 `research/trials-snapshot.json` 与 `research/uveal/`（331 条真实快照，277 条葡萄膜黑色素瘤强相关，46 条招募中，6 条含中国中心，快照日期 `2026-11-23`）；可对照 `<2` 不出百分数；仅存 `trials_matches` 与本地收藏态，0 判读列。
3. **A/B 双演示档案 + 新建患者落 SQLite**：完整落地档案 A（苏明哲 T2a 敷贴放疗后 3 个月保眼随访）与档案 B（林佩瑶 T3a 敷贴放疗后 22 个月随访+5次抗VEGF注射），支持 `POST /api/uveal/subjects` 创建 `is_demo = 0` 真实档案并整页联动。
4. **一图秀严格对标小粉宝**：数值曲线各自按全期 `min/max` 独立归一化并以 `smoothPath` 平滑绘制；`VISUAL_DISTRESS` 与单点记录仅画离散节点不连线；顶部独立泳道呈现保眼敷贴放疗与抗 VEGF 注射菱形与竖虚线；开关治疗轨绝不改动数值曲线坐标。
5. **私密三出口隔离**：`feelings_logs` 等标 `is_private = 1` 的记录由统一过滤函数从看板摘要、导出文档、AI 上下文三出口完全排除。
6. **严禁残留旧病种词条**：`check-derivative-leftovers.mjs` 必须覆盖 MH/NK/LSCD/FHL/TIO/VWD/CerviPal/PinkyPal/MerkelPal 等全部既往词表。

## 二、医学红线（K1–K5）

- **K1 仅回顾，不解读**：不推算 AJCC 分期，不下恶性预后结论，仅照录报告原文与客观数值。
- **K2 解读归医生**：LDH/GGT/ALP/ALT 标 ×ULN（缺上限显示 needsUln）；TUMOR_THICKNESS 标 ±mm；异常统一引导向眼肿瘤/眼底/肝病专科医生沟通。
- **K3 中国适应证只认中国官方来源**：未核验处一律标待核（tebentafusp 中国状态未核验不得写已获批）。
- **K4 0 患者访谈 · 0 临床审核诚实声明**：全站显式可见。
- **K5 0 判读列与 MinerU 6 部件闭环**：通过 `check-schema-words.mjs` 与 `check-conformance.mjs`。
