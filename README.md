# 小瞳宝 UveaPal · 葡萄膜黑色素瘤（Uveal Melanoma）患者与照护者工作台

葡萄膜黑色素瘤（Uveal Melanoma · 小瞳宝 UveaPal · NCCN #43）患者与照护者的本机优先工作台：眼部超声尺寸与 AJCC 分期、GNAQ/GNA11/BAP1/3号染色体单体/GEP 分子预后分层与 HLA-A*02:01 状态档案、保眼敷贴放疗/质子治疗与视力眼压随访、肝脏转移监测（肝脏 MRI/LDH/GGT/ALP）与小瞳宝风格一图秀、临床试验三档匹配与私密三出口隔离

这是接入骨架，尚未实现真实业务。初始化后先将 [项目设计提示词](docs/DESIGN-PROMPT.md) 交给当前Agent；它应展示实际路径并以已有用户/场景/流程素材对齐设计者、研究与取舍原则。癌种项目另有 [完整专用提示词](prompts/NEW-CANCER-WORKBENCH.md)。需求见 [BRIEF](docs/BRIEF.md)，规格见 [SPEC](docs/SPEC.md)，任务见 [TASKS](docs/TASKS.md)；先读 [AGENTS](AGENTS.md)。CLI输出交接与首问，实际对话由Agent接续。


## 疾病概要

### 1. 定义

葡萄膜黑色素瘤（Uveal Melanoma · NCCN #43）是起源于眼内葡萄膜（虹膜、睫状体、脉络膜）黑素细胞的恶性肿瘤，是成人最常见的原发性眼内恶性肿瘤，其中脉络膜最常受累，睫状体次之，虹膜较少。驱动机制以 GNAQ / GNA11 常见突变为主，不同于皮肤黑色素瘤常见的 BRAF 突变。AJCC 第 8 版按基底最大直径与眼部超声瘤体厚度分类。BAP1 突变、3 号染色体单体（Monosomy 3）及基因表达谱 GEP Class 2 提示远处转移高风险。本工作台仅回顾记录，不做诊断推算。

### 2. 医学资料规范和指南情况

| 机构 | 文件 | 版本 / 年份 | 原件状态 | 本台的用途 |
|---|---|---|---|---|
| NCCN | NCCN Clinical Practice Guidelines: Uveal Melanoma | NCCN #43 | 官方入口（需自行注册） | 局限期保眼治疗与转移随访节奏登记 |
| AJCC | AJCC Cancer Staging Manual 第 8 版 · 眼部葡萄膜黑色素瘤 | 2017 | 未取得原件（据二次来源） | 基底直径与超声厚度分期字段照录 |
| COMS | Collaborative Ocular Melanoma Study 系列报告 | 2006 等 | 未取得原件（历史文献） | 碘-125 敷贴放疗历史背景参照 |
| 国家卫健委 / CSCO | 中国黑色素瘤诊疗指南（眼部章节待核） | 待核 | 未取得原件（待核） | 中国适应证与医疗常规基准核验 |
| ClinicalTrials.gov | 注册库 API v2 快照 | 2026-11-23 | 已取得实采快照（331 条） | 临床试验三档匹配唯一数据底 |

### 3. 目前治疗全景概要

- **眼内局限期（保眼与根治）**：碘-125 或钌-106 敷贴近距离放疗（Plaque Brachytherapy）、质子治疗，目的是控制瘤体并保留眼球与视功能；瘤体过大或视功能丧失时行眼球摘除术；放疗后并发放射性黄斑水肿常采用抗 VEGF 药物（如雷珠单抗）玻璃体腔注射维持视力。
- **转移监测与全身/肝定向治疗**：肝脏是最常见远处转移靶器官（占 80%–90%）；定期开展肝脏 MRI（推荐平扫+增强）及血清 LDH/GGT/ALP 监测；孤立转移可评估肝动脉化疗栓塞（TACE）、消融或手术；针对 HLA-A*02:01 阳性者有 T 细胞受体双特异性分子（tebentafusp）等全身手段，中国适应证以官方批件为准。
- 以上是文献与指南里列出的手段，按病期与线序排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。

### 4. 发展趋势

- **分期与分子分型更新**：AJCC 第 8 版进一步强化结合超声测量与分子遗传学（GEP、3号染色体单体、BAP1）进行综合随访分层。
- **靶向免疫进展**：2022 年 1 月美国 FDA 批准针对 gp100/CD3 的 Tebentafusp 用于 HLA-A*02:01 阳性转移性葡萄膜黑色素瘤；中国 NMPA 状态待核，界面不作已获批陈述。
- **临床试验真实快照（2026-11-23）**：本工作台通过 ClinicalTrials.gov API v2 实采去重共收录 **331 条**研究（其中葡萄膜黑色素瘤强相关 **277 条**、招募中 **46 条**、含中国中心 **6 条**），随包保存于 `research/trials-snapshot.json` 与 `research/uveal/`。

---


## 开发顺序

先共创SPEC和候选数据关系，再交付HTML交互工作台；由用户确认对应版本/模块后，复核SCHEMA/API并实现生产功能。确认记录见docs/PROTOTYPE-REVIEW.md；模型不依赖前端Tab/流程。模板骨架不是业务已确认。

## 当前能力

- 一个 DSH 工作台注册、认证的健康接口、版本展示与标准/大字切换。
- 已明确选择布局：business-first。business-first 使用 customFrame；模板不创建会话或复制聊天。需要 AI 协助时按官方合同接入原生 conversation 和会话管理。
- 无业务数据库、无演示患者、无真实密钥；所有业务页按确认 spec 逐项实现。

## 开发与本地验收

需要 Node.js 22+、Git、包管理器和可用 DSH Desktop；采用 SQLite 时另核验 node:sqlite 版本条件。宿主 peers 的范围仅是模板基线，请与目标 Desktop 实际依赖核对。

```bash
npm install
npm run check
npm run pack:check
npm pack
```

`npm run check` 只保证"能装"（语法 + 装包合同），第一天就该是绿的。`npm run audit` 管"还是不是家族里的一员"：版本三处一致、`lib/layout.js` 面板参数单一来源、检查链完整、文档与密钥卫生，**只看代码与文件，不看文档自述**。新项目刚生成时 audit 必然有 fail，那是待办清单；交付/发布前必须清零，存在 fail 不得发布（`npm run release:check` 一次跑完两者）。

跑的时间点：**每次改完**跑 `check`；**G2 原型确认后、写业务代码前**先跑一次 `audit`（这时缺的多是 `lib/layout.js`、`VERSION` 这类结构，越早补越便宜）；**交付/装机前**必须跑 `release:check`；**发布或投稿前**把 `npm run audit --json` 的 `xx/xx 通过 · N 失败 · M 待人工` 抄进 `docs/RELEASE.md` 的「家族一致性」一行。`✗` 是结构缺口（补齐，或在 `docs/DEV-REQUIREMENTS-<日期>.md` 写明偏离理由并由用户确认），`!` 是需人工判断的项（逐条给「已人工确认 / 确实没有」）。

`npm install` 可能按 npm 策略解析 peer；勿为消警告重复打包宿主 runtime。客户端本身是单文件；引入 TS/组件库后需添加构建步骤并保留单文件导出。

本地安装入口以当前 Desktop/CLI 帮助为准。安装后按 [docs/06-VALIDATION-AND-RELEASE.md](docs/06-VALIDATION-AND-RELEASE.md) 与官方自测完成真实 UI 验收，并填写 [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md)。静态检查不代表已加载。

Logo 来源与使用限制见 assets/README.md。许可证、作者、仓库/发布策略由本项目维护者确认后填写；模板默认为 private/UNLICENSED。

感谢小x宝社区、DataElement 社区，以及 sam / hhx / 繁华的 ❤️ 贡献。

初始化来源记录见 `.dsh-wb-starter.json`。更新社区脚手架不会覆盖本项目；需要升级时先用相同确认配置在临时目录生成，再审阅差异。CLI 用法见 [docs/CLI-GIT.md](docs/CLI-GIT.md)。

## HTML先行与数据演进

业务开发前先交付HTML交互工作台原型、实际预览并由用户确认版本/hash和范围。数据设计先区分领域事实、流程状态和页面读模型，走查前端/流程变化、兼容与迁移；原型对象不直接作为表。见[规范](docs/14-HTML-AND-DATA-CONTRACT.md)。
