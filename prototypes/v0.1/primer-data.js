/* 36 号 · 疾病概要（葡萄膜黑色素瘤 Uveal Melanoma · 小瞳宝 UveaPal）
 * 四段固定顺序：definition → evidence → landscape → trend
 * 同步自 docs/DISEASE-PRIMER.md；仅陈述公开指南与实采事实，不作诊断或个体推荐。 */
window.DISEASE_PRIMER = {
  disease: '葡萄膜黑色素瘤（Uveal Melanoma · NCCN #43）',
  brand: '小瞳宝 UveaPal',
  updated: '2026-11-23',
  disclaimer: '本概要基于公开医学指南与本地整理资料撰写（当前 0 患者访谈 · 0 临床审核），仅供背景认知与复诊沟通准备，不构成诊断或个体化治疗选择。',
  sections: [
    {
      id: 'definition',
      title: '1. 定义',
      intro: '葡萄膜黑色素瘤是起源于眼内葡萄膜（虹膜、睫状体、脉络膜）黑素细胞的恶性肿瘤，是成人最常见的原发性眼内恶性肿瘤，其中脉络膜最常受累，睫状体次之，虹膜较少。',
      points: [
        '分子驱动机制：常见驱动突变为 GNAQ / GNA11，不同于皮肤黑色素瘤常见的 BRAF 突变。',
        '解剖分类与分期：AJCC 第 8 版按基底最大直径与眼部超声测定瘤体厚度对脉络膜及睫状体黑色素瘤进行 T 分期分类，虹膜肿瘤另有独立分类标准。',
        '预后相关分子标志物：BAP1 突变、3 号染色体单体（Monosomy 3）及基因表达谱 GEP Class 2 提示远处转移高风险；GEP Class 1A/1B、3 号染色体二体及 EIF1AX 突变多提示较低转移风险。',
        '边界声明：本台只记录与回顾，不替医生定分期、不下预后结论；分期与分子结果一律以医院检验报告与病历原文为准。'
      ],
      sources: [
        {
          org: 'AJCC',
          doc: 'AJCC Cancer Staging Manual 第 8 版（眼部葡萄膜黑色素瘤章节）',
          version: '2017',
          nolink: true,
          note: '未取得原件，据公开权威二次来源整理 T 分期字段，页码待核'
        }
      ]
    },
    {
      id: 'evidence',
      title: '2. 医学资料规范和指南情况',
      intro: '本工作台仅对照公开权威指南与本机已核标准整理字段结构，明确标注“已取得原件”“官方入口（需自行注册）”与“未取得原件（据二次来源）”三类来源状态。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件状态', '本台的用途'],
        rows: [
          [
            'NCCN',
            'NCCN Clinical Practice Guidelines in Oncology: Uveal Melanoma',
            'NCCN #43',
            { url: 'https://www.nccn.org/guidelines/category_1', kind: 'hub', text: '官方入口（需自行注册）↗', note: 'NCCN 需在官网免费注册后查看，本台未随包分发原件' },
            '眼局部治疗（敷贴放疗/质子/摘除）与全身肝脏随访监测节奏登记'
          ],
          [
            'AJCC',
            'AJCC Cancer Staging Manual 第 8 版 · 眼部葡萄膜黑色素瘤',
            '2017',
            { nolink: true, text: '未取得原件（据二次来源整理）', note: '仅提供 T 分期字段的原文照录格式，不推算' },
            'T1–T4 分期标准字段与基底直径/超声厚度原文照录'
          ],
          [
            'COMS',
            'Collaborative Ocular Melanoma Study 系列报告',
            '2006 等',
            { nolink: true, text: '未取得原件（历史文献）', note: '仅作敷贴放疗与摘除历史对照的背景登记' },
            '碘-125 敷贴近距离放疗历史对照背景登记'
          ],
          [
            '国家卫健委 / CSCO',
            '中国黑色素瘤诊疗指南（眼部章节待核）',
            '待核',
            { nolink: true, text: '未取得原件（待核）', note: '中国适应证与口径只认中国官方来源；未核验处一律标待核' },
            '中国境内医疗常规与药物适应证核验基准'
          ],
          [
            'ClinicalTrials.gov',
            '注册库 API v2',
            '快照 2026-11-23',
            { url: 'https://clinicaltrials.gov/api/v2/studies', kind: 'fulltext', text: '实采快照已归档（331 条）↗' },
            '临床试验三档匹配的唯一数据底'
          ]
        ]
      },
      sources: [
        {
          org: 'NCCN',
          doc: 'Uveal Melanoma Guidelines (NCCN #43)',
          version: '官方目录入口',
          entry: true,
          url: 'https://www.nccn.org/guidelines/category_1',
          note: '需读者自行在 NCCN 官网免费注册后查看，本台未取得该版原件'
        },
        {
          org: 'ClinicalTrials.gov',
          doc: 'ClinicalTrials.gov API v2 快照',
          version: '2026-11-23',
          original: true,
          kind: 'fulltext',
          url: 'https://clinicaltrials.gov/api/v2/studies'
        }
      ]
    },
    {
      id: 'landscape',
      title: '3. 目前治疗全景概要',
      intro: '葡萄膜黑色素瘤的干预主要按眼内局限期保眼/根治与远处转移监测两个维度推进。以下是文献与指南中列出的手段类别，按病期与线序排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。',
      groups: [
        {
          label: '3.1 眼内局限期治疗',
          points: [
            '保眼放射治疗：碘-125 或钌-106 敷贴近距离放疗（Plaque Brachytherapy）、质子束放疗（Proton Beam Therapy），目的是在消灭眼内肿瘤的同时尽力保留眼球及可用视力。',
            '眼球摘除术（Enucleation）：适用于肿瘤体积过大、累及视神经或伴严重继发性青光眼等无法保留眼球的患者。',
            '局部辅助与并发症处理：经瞳孔温热疗法（TTT）、局部手术切除；放疗后并发放射性黄斑水肿或视网膜病变时，常需眼内注射抗 VEGF 药物（如雷珠单抗、阿柏西普等）以维持黄斑区结构。'
          ]
        },
        {
          label: '3.2 转移监测与全身/肝定向治疗',
          points: [
            '肝脏定期影像随访：肝脏是葡萄膜黑色素瘤最常见的远处转移靶器官（占 80%–90% 以上）。指南建议定期进行高分辨率肝脏 MRI（推荐平扫加增强或弥散加权）或腹部超声，结合血清 LDH、GGT、ALP、ALT 动态监测。',
            '肝定向局部治疗：针对孤立或局限性肝转移，可评估手术切除、经导管肝动脉化疗栓塞（TACE）、经皮肝动脉灌注化疗（HAIC）或消融治疗。',
            '靶向与全身免疫治疗：针对 HLA-A*02:01 阳性患者的 T 细胞受体双特异性分子（Tebentafusp）；其他包括免疫检查点抑制剂联合方案。中国大陆具体适应证以 NMPA 正式批件为准。'
          ]
        }
      ],
      points: [
        '以上是文献与指南里列出的手段，按病期与线序排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。'
      ],
      closing: '以上是文献与指南里列出的手段，按病期与线序排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。',
      sources: [
        {
          org: 'NCCN',
          doc: 'NCCN Clinical Practice Guidelines: Uveal Melanoma',
          version: 'NCCN #43',
          entry: true,
          url: 'https://www.nccn.org/guidelines/category_1',
          note: '未取得原件，据公开指南概要整理'
        }
      ]
    },
    {
      id: 'trend',
      title: '4. 发展趋势',
      intro: '基于权威登记库与监管公开信息整理的临床研究演进动态：',
      points: [
        '分期标准迭代：AJCC 第 8 版（2017 发布）进一步细化了基于超声测量基底直径和厚度的解剖分期，并强调结合分子变异状态评估系统性转移风险。',
        '靶向免疫突破：2022 年 1 月美国 FDA 批准针对 gp100 与 CD3 的双特异性融合蛋白 Tebentafusp 用于治疗 HLA-A*02:01 阳性的不可切除或转移性葡萄膜黑色素瘤；中国 NMPA 审评与上市状态尚待官方核实，本台不作已获批陈述。',
        '临床在研规模：截至 2026-11-23，ClinicalTrials.gov 登记检索到葡萄膜与眼部黑色素瘤相关试验 331 项，其中葡萄膜黑色素瘤强相关试验 277 项，招募中试验 46 项，含中国中心试验 6 项。',
        '局部保护与视功能维持：长效抗 VEGF 制剂、脉络膜微循环保护方案及新型眼内近距离放射同位素正在开展多项多中心前瞻性观察研究。'
      ],
      sources: [
        {
          org: 'ClinicalTrials.gov',
          doc: 'ClinicalTrials.gov API v2 检索快照',
          version: '2026-11-23',
          original: true,
          kind: 'fulltext',
          url: 'https://clinicaltrials.gov/api/v2/studies'
        }
      ]
    }
  ]
}
