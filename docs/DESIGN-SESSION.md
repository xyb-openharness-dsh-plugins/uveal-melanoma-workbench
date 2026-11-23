# 设计会话记录 · 小瞳宝 UveaPal

## 2026-11-23 · M1–M2 Analyst 会话
- 输入：coordinator 看板 #70 任务单；参考仓库只读学架构，未搬运任何旧病种词条。
- 决策 D1：指标固定 4 组 8 项，顺序全站唯一（见 CLINICAL-DATA §6）。
- 决策 D2：AJCC T 不推算，仅原文照录；HLA-A*02:01 仅登记结果，不给药物资格结论。
- 决策 D3：tebentafusp 中国状态未核验，界面禁写「已获批/可用」。
- 决策 D4：VISUAL_DISTRESS 离散节点不连线；TUMOR_THICKNESS 标 ±mm。
- 决策 D5：Schema 28 张表，0 判读列，0001 冻结。
- 决策 D6：试验快照用真实 API，331 条，含 `isUvealSpecific` 标记以区分泛眼部黑色素瘤噪声。
- 事实声明：0 患者访谈；A/B 档案为合成。
- 待决：NCCN 版本与中国官方来源核对（交 coordinator/auditor 跟进）。
