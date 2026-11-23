/* 小瞳宝 UveaPal · 葡萄膜黑色素瘤工作台合成演示数据（与 docs/SPEC.md §4 及 schema/schema.sql 完全同源）
 * 全部人物、病历、数值为高仿真虚构合成示例（isDemo: true），仅用于功能演示；
 * 临床试验样本直接取自 research/trials-snapshot.json（ClinicalTrials.gov API v2，2026-11-23，共 331 条）。 */
;(function (global) {
  "use strict"

  var METRIC_GROUPS = [
  {
    "key": "liver_surveillance",
    "title": "肝脏转移监测（核心标志酶）"
  },
  {
    "key": "liver_function",
    "title": "肝脏生化与代谢耐受"
  },
  {
    "key": "ocular_metrics",
    "title": "眼部超声与视功能指标"
  },
  {
    "key": "ocular_symptom",
    "title": "眼内压与视觉生活质量"
  }
]

  var METRIC_DEFS = [
  {
    "key": "LDH",
    "title": "乳酸脱氢酶（LDH）",
    "shortTitle": "LDH",
    "category": "liver_surveillance",
    "catTitle": "肝脏转移监测（核心标志酶）",
    "unit": "U/L",
    "decimals": 0,
    "chartMode": "curve",
    "changeMode": "uln",
    "color": "#b03a2e",
    "ctcaeTerm": null,
    "refNote": "常用参考上限 <250 U/L（以当次化验单自带 ref_high 为准）",
    "note": "葡萄膜黑色素瘤肝转移早期监测重要标志酶；以化验单自带 ref_high 折算 ×ULN。"
  },
  {
    "key": "GGT",
    "title": "γ-谷氨酰转肽酶（GGT）",
    "shortTitle": "GGT",
    "category": "liver_surveillance",
    "catTitle": "肝脏转移监测（核心标志酶）",
    "unit": "U/L",
    "decimals": 0,
    "chartMode": "curve",
    "changeMode": "uln",
    "color": "#d45c7a",
    "ctcaeTerm": null,
    "refNote": "常用参考上限女性 <45 U/L、男性 <60 U/L（缺上限显示 needsUln）",
    "note": "胆道与肝内微转移敏感指标；缺上限时标注 needsUln。"
  },
  {
    "key": "ALP",
    "title": "碱性磷酸酶（ALP）",
    "shortTitle": "ALP",
    "category": "liver_function",
    "catTitle": "肝脏生化与代谢耐受",
    "unit": "U/L",
    "decimals": 0,
    "chartMode": "curve",
    "changeMode": "uln",
    "color": "#b36b12",
    "ctcaeTerm": null,
    "refNote": "常用参考 45–125 U/L（化验单上限 ref_high）",
    "note": "肝脏与骨骼代谢生化指标；仅回顾趋势，不替代影像结论。"
  },
  {
    "key": "ALT",
    "title": "谷丙转氨酶（ALT）",
    "shortTitle": "ALT",
    "category": "liver_function",
    "catTitle": "肝脏生化与代谢耐受",
    "unit": "U/L",
    "decimals": 0,
    "chartMode": "curve",
    "changeMode": "uln",
    "color": "#d18b2a",
    "ctcaeTerm": null,
    "refNote": "常用参考 <40–50 U/L（化验单上限 ref_high）",
    "note": "肝细胞损伤常规监测指标。"
  },
  {
    "key": "TUMOR_THICKNESS",
    "title": "瘤体超声隆起高度（厚度）",
    "shortTitle": "瘤体厚度",
    "category": "ocular_metrics",
    "catTitle": "眼部超声与视功能指标",
    "unit": "mm",
    "decimals": 1,
    "chartMode": "curve",
    "changeMode": "abs",
    "color": "#264a73",
    "ctcaeTerm": null,
    "refNote": "眼科标准眼球超声（A/B超）测量瘤体最大隆起高度，变化按 ±mm 标注",
    "note": "保眼敷贴放疗后随访主要局部解剖变化指标，数值按绝对毫米差值呈现。"
  },
  {
    "key": "BCVA_DECIMAL",
    "title": "最佳矫正视力（BCVA 小数）",
    "shortTitle": "最佳矫正视力",
    "category": "ocular_metrics",
    "catTitle": "眼部超声与视功能指标",
    "unit": "小数",
    "decimals": 2,
    "chartMode": "curve",
    "changeMode": "abs",
    "color": "#3e6b9c",
    "ctcaeTerm": null,
    "refNote": "标准对数视力表矫正视力小数记录（0.1–1.0）",
    "note": "患眼视功能保留与黄斑区受累监测客观指标。"
  },
  {
    "key": "IOP",
    "title": "眼内压（IOP）",
    "shortTitle": "眼压",
    "category": "ocular_symptom",
    "catTitle": "眼内压与视觉生活质量",
    "unit": "mmHg",
    "decimals": 0,
    "chartMode": "curve",
    "changeMode": "abs",
    "color": "#2d7d6b",
    "ctcaeTerm": null,
    "refNote": "正常参考区间约 10–21 mmHg（非接触或压平眼压计）",
    "note": "放疗后青光眼及前房并发症随访监测。"
  },
  {
    "key": "VISUAL_DISTRESS",
    "title": "视觉干扰与畏光生活质量自评",
    "shortTitle": "视觉困扰 NRS",
    "category": "ocular_symptom",
    "catTitle": "眼内压与视觉生活质量",
    "unit": "分",
    "decimals": 0,
    "chartMode": "discrete_node",
    "changeMode": "abs",
    "color": "#7b5ea8",
    "ctcaeTerm": null,
    "refNote": "0–10 分主观视觉困扰/畏光自评；一图秀仅画离散节点不连线",
    "note": "患者视物变形、视物遮挡、闪光感与畏光主观记录，只画离散节点。"
  }
]

  var TRIAL_SNAPSHOT_META = {
  "snapshotDate": "2026-11-23",
  "source": "ClinicalTrials.gov API v2",
  "total": 331,
  "relevant": 277,
  "recruiting": 46,
  "chinaSites": 6,
  "honestyNote": "当前快照采自 ClinicalTrials.gov API v2（2026-11-23，共 331 条）；登记状态一律未核实，粗筛符合度不代表入组资格或疗效，中国大陆药物适应证以国家药监局 NMPA 官方批件为准。"
}

  var TRIAL_SAMPLES = [
  {
    "recordId": "ctgov:NCT01665183",
    "nctId": "NCT01665183",
    "title": "Phase 1 Trial of ADI-PEG 20 Plus Cisplatin in Patients With Metastatic Melanoma or Other Advanced Solid Malignancies",
    "fullTitle": "Phase 1 Trial of ADI-PEG 20 Plus Cisplatin in Patients With Metastatic Melanoma or Other Advanced Solid Malignancies",
    "studyType": "干预性（INTERVENTIONAL）",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "COMPLETED",
    "phases": [
      "PHASE1"
    ],
    "conditions": [
      "Cutaneous Melanoma, Uveal Melanoma, Ovarian Carcinoma or Other Advanced Solid Tumors"
    ],
    "interventions": [
      "ADI-PEG 20"
    ],
    "countries": [
      "United States",
      "Taiwan"
    ],
    "hasChinaSite": true,
    "isUvealSpecific": true,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT01665183",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  },
  {
    "recordId": "ctgov:NCT01735955",
    "nctId": "NCT01735955",
    "title": "An Open Label, Multi-center Nilotinib Roll-over Protocol for Patients Who Have Completed a Previous Novartis-sponsored Nilotinib Study and Are Judged by the Investigator to Benefit From Continued Nilotinib Treatment",
    "fullTitle": "An Open Label, Multi-center Nilotinib Roll-over Protocol for Patients Who Have Completed a Previous Novartis-sponsored Nilotinib Study and Are Judged by the Investigator to Benefit From Continued Nilotinib Treatment",
    "studyType": "干预性（INTERVENTIONAL）",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "COMPLETED",
    "phases": [
      "PHASE4"
    ],
    "conditions": [
      "Chronic Myelogenous Leukemia (CML)",
      "Metastatic Gastrointestinal Stromal Tumors (GIST)",
      "Acute Lymphoblastic Leukemia (ALL)",
      "Receptor Tyrosine Kinase (KIT) Mutated Melanoma"
    ],
    "interventions": [
      "Nilotinib"
    ],
    "countries": [
      "United States",
      "Austria",
      "Canada",
      "France",
      "Hong Kong",
      "Hungary",
      "Israel",
      "Italy",
      "Netherlands",
      "Russia",
      "Singapore",
      "Slovakia",
      "South Korea",
      "Spain",
      "Sweden",
      "United Kingdom"
    ],
    "hasChinaSite": true,
    "isUvealSpecific": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT01735955",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  },
  {
    "recordId": "ctgov:NCT02702973",
    "nctId": "NCT02702973",
    "title": "Characteristic Analysis of Retinopathy Associated With High Doses of Interferon α-2b Therapy in Patients With Melanomas of the Skin",
    "fullTitle": "Characteristic Analysis of Retinopathy Associated With High Doses of Interferon α-2b Therapy in Patients With Melanomas of the Skin",
    "studyType": "观察性（OBSERVATIONAL）",
    "rawStudyType": "OBSERVATIONAL",
    "overallStatus": "UNKNOWN",
    "phases": [],
    "conditions": [
      "Retinopathy"
    ],
    "interventions": [
      "Observe the fundus characteristics after therapy."
    ],
    "countries": [
      "China"
    ],
    "hasChinaSite": true,
    "isUvealSpecific": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT02702973",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  },
  {
    "recordId": "ctgov:NCT06206681",
    "nctId": "NCT06206681",
    "title": "Efficacy and Safety of Ultrapulse Carbon Dioxide Laser Treatment in Eyelid Tumors",
    "fullTitle": "Efficacy and Safety of Ultrapulse Carbon Dioxide Laser Treatment in Eyelid Tumors",
    "studyType": "观察性（OBSERVATIONAL）",
    "rawStudyType": "OBSERVATIONAL",
    "overallStatus": "UNKNOWN",
    "phases": [],
    "conditions": [
      "Eyelid Tumor",
      "Xanthelasma Palpebrarum",
      "Pigmented Nevi",
      "Keratosis"
    ],
    "interventions": [
      "Ultra-pulsed Carbon Dioxide Laser"
    ],
    "countries": [
      "China"
    ],
    "hasChinaSite": true,
    "isUvealSpecific": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT06206681",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  },
  {
    "recordId": "ctgov:NCT07406724",
    "nctId": "NCT07406724",
    "title": "Randomized, Controlled, Open-label Phase 2 Clinical Trial of HS-IT101 Injection Versus Chemotherapy for Patients With Advanced Melanoma",
    "fullTitle": "Randomized, Controlled, Open-label Phase 2 Clinical Trial of HS-IT101 Injection Versus Chemotherapy for Patients With Advanced Melanoma",
    "studyType": "干预性（INTERVENTIONAL）",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "RECRUITING",
    "phases": [
      "PHASE2"
    ],
    "conditions": [
      "Melanoma (Excluding Uveal Melanoma)"
    ],
    "interventions": [
      "Tumor Tissue Sampling",
      "Lymphodepletion Conditioning",
      "Infusion of HS-IT101 Injection",
      "IL-2 Administration for Tumor-Infiltrating Lymphocyte (TIL) Therapy",
      "Investigator's selection of appropriate chemotherapy regimen"
    ],
    "countries": [
      "China"
    ],
    "hasChinaSite": true,
    "isUvealSpecific": true,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT07406724",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  },
  {
    "recordId": "ctgov:NCT07627698",
    "nctId": "NCT07627698",
    "title": "An Open-Label, Multicenter Phase 1/2 Study of Allogeneic Dual-Target CSPG4/GD2 CAR-NK Cells (EB-DTKN-401) in Adults With Unresectable or Metastatic Cutaneous Melanoma or Metastatic Uveal Melanoma",
    "fullTitle": "An Open-Label, Multicenter Phase 1/2 Study of Allogeneic Dual-Target CSPG4/GD2 CAR-NK Cells (EB-DTKN-401) in Adults With Unresectable or Metastatic Cutaneous Melanoma or Metastatic Uveal Melanoma",
    "studyType": "干预性（INTERVENTIONAL）",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "RECRUITING",
    "phases": [
      "PHASE1",
      "PHASE2"
    ],
    "conditions": [
      "Unresectable Melanoma",
      "Metastatic Cutaneous Melanoma",
      "Metastatic Uveal Melanoma"
    ],
    "interventions": [
      "EB-DTKN-401 allogeneic dual-target CSPG4/GD2 CAR-NK cells",
      "Fludarabine",
      "Cyclophosphamide"
    ],
    "countries": [
      "China"
    ],
    "hasChinaSite": true,
    "isUvealSpecific": true,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT07627698",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  },
  {
    "recordId": "ctgov:NCT01438658",
    "nctId": "NCT01438658",
    "title": "Assessing the Clinical Effectiveness of Serum Biomarkers in the Diagnosis of Metastatic Uveal Melanoma",
    "fullTitle": "Assessing the Clinical Effectiveness of Serum Biomarkers in the Diagnosis of Metastatic Uveal Melanoma",
    "studyType": "观察性（OBSERVATIONAL）",
    "rawStudyType": "OBSERVATIONAL",
    "overallStatus": "RECRUITING",
    "phases": [],
    "conditions": [
      "Uveal Melanoma"
    ],
    "interventions": [],
    "countries": [
      "Israel"
    ],
    "hasChinaSite": false,
    "isUvealSpecific": true,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT01438658",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  },
  {
    "recordId": "ctgov:NCT03050268",
    "nctId": "NCT03050268",
    "title": "Familial Investigations of Childhood Cancer Predisposition",
    "fullTitle": "Familial Investigations of Childhood Cancer Predisposition",
    "studyType": "观察性（OBSERVATIONAL）",
    "rawStudyType": "OBSERVATIONAL",
    "overallStatus": "RECRUITING",
    "phases": [],
    "conditions": [
      "Acute Leukemia",
      "Adenomatous Polyposis",
      "Adrenocortical Carcinoma",
      "AML",
      "BAP1 Tumor Predisposition Syndrome",
      "Carney Complex",
      "Choroid Plexus Carcinoma",
      "Constitutional Mismatch Repair Deficiency Syndrome",
      "Diamond-Blackfan Anemia",
      "DICER1 Syndrome",
      "Dyskeratosis Congenita",
      "Emberger Syndrome",
      "Familial Acute Myeloid Leukemia",
      "Familial Adenomatous Polyposis",
      "Fanconi Anemia",
      "Familial Cancer",
      "Familial Wilms Tumor",
      "Familial Neuroblastoma",
      "GIST",
      "Hereditary Breast and Ovarian Cancer",
      "Hereditary Paraganglioma-Pheochromocytoma Syndrome",
      "Hodgkin Lymphoma",
      "Juvenile Polyposis",
      "Li-Fraumeni Syndrome",
      "Lynch Syndrome",
      "MDS",
      "Melanoma Syndrome",
      "Multiple Endocrine Neoplasia Type 1",
      "Multiple Endocrine Neoplasia Type 2",
      "Neuroblastoma",
      "Neurofibromatosis Type 1",
      "Neurofibromatosis Type II",
      "Nevoid Basal Cell Carcinoma Syndrome",
      "Non Hodgkin Lymphoma",
      "Noonan Syndrome and Other Rasopathy",
      "Overgrowth Syndromes",
      "Pancreatic Cancer",
      "Peutz-Jeghers Syndrome",
      "Pheochromocytoma/Paraganglioma",
      "PTEN Hamartoma Tumor Syndrome",
      "Retinoblastoma",
      "Rhabdoid Tumor Predisposition Syndrome",
      "Rhabdomyosarcoma",
      "Rothmund-Thomson Syndrome",
      "Tuberous Sclerosis",
      "Von Hippel-Lindau Disease"
    ],
    "interventions": [],
    "countries": [
      "United States"
    ],
    "hasChinaSite": false,
    "isUvealSpecific": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT03050268",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  },
  {
    "recordId": "ctgov:NCT03686124",
    "nctId": "NCT03686124",
    "title": "Phase 1/2 Study Evaluating Genetically Modified Autologous T Cells Expressing a TCR Recognizing a Cancer/Germline Antigen as Monotherapy or in Combination With Nivolumab in Patients With Recurrent and/or Refractory Solid Tumors",
    "fullTitle": "Phase 1/2 Study Evaluating Genetically Modified Autologous T Cells Expressing a TCR Recognizing a Cancer/Germline Antigen as Monotherapy or in Combination With Nivolumab in Patients With Recurrent and/or Refractory Solid Tumors",
    "studyType": "干预性（INTERVENTIONAL）",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "RECRUITING",
    "phases": [
      "PHASE1",
      "PHASE2"
    ],
    "conditions": [
      "Refractory Cancer",
      "Recurrent Cancer",
      "Solid Tumor, Adult",
      "Cancer"
    ],
    "interventions": [
      "IMA203 Product",
      "IMA203 product- flat dose",
      "IMA203CD8 Product",
      "Nivolumab",
      "IMADetect®"
    ],
    "countries": [
      "United States",
      "Germany"
    ],
    "hasChinaSite": false,
    "isUvealSpecific": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT03686124",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  },
  {
    "recordId": "ctgov:NCT03809585",
    "nctId": "NCT03809585",
    "title": "Observational Study of Iris Tumors",
    "fullTitle": "Observational Study of Iris Tumors",
    "studyType": "观察性（OBSERVATIONAL）",
    "rawStudyType": "OBSERVATIONAL",
    "overallStatus": "RECRUITING",
    "phases": [],
    "conditions": [
      "Iris Tumor"
    ],
    "interventions": [],
    "countries": [
      "United States"
    ],
    "hasChinaSite": false,
    "isUvealSpecific": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT03809585",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  },
  {
    "recordId": "ctgov:NCT03947385",
    "nctId": "NCT03947385",
    "title": "A Phase 1/2 Study of IDE196 in Patients With Solid Tumors Harboring GNAQ/11 Mutations or PRKC Fusions",
    "fullTitle": "A Phase 1/2 Study of IDE196 in Patients With Solid Tumors Harboring GNAQ/11 Mutations or PRKC Fusions",
    "studyType": "干预性（INTERVENTIONAL）",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "RECRUITING",
    "phases": [
      "PHASE1",
      "PHASE2"
    ],
    "conditions": [
      "Metastatic Uveal Melanoma",
      "Cutaneous Melanoma",
      "Colorectal Cancer",
      "Other Solid Tumors"
    ],
    "interventions": [
      "IDE196",
      "Binimetinib",
      "Crizotinib"
    ],
    "countries": [
      "United States",
      "Australia",
      "Canada"
    ],
    "hasChinaSite": false,
    "isUvealSpecific": true,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT03947385",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  },
  {
    "recordId": "ctgov:NCT04068155",
    "nctId": "NCT04068155",
    "title": "A Safety and Effectiveness Study of Intratumoral Diffusing Alpha Radiation Emitters for the Treatment of Malignant Cutaneous Tumors",
    "fullTitle": "A Safety and Effectiveness Study of Intratumoral Diffusing Alpha Radiation Emitters for the Treatment of Malignant Cutaneous Tumors",
    "studyType": "干预性（INTERVENTIONAL）",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "RECRUITING",
    "phases": [
      "NA"
    ],
    "conditions": [
      "Skin Cancer",
      "Cutaneous Tumor",
      "Cutaneous Metastasis"
    ],
    "interventions": [
      "DaRT- Diffusing Alpha-emitters Radiation Therapy"
    ],
    "countries": [
      "France"
    ],
    "hasChinaSite": false,
    "isUvealSpecific": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT04068155",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  },
  {
    "recordId": "ctgov:NCT04119024",
    "nctId": "NCT04119024",
    "title": "Phase I Dose Escalation Study of Systemically Administered IL13Ra2 Chimeric Antigen Receptor (CAR) T Cells After a Nonmyeloablative Conditioning Regimen in Patients With Metastatic Melanoma and Other Solid Tumors",
    "fullTitle": "Phase I Dose Escalation Study of Systemically Administered IL13Ra2 Chimeric Antigen Receptor (CAR) T Cells After a Nonmyeloablative Conditioning Regimen in Patients With Metastatic Melanoma and Other Solid Tumors",
    "studyType": "干预性（INTERVENTIONAL）",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "RECRUITING",
    "phases": [
      "PHASE1"
    ],
    "conditions": [
      "Metastatic Malignant Solid Neoplasm",
      "Metastatic Melanoma",
      "Pathologic Stage IIIC Cutaneous Melanoma AJCC v8",
      "Pathologic Stage IV Cutaneous Melanoma AJCC v8",
      "Recurrent Malignant Solid Neoplasm",
      "Refractory Malignant Solid Neoplasm",
      "Uveal Melanoma",
      "Acral Melanoma",
      "Neuroendocrine Tumors",
      "Paraganglioma",
      "Pheochromocytoma",
      "Adrenocortical Carcinoma",
      "Pancreatic Neuroendocrine Tumor",
      "Thyroid Cancer",
      "Breast Cancer",
      "Lung Adenocarcinoma",
      "Head and Neck Squamous Cell Carcinoma"
    ],
    "interventions": [
      "Biopsy",
      "Biospecimen Collection",
      "Computed Tomography",
      "Cyclophosphamide",
      "Fludarabine Phosphate",
      "Fludeoxyglucose F-18",
      "IL13Ralpha2-specific Hinge-optimized 4-1BB-co-stimulatory CAR/Truncated CD19-expressing Autologous TN/MEM Cells",
      "Magnetic Resonance Imaging",
      "Positron Emission Tomography"
    ],
    "countries": [
      "United States"
    ],
    "hasChinaSite": false,
    "isUvealSpecific": true,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT04119024",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  },
  {
    "recordId": "ctgov:NCT04424719",
    "nctId": "NCT04424719",
    "title": "Follow-up of Patients With Uveal Melanoma Adapted to the Risk of Relapse (SALOME)",
    "fullTitle": "Follow-up of Patients With Uveal Melanoma Adapted to the Risk of Relapse (SALOME)",
    "studyType": "干预性（INTERVENTIONAL）",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "RECRUITING",
    "phases": [
      "NA"
    ],
    "conditions": [
      "Uveal Melanoma"
    ],
    "interventions": [
      "Blood test"
    ],
    "countries": [
      "France"
    ],
    "hasChinaSite": false,
    "isUvealSpecific": true,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT04424719",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  },
  {
    "recordId": "ctgov:NCT04729543",
    "nctId": "NCT04729543",
    "title": "Adoptive Therapy With TCR Gene-engineered T Cells to Treat Patients With MAGE-C2-positive Melanoma and Head and Neck Cancer",
    "fullTitle": "Adoptive Therapy With TCR Gene-engineered T Cells to Treat Patients With MAGE-C2-positive Melanoma and Head and Neck Cancer",
    "studyType": "干预性（INTERVENTIONAL）",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "RECRUITING",
    "phases": [
      "PHASE1",
      "PHASE2"
    ],
    "conditions": [
      "Melanoma",
      "Melanoma, Uveal",
      "Head and Neck Cancer"
    ],
    "interventions": [
      "Adoptive therapy with autologous MC2 TCR T cells"
    ],
    "countries": [
      "Netherlands"
    ],
    "hasChinaSite": false,
    "isUvealSpecific": true,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT04729543",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  },
  {
    "recordId": "ctgov:NCT04792463",
    "nctId": "NCT04792463",
    "title": "Frequency and Clinical Phenotype of BAP1 Hereditary Predisposition Syndrome",
    "fullTitle": "Frequency and Clinical Phenotype of BAP1 Hereditary Predisposition Syndrome",
    "studyType": "观察性（OBSERVATIONAL）",
    "rawStudyType": "OBSERVATIONAL",
    "overallStatus": "RECRUITING",
    "phases": [],
    "conditions": [
      "Uveal Melanoma",
      "Cutaneous Melanoma",
      "BAP1 Gene Mutation",
      "Renal Cell Carcinoma",
      "Mesothelioma",
      "Hepatocellular Carcinoma",
      "Cholangiocarcinoma",
      "Meningioma Atypical"
    ],
    "interventions": [],
    "countries": [
      "United States"
    ],
    "hasChinaSite": false,
    "isUvealSpecific": true,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT04792463",
    "statusNote": "登记状态，未核实",
    "snapshotDate": "2026-11-23"
  }
]

  var PROFILES = [
  {
    "id": "demo_a_su",
    "name": "苏明哲",
    "ageYears": 52,
    "tag": "右眼脉络膜黑色素瘤 T2a · 碘-125 敷贴放疗后 3 个月",
    "headline": "右眼 T2a（基底 11.2mm × 厚度 4.8mm）· 碘-125 敷贴取出后 3 个月 · GEP 1A / 二体 3 号 / EIF1AX · 肝脏基线 MRI 阴性",
    "anchorDate": "2026-08-20",
    "anchorLabel": "敷贴取出日",
    "actionPlan": "碘-125 敷贴近距离放疗顺利取出，目前处于保眼放疗后早期恢复期；每 3 个月随访眼科超声、最佳矫正视力与眼压，每 6 个月随访肝脏高分辨率平扫加增强 MRI 及肝功能酶学（LDH、GGT、ALP、ALT）。",
    "isDemo": true,
    "pathology": {
      "specimenDate": "2026-08-02",
      "biopsySite": "右眼脉络膜病灶细针穿刺（FNAB）",
      "histologyText": "梭形细胞型为主葡萄膜黑色素瘤（Spindle Cell Type）",
      "tumorThicknessMm": 4.8,
      "basalDiameterMm": 11.2,
      "gepClass": "GEP Class 1A（低转移风险型）",
      "chr3Status": "二体 3 号染色体（Disomy 3，正常拷贝）",
      "bap1Status": "BAP1 表达保留（阴性未突变）",
      "eif1axStatus": "EIF1AX 突变阳性（低转移风险相关突变）",
      "driverGene": "GNAQ 突变型（Q209P）",
      "hlaStatus": "HLA-A*02:01 待查",
      "documentedAjccText": "AJCC 第 8 版 T2aN0M0（中等瘤体，未侵及睫状体与眼球外）",
      "pathologyOrg": "示例眼科国家医学中心病理室",
      "reportRef": "BL-EYE-2026-0802-09"
    },
    "treatments": [
      {
        "id": "su-t1",
        "courseKind": "plaque",
        "title": "碘-125 敷贴放疗（保眼近距离治疗）",
        "regimenText": "右眼球巩膜外固定碘-125 敷贴近距离放疗（顶点剂量医嘱 85 Gy，照射时间 144 小时）",
        "startDate": "2026-08-14",
        "endDate": "2026-08-20",
        "apexDoseGy": 85,
        "durationHours": 144,
        "statusText": "已完成取出",
        "org": "示例眼科国家医学中心眼肿瘤科",
        "note": "手术植入与取出过程顺利，未见巩膜穿破，术后局部抗炎眼水滴眼。"
      }
    ],
    "antiVegfInjections": [],
    "liverImaging": [
      {
        "id": "su-img1",
        "imagedOn": "2026-08-05",
        "modalityText": "肝脏高分辨率 MRI 平扫 + 增强 + DWI",
        "reportText": "肝脏轮廓规整，肝内未见明确异常强化灶或扩散受限占位；胆囊及胆管未见异常扩张。",
        "lesionCountText": "0（未见明确占位）",
        "hospital": "示例医科大学附属第一医院影像科",
        "nextDueOn": "2027-02-15",
        "private": false
      }
    ],
    "systemicTherapies": [],
    "labs": [
      {
        "id": "su-l1",
        "metricKey": "LDH",
        "date": "2026-11-12",
        "carePhase": "敷贴放疗后随访期",
        "value": 198,
        "unit": "U/L",
        "refLow": 120,
        "refHigh": 250,
        "method": "酶速率法",
        "org": "示例眼科医学中心检验科",
        "reportId": "LAB-SU-01",
        "private": false
      },
      {
        "id": "su-l2",
        "metricKey": "GGT",
        "date": "2026-11-12",
        "carePhase": "敷贴放疗后随访期",
        "value": 36,
        "unit": "U/L",
        "refLow": 10,
        "refHigh": 60,
        "method": "酶法",
        "org": "示例眼科医学中心检验科",
        "reportId": "LAB-SU-01",
        "private": false
      },
      {
        "id": "su-l3",
        "metricKey": "ALP",
        "date": "2026-11-12",
        "carePhase": "敷贴放疗后随访期",
        "value": 88,
        "unit": "U/L",
        "refLow": 45,
        "refHigh": 125,
        "method": "酶速率法",
        "org": "示例眼科医学中心检验科",
        "reportId": "LAB-SU-01",
        "private": false
      },
      {
        "id": "su-l4",
        "metricKey": "ALT",
        "date": "2026-11-12",
        "carePhase": "敷贴放疗后随访期",
        "value": 28,
        "unit": "U/L",
        "refLow": 9,
        "refHigh": 50,
        "method": "酶速率法",
        "org": "示例眼科医学中心检验科",
        "reportId": "LAB-SU-01",
        "private": false
      },
      {
        "id": "su-l5a",
        "metricKey": "TUMOR_THICKNESS",
        "date": "2026-07-28",
        "carePhase": "放疗前基线",
        "value": 4.8,
        "unit": "mm",
        "refLow": null,
        "refHigh": null,
        "method": "标准化眼部 A/B 型超声",
        "org": "示例眼科医学中心超声室",
        "reportId": "US-SU-00",
        "private": false
      },
      {
        "id": "su-l5b",
        "metricKey": "TUMOR_THICKNESS",
        "date": "2026-11-12",
        "carePhase": "敷贴放疗后随访期",
        "value": 4.6,
        "unit": "mm",
        "refLow": null,
        "refHigh": null,
        "method": "标准化眼部 A/B 型超声",
        "org": "示例眼科医学中心超声室",
        "reportId": "US-SU-01",
        "private": false
      },
      {
        "id": "su-l6a",
        "metricKey": "BCVA_DECIMAL",
        "date": "2026-07-28",
        "carePhase": "放疗前基线",
        "value": 0.9,
        "unit": "小数",
        "refLow": null,
        "refHigh": null,
        "method": "标准对数视力表",
        "org": "示例眼科门诊",
        "reportId": "EYE-SU-00",
        "private": false
      },
      {
        "id": "su-l6b",
        "metricKey": "BCVA_DECIMAL",
        "date": "2026-11-12",
        "carePhase": "敷贴放疗后随访期",
        "value": 0.8,
        "unit": "小数",
        "refLow": null,
        "refHigh": null,
        "method": "标准对数视力表",
        "org": "示例眼科门诊",
        "reportId": "EYE-SU-01",
        "private": false
      },
      {
        "id": "su-l7",
        "metricKey": "IOP",
        "date": "2026-11-12",
        "carePhase": "敷贴放疗后随访期",
        "value": 14,
        "unit": "mmHg",
        "refLow": 10,
        "refHigh": 21,
        "method": "非接触式眼压计",
        "org": "示例眼科门诊",
        "reportId": "EYE-SU-01",
        "private": false
      },
      {
        "id": "su-l8",
        "metricKey": "VISUAL_DISTRESS",
        "date": "2026-11-12",
        "carePhase": "敷贴放疗后随访期",
        "value": 5,
        "unit": "分",
        "refLow": 0,
        "refHigh": 10,
        "method": "视觉干扰 NRS 0-10 自评",
        "org": "本人自录",
        "reportId": "SYM-SU-01",
        "private": false
      }
    ],
    "feelings": [
      {
        "id": "sf1",
        "kind": "anxiety",
        "notedOn": "2026-11-08",
        "topic": "复查前焦虑与肝脏担忧",
        "body": "复查前一周睡不好觉，总是担心肝脏会不会有问题，一想到要复查就心跳加速。",
        "author": "本人",
        "private": true
      },
      {
        "id": "sf2",
        "kind": "family",
        "notedOn": "2026-11-11",
        "topic": "向家人隐瞒病情细节",
        "body": "不敢告诉 78 岁老母亲具体是眼部恶性肿瘤，只说是眼底血管做了个小微创手术，怕老人受不了刺激。",
        "author": "本人",
        "private": true
      }
    ],
    "visitPrep": [
      {
        "id": "sv1",
        "itemKind": "question",
        "content": "请问下次眼球超声与肝脏 MRI 增强复查的最佳预约间隔是几月？",
        "sourceRef": "放疗后 3 月随访小结",
        "selectedForExport": true,
        "addedOn": "2026-11-12",
        "answered": false,
        "private": false
      },
      {
        "id": "sv2",
        "itemKind": "question",
        "content": "外送的 HLA-A*02:01 基因分型结果何时出具？对未来靶向药物储备有何意义？",
        "sourceRef": "分子病理检验单",
        "selectedForExport": true,
        "addedOn": "2026-11-12",
        "answered": false,
        "private": false
      },
      {
        "id": "sv3",
        "itemKind": "question",
        "content": "个人夜间私下感觉眼眶深处隐痛是否与精神紧张有关？",
        "sourceRef": "私密日记备忘",
        "selectedForExport": false,
        "addedOn": "2026-11-12",
        "answered": false,
        "private": true
      },
      {
        "id": "sv4",
        "itemKind": "checklist",
        "content": "携带 2026-08 敷贴放疗住院病历复印件及 11-12 肝功能化验单",
        "sourceRef": "资料库清单",
        "selectedForExport": true,
        "addedOn": "2026-11-12",
        "answered": false,
        "private": false
      }
    ],
    "reports": [
      {
        "id": "sr1",
        "title": "右眼葡萄膜黑色素瘤穿刺活检病理及分子报告",
        "kind": "分子病理",
        "reportedOn": "2026-08-02",
        "sourceState": "原件已登记",
        "keyFinding": "梭形细胞型；GEP Class 1A（低危）；二体 3 号染色体；EIF1AX(+)/GNAQ(+)；HLA-A*02:01 待查；原发分期 AJCC T2a。",
        "fullText": "【病理摘要】标本：右眼脉络膜病灶穿刺。形态：梭形细胞为主。GEP 分型：Class 1A。染色体检测：3 号染色体正常拷贝二体。驱动基因：GNAQ 突变。诊断建议：临床密切眼底与肝脏随访。",
        "private": false
      },
      {
        "id": "sr2",
        "title": "放疗后 3 个月眼部超声及生化复查报告单",
        "kind": "超声生化",
        "reportedOn": "2026-11-12",
        "sourceState": "原件已登记",
        "keyFinding": "右眼瘤体隆起厚度 4.6 mm（较术前 4.8 mm 稳定微缩），基底范围未扩大；LDH 198 U/L，GGT 36 U/L，ALP 88 U/L，ALT 28 U/L。",
        "fullText": "【检查摘要】右眼超声显示实性半球形低中内回声隆起，厚度 4.6 mm；肝功能及心肌酶学均在参考范围内。",
        "private": false
      }
    ],
    "docs": [
      {
        "id": "sd1",
        "name": "2026-08-02_穿刺病理与分子分型报告.pdf",
        "docType": "病理报告",
        "docDate": "2026-08-02",
        "state": "已核对",
        "private": false
      },
      {
        "id": "sd2",
        "name": "2026-08-20_碘125敷贴放疗治疗出院小结.pdf",
        "docType": "治疗记录",
        "docDate": "2026-08-20",
        "state": "已登记",
        "private": false
      },
      {
        "id": "sd3",
        "name": "2026-11-12_眼部超声与肝功复查单.md",
        "docType": "复查化验",
        "docDate": "2026-11-12",
        "state": "已核对",
        "private": false
      }
    ],
    "hospitals": [
      {
        "id": "sh1",
        "name": "示例眼科国家医学中心",
        "dept": "眼肿瘤与眼底病科",
        "contact": "门诊 4 楼 · 010-0000-0104（示例电话）",
        "ver": 1
      }
    ],
    "savedTrials": [
      "NCT01665183",
      "NCT06206681"
    ]
  },
  {
    "id": "demo_b_lin",
    "name": "林佩瑶",
    "ageYears": 61,
    "tag": "左眼脉络膜黑色素瘤 T3a · 敷贴放疗后 22 个月随访",
    "headline": "左眼 T3a（基底 14.2mm × 厚度 6.9mm）· 碘-125 敷贴放疗后 22 个月 · Monosomy 3 / BAP1(+) / GEP 2 · HLA-A*02:01(+) · 抗 VEGF 注射 5 次 · 肝脏连续 8 季 MRI 阴性",
    "anchorDate": "2025-01-14",
    "anchorLabel": "敷贴取出日",
    "actionPlan": "分子提示 3 号染色体单体伴 BAP1 突变（GEP 2 高危），持续执行每 3 个月肝脏 MRI 增强平扫随访与 LDH/GGT/ALP 肝酶学追踪；因放疗后并发放射性黄斑水肿已接受 5 次抗 VEGF 玻璃体腔注射，黄斑厚度受控，持续眼科复诊。",
    "isDemo": true,
    "pathology": {
      "specimenDate": "2024-12-26",
      "biopsySite": "左眼脉络膜活检标本",
      "histologyText": "上皮样细胞混合型葡萄膜黑色素瘤（Mixed/Epithelioid）",
      "tumorThicknessMm": 6.9,
      "basalDiameterMm": 14.2,
      "gepClass": "GEP Class 2（高转移风险型）",
      "chr3Status": "3 号染色体单体（Monosomy 3，高风险）",
      "bap1Status": "BAP1 表达缺失/突变型（阳性致病）",
      "eif1axStatus": "EIF1AX 野生型（未检出突变）",
      "driverGene": "GNA11 突变型（Q209L）",
      "hlaStatus": "HLA-A*02:01 阳性",
      "documentedAjccText": "AJCC 第 8 版 T3aN0M0（较大瘤体，基底 14.2mm，厚度 6.9mm）",
      "pathologyOrg": "示例肿瘤专科医院病理中心",
      "reportRef": "BL-TUMOR-2024-1226-88"
    },
    "treatments": [
      {
        "id": "lin-t1",
        "courseKind": "plaque",
        "title": "碘-125 敷贴近距离放疗（保眼治疗）",
        "regimenText": "左眼巩膜外固定碘-125 放射性敷贴（顶点剂量医嘱 85 Gy，照射 138 小时）",
        "startDate": "2025-01-08",
        "endDate": "2025-01-14",
        "apexDoseGy": 85,
        "durationHours": 138,
        "statusText": "已完成取出",
        "org": "示例肿瘤专科医院眼科",
        "note": "放射敷贴治疗按计划完成，出院时视网膜在位，局部轻度水肿。"
      }
    ],
    "antiVegfInjections": [
      {
        "id": "lin-inj1",
        "injectedOn": "2025-08-15",
        "agentText": "雷珠单抗 0.5 mg",
        "indicationText": "放射性黄斑水肿（CMT 420 μm）",
        "eyeSide": "左眼",
        "centralMacularThicknessUm": 420,
        "hospital": "示例肿瘤医院眼科",
        "note": "第 1 次注射，OCT 示黄斑中心凹囊样水肿。"
      },
      {
        "id": "lin-inj2",
        "injectedOn": "2025-09-16",
        "agentText": "雷珠单抗 0.5 mg",
        "indicationText": "放射性黄斑水肿维持",
        "eyeSide": "左眼",
        "centralMacularThicknessUm": 360,
        "hospital": "示例肿瘤医院眼科",
        "note": "第 2 次注射，水肿部分吸收。"
      },
      {
        "id": "lin-inj3",
        "injectedOn": "2025-10-17",
        "agentText": "雷珠单抗 0.5 mg",
        "indicationText": "放射性黄斑水肿维持",
        "eyeSide": "左眼",
        "centralMacularThicknessUm": 310,
        "hospital": "示例肿瘤医院眼科",
        "note": "第 3 次注射，视力提升至 0.5。"
      },
      {
        "id": "lin-inj4",
        "injectedOn": "2026-03-02",
        "agentText": "雷珠单抗 0.5 mg",
        "indicationText": "放射性黄斑水肿轻度反弹",
        "eyeSide": "左眼",
        "centralMacularThicknessUm": 380,
        "hospital": "示例肿瘤医院眼科",
        "note": "第 4 次注射，中心凹再次变薄。"
      },
      {
        "id": "lin-inj5",
        "injectedOn": "2026-06-01",
        "agentText": "雷珠单抗 0.5 mg",
        "indicationText": "放射性黄斑水肿巩固",
        "eyeSide": "左眼",
        "centralMacularThicknessUm": 290,
        "hospital": "示例肿瘤医院眼科",
        "note": "第 5 次注射，黄斑厚度恢复平稳。"
      }
    ],
    "liverImaging": [
      {
        "id": "lin-img1",
        "imagedOn": "2025-02-10",
        "modalityText": "肝脏 MRI 平扫 + 增强",
        "reportText": "肝脏未见新发明确占位（合成）。",
        "lesionCountText": "0",
        "hospital": "示例省肿瘤医院影像科",
        "nextDueOn": "2025-05-12",
        "private": false
      },
      {
        "id": "lin-img2",
        "imagedOn": "2025-05-12",
        "modalityText": "肝脏 MRI 平扫 + 增强",
        "reportText": "肝脏未见新发明确占位（合成）。",
        "lesionCountText": "0",
        "hospital": "示例省肿瘤医院影像科",
        "nextDueOn": "2025-08-11",
        "private": false
      },
      {
        "id": "lin-img3",
        "imagedOn": "2025-08-11",
        "modalityText": "肝脏 MRI 平扫 + 增强",
        "reportText": "肝脏未见新发明确占位（合成）。",
        "lesionCountText": "0",
        "hospital": "示例省肿瘤医院影像科",
        "nextDueOn": "2025-11-10",
        "private": false
      },
      {
        "id": "lin-img4",
        "imagedOn": "2025-11-10",
        "modalityText": "肝脏 MRI 平扫 + 增强",
        "reportText": "肝脏未见新发明确占位（合成）。",
        "lesionCountText": "0",
        "hospital": "示例省肿瘤医院影像科",
        "nextDueOn": "2026-02-09",
        "private": false
      },
      {
        "id": "lin-img5",
        "imagedOn": "2026-02-09",
        "modalityText": "肝脏 MRI 平扫 + 增强",
        "reportText": "肝脏未见新发明确占位（合成）。",
        "lesionCountText": "0",
        "hospital": "示例省肿瘤医院影像科",
        "nextDueOn": "2026-05-11",
        "private": false
      },
      {
        "id": "lin-img6",
        "imagedOn": "2026-05-11",
        "modalityText": "肝脏 MRI 平扫 + 增强",
        "reportText": "肝脏未见新发明确占位（合成）。",
        "lesionCountText": "0",
        "hospital": "示例省肿瘤医院影像科",
        "nextDueOn": "2026-08-10",
        "private": false
      },
      {
        "id": "lin-img7",
        "imagedOn": "2026-08-10",
        "modalityText": "肝脏 MRI 平扫 + 增强",
        "reportText": "肝脏未见新发明确占位（合成）。",
        "lesionCountText": "0",
        "hospital": "示例省肿瘤医院影像科",
        "nextDueOn": "2026-11-09",
        "private": false
      },
      {
        "id": "lin-img8",
        "imagedOn": "2026-11-09",
        "modalityText": "肝脏 MRI 平扫 + 增强",
        "reportText": "肝脏未见新发明确占位（合成）。",
        "lesionCountText": "0",
        "hospital": "示例省肿瘤医院影像科",
        "nextDueOn": "2027-02-10",
        "private": false
      }
    ],
    "systemicTherapies": [],
    "labs": [
      {
        "id": "b-l01",
        "metricKey": "LDH",
        "date": "2025-02-10",
        "carePhase": "长期随访期",
        "value": 182,
        "unit": "U/L",
        "refLow": 120,
        "refHigh": 250,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-01",
        "private": false
      },
      {
        "id": "b-l02",
        "metricKey": "LDH",
        "date": "2025-05-12",
        "carePhase": "长期随访期",
        "value": 190,
        "unit": "U/L",
        "refLow": 120,
        "refHigh": 250,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-02",
        "private": false
      },
      {
        "id": "b-l03",
        "metricKey": "LDH",
        "date": "2025-08-11",
        "carePhase": "长期随访期",
        "value": 176,
        "unit": "U/L",
        "refLow": 120,
        "refHigh": 250,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-03",
        "private": false
      },
      {
        "id": "b-l04",
        "metricKey": "LDH",
        "date": "2025-11-10",
        "carePhase": "长期随访期",
        "value": 205,
        "unit": "U/L",
        "refLow": 120,
        "refHigh": 250,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-04",
        "private": false
      },
      {
        "id": "b-l05",
        "metricKey": "LDH",
        "date": "2026-02-09",
        "carePhase": "长期随访期",
        "value": 198,
        "unit": "U/L",
        "refLow": 120,
        "refHigh": 250,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-05",
        "private": false
      },
      {
        "id": "b-l06",
        "metricKey": "LDH",
        "date": "2026-05-11",
        "carePhase": "长期随访期",
        "value": 210,
        "unit": "U/L",
        "refLow": 120,
        "refHigh": 250,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-06",
        "private": false
      },
      {
        "id": "b-l07",
        "metricKey": "LDH",
        "date": "2026-08-10",
        "carePhase": "长期随访期",
        "value": 201,
        "unit": "U/L",
        "refLow": 120,
        "refHigh": 250,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-07",
        "private": false
      },
      {
        "id": "b-l08",
        "metricKey": "LDH",
        "date": "2026-11-09",
        "carePhase": "长期随访期",
        "value": 195,
        "unit": "U/L",
        "refLow": 120,
        "refHigh": 250,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-08",
        "private": false
      },
      {
        "id": "b-l09",
        "metricKey": "GGT",
        "date": "2025-02-10",
        "carePhase": "长期随访期",
        "value": 32,
        "unit": "U/L",
        "refLow": 10,
        "refHigh": 45,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-01",
        "private": false
      },
      {
        "id": "b-l10",
        "metricKey": "GGT",
        "date": "2025-05-12",
        "carePhase": "长期随访期",
        "value": 35,
        "unit": "U/L",
        "refLow": 10,
        "refHigh": 45,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-02",
        "private": false
      },
      {
        "id": "b-l11",
        "metricKey": "GGT",
        "date": "2025-08-11",
        "carePhase": "长期随访期",
        "value": 38,
        "unit": "U/L",
        "refLow": 10,
        "refHigh": 45,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-03",
        "private": false
      },
      {
        "id": "b-l12",
        "metricKey": "GGT",
        "date": "2025-11-10",
        "carePhase": "长期随访期",
        "value": 41,
        "unit": "U/L",
        "refLow": 10,
        "refHigh": 45,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-04",
        "private": false
      },
      {
        "id": "b-l13",
        "metricKey": "GGT",
        "date": "2026-02-09",
        "carePhase": "长期随访期",
        "value": 44,
        "unit": "U/L",
        "refLow": null,
        "refHigh": null,
        "method": "酶速率法",
        "org": "社区复查化验（单据未印上限）",
        "reportId": "LAB-B-05",
        "private": false
      },
      {
        "id": "b-l14",
        "metricKey": "GGT",
        "date": "2026-05-11",
        "carePhase": "长期随访期",
        "value": 40,
        "unit": "U/L",
        "refLow": 10,
        "refHigh": 45,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-06",
        "private": false
      },
      {
        "id": "b-l15",
        "metricKey": "GGT",
        "date": "2026-08-10",
        "carePhase": "长期随访期",
        "value": 43,
        "unit": "U/L",
        "refLow": 10,
        "refHigh": 45,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-07",
        "private": false
      },
      {
        "id": "b-l16",
        "metricKey": "GGT",
        "date": "2026-11-09",
        "carePhase": "长期随访期",
        "value": 39,
        "unit": "U/L",
        "refLow": 10,
        "refHigh": 45,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-08",
        "private": false
      },
      {
        "id": "b-l17",
        "metricKey": "ALP",
        "date": "2025-02-10",
        "carePhase": "长期随访期",
        "value": 78,
        "unit": "U/L",
        "refLow": 45,
        "refHigh": 125,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-01",
        "private": false
      },
      {
        "id": "b-l18",
        "metricKey": "ALP",
        "date": "2025-05-12",
        "carePhase": "长期随访期",
        "value": 82,
        "unit": "U/L",
        "refLow": 45,
        "refHigh": 125,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-02",
        "private": false
      },
      {
        "id": "b-l19",
        "metricKey": "ALP",
        "date": "2025-08-11",
        "carePhase": "长期随访期",
        "value": 85,
        "unit": "U/L",
        "refLow": 45,
        "refHigh": 125,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-03",
        "private": false
      },
      {
        "id": "b-l20",
        "metricKey": "ALP",
        "date": "2025-11-10",
        "carePhase": "长期随访期",
        "value": 90,
        "unit": "U/L",
        "refLow": 45,
        "refHigh": 125,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-04",
        "private": false
      },
      {
        "id": "b-l21",
        "metricKey": "ALP",
        "date": "2026-02-09",
        "carePhase": "长期随访期",
        "value": 88,
        "unit": "U/L",
        "refLow": 45,
        "refHigh": 125,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-05",
        "private": false
      },
      {
        "id": "b-l22",
        "metricKey": "ALP",
        "date": "2026-05-11",
        "carePhase": "长期随访期",
        "value": 95,
        "unit": "U/L",
        "refLow": 45,
        "refHigh": 125,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-06",
        "private": false
      },
      {
        "id": "b-l23",
        "metricKey": "ALP",
        "date": "2026-08-10",
        "carePhase": "长期随访期",
        "value": 92,
        "unit": "U/L",
        "refLow": 45,
        "refHigh": 125,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-07",
        "private": false
      },
      {
        "id": "b-l24",
        "metricKey": "ALP",
        "date": "2026-11-09",
        "carePhase": "长期随访期",
        "value": 89,
        "unit": "U/L",
        "refLow": 45,
        "refHigh": 125,
        "method": "酶速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-08",
        "private": false
      },
      {
        "id": "b-l25",
        "metricKey": "ALT",
        "date": "2025-02-10",
        "carePhase": "长期随访期",
        "value": 19,
        "unit": "U/L",
        "refLow": 9,
        "refHigh": 40,
        "method": "速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-01",
        "private": false
      },
      {
        "id": "b-l26",
        "metricKey": "ALT",
        "date": "2025-05-12",
        "carePhase": "长期随访期",
        "value": 22,
        "unit": "U/L",
        "refLow": 9,
        "refHigh": 40,
        "method": "速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-02",
        "private": false
      },
      {
        "id": "b-l27",
        "metricKey": "ALT",
        "date": "2025-08-11",
        "carePhase": "长期随访期",
        "value": 21,
        "unit": "U/L",
        "refLow": 9,
        "refHigh": 40,
        "method": "速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-03",
        "private": false
      },
      {
        "id": "b-l28",
        "metricKey": "ALT",
        "date": "2025-11-10",
        "carePhase": "长期随访期",
        "value": 25,
        "unit": "U/L",
        "refLow": 9,
        "refHigh": 40,
        "method": "速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-04",
        "private": false
      },
      {
        "id": "b-l29",
        "metricKey": "ALT",
        "date": "2026-02-09",
        "carePhase": "长期随访期",
        "value": 23,
        "unit": "U/L",
        "refLow": 9,
        "refHigh": 40,
        "method": "速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-05",
        "private": false
      },
      {
        "id": "b-l30",
        "metricKey": "ALT",
        "date": "2026-05-11",
        "carePhase": "长期随访期",
        "value": 27,
        "unit": "U/L",
        "refLow": 9,
        "refHigh": 40,
        "method": "速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-06",
        "private": false
      },
      {
        "id": "b-l31",
        "metricKey": "ALT",
        "date": "2026-08-10",
        "carePhase": "长期随访期",
        "value": 24,
        "unit": "U/L",
        "refLow": 9,
        "refHigh": 40,
        "method": "速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-07",
        "private": false
      },
      {
        "id": "b-l32",
        "metricKey": "ALT",
        "date": "2026-11-09",
        "carePhase": "长期随访期",
        "value": 22,
        "unit": "U/L",
        "refLow": 9,
        "refHigh": 40,
        "method": "速率法",
        "org": "示例肿瘤医院检验科",
        "reportId": "LAB-B-08",
        "private": false
      },
      {
        "id": "b-l33",
        "metricKey": "TUMOR_THICKNESS",
        "date": "2025-02-10",
        "carePhase": "长期随访期",
        "value": 6.2,
        "unit": "mm",
        "refLow": null,
        "refHigh": null,
        "method": "眼部 A/B 超",
        "org": "示例肿瘤医院超声科",
        "reportId": "US-B-01",
        "private": false
      },
      {
        "id": "b-l34",
        "metricKey": "TUMOR_THICKNESS",
        "date": "2025-05-12",
        "carePhase": "长期随访期",
        "value": 5.6,
        "unit": "mm",
        "refLow": null,
        "refHigh": null,
        "method": "眼部 A/B 超",
        "org": "示例肿瘤医院超声科",
        "reportId": "US-B-02",
        "private": false
      },
      {
        "id": "b-l35",
        "metricKey": "TUMOR_THICKNESS",
        "date": "2025-08-11",
        "carePhase": "长期随访期",
        "value": 5.1,
        "unit": "mm",
        "refLow": null,
        "refHigh": null,
        "method": "眼部 A/B 超",
        "org": "示例肿瘤医院超声科",
        "reportId": "US-B-03",
        "private": false
      },
      {
        "id": "b-l36",
        "metricKey": "TUMOR_THICKNESS",
        "date": "2025-11-10",
        "carePhase": "长期随访期",
        "value": 4.8,
        "unit": "mm",
        "refLow": null,
        "refHigh": null,
        "method": "眼部 A/B 超",
        "org": "示例肿瘤医院超声科",
        "reportId": "US-B-04",
        "private": false
      },
      {
        "id": "b-l37",
        "metricKey": "TUMOR_THICKNESS",
        "date": "2026-02-09",
        "carePhase": "长期随访期",
        "value": 4.5,
        "unit": "mm",
        "refLow": null,
        "refHigh": null,
        "method": "眼部 A/B 超",
        "org": "示例肿瘤医院超声科",
        "reportId": "US-B-05",
        "private": false
      },
      {
        "id": "b-l38",
        "metricKey": "TUMOR_THICKNESS",
        "date": "2026-05-11",
        "carePhase": "长期随访期",
        "value": 4.3,
        "unit": "mm",
        "refLow": null,
        "refHigh": null,
        "method": "眼部 A/B 超",
        "org": "示例肿瘤医院超声科",
        "reportId": "US-B-06",
        "private": false
      },
      {
        "id": "b-l39",
        "metricKey": "TUMOR_THICKNESS",
        "date": "2026-08-10",
        "carePhase": "长期随访期",
        "value": 4.2,
        "unit": "mm",
        "refLow": null,
        "refHigh": null,
        "method": "眼部 A/B 超",
        "org": "示例肿瘤医院超声科",
        "reportId": "US-B-07",
        "private": false
      },
      {
        "id": "b-l40",
        "metricKey": "TUMOR_THICKNESS",
        "date": "2026-11-09",
        "carePhase": "长期随访期",
        "value": 4.1,
        "unit": "mm",
        "refLow": null,
        "refHigh": null,
        "method": "眼部 A/B 超",
        "org": "示例肿瘤医院超声科",
        "reportId": "US-B-08",
        "private": false
      },
      {
        "id": "b-l41",
        "metricKey": "BCVA_DECIMAL",
        "date": "2025-02-10",
        "carePhase": "长期随访期",
        "value": 0.6,
        "unit": "小数",
        "refLow": null,
        "refHigh": null,
        "method": "对数视力表",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-01",
        "private": false
      },
      {
        "id": "b-l42",
        "metricKey": "BCVA_DECIMAL",
        "date": "2025-05-12",
        "carePhase": "长期随访期",
        "value": 0.5,
        "unit": "小数",
        "refLow": null,
        "refHigh": null,
        "method": "对数视力表",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-02",
        "private": false
      },
      {
        "id": "b-l43",
        "metricKey": "BCVA_DECIMAL",
        "date": "2025-08-11",
        "carePhase": "长期随访期",
        "value": 0.4,
        "unit": "小数",
        "refLow": null,
        "refHigh": null,
        "method": "对数视力表",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-03",
        "private": false
      },
      {
        "id": "b-l44",
        "metricKey": "BCVA_DECIMAL",
        "date": "2025-11-10",
        "carePhase": "长期随访期",
        "value": 0.5,
        "unit": "小数",
        "refLow": null,
        "refHigh": null,
        "method": "对数视力表",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-04",
        "private": false
      },
      {
        "id": "b-l45",
        "metricKey": "BCVA_DECIMAL",
        "date": "2026-02-09",
        "carePhase": "长期随访期",
        "value": 0.6,
        "unit": "小数",
        "refLow": null,
        "refHigh": null,
        "method": "对数视力表",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-05",
        "private": false
      },
      {
        "id": "b-l46",
        "metricKey": "BCVA_DECIMAL",
        "date": "2026-05-11",
        "carePhase": "长期随访期",
        "value": 0.6,
        "unit": "小数",
        "refLow": null,
        "refHigh": null,
        "method": "对数视力表",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-06",
        "private": false
      },
      {
        "id": "b-l47",
        "metricKey": "BCVA_DECIMAL",
        "date": "2026-08-10",
        "carePhase": "长期随访期",
        "value": 0.5,
        "unit": "小数",
        "refLow": null,
        "refHigh": null,
        "method": "对数视力表",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-07",
        "private": false
      },
      {
        "id": "b-l48",
        "metricKey": "BCVA_DECIMAL",
        "date": "2026-11-09",
        "carePhase": "长期随访期",
        "value": 0.5,
        "unit": "小数",
        "refLow": null,
        "refHigh": null,
        "method": "对数视力表",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-08",
        "private": false
      },
      {
        "id": "b-l49",
        "metricKey": "IOP",
        "date": "2025-02-10",
        "carePhase": "长期随访期",
        "value": 15,
        "unit": "mmHg",
        "refLow": 10,
        "refHigh": 21,
        "method": "眼压计",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-01",
        "private": false
      },
      {
        "id": "b-l50",
        "metricKey": "IOP",
        "date": "2025-05-12",
        "carePhase": "长期随访期",
        "value": 16,
        "unit": "mmHg",
        "refLow": 10,
        "refHigh": 21,
        "method": "眼压计",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-02",
        "private": false
      },
      {
        "id": "b-l51",
        "metricKey": "IOP",
        "date": "2025-08-11",
        "carePhase": "长期随访期",
        "value": 14,
        "unit": "mmHg",
        "refLow": 10,
        "refHigh": 21,
        "method": "眼压计",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-03",
        "private": false
      },
      {
        "id": "b-l52",
        "metricKey": "IOP",
        "date": "2025-11-10",
        "carePhase": "长期随访期",
        "value": 17,
        "unit": "mmHg",
        "refLow": 10,
        "refHigh": 21,
        "method": "眼压计",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-04",
        "private": false
      },
      {
        "id": "b-l53",
        "metricKey": "IOP",
        "date": "2026-02-09",
        "carePhase": "长期随访期",
        "value": 16,
        "unit": "mmHg",
        "refLow": 10,
        "refHigh": 21,
        "method": "眼压计",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-05",
        "private": false
      },
      {
        "id": "b-l54",
        "metricKey": "IOP",
        "date": "2026-05-11",
        "carePhase": "长期随访期",
        "value": 18,
        "unit": "mmHg",
        "refLow": 10,
        "refHigh": 21,
        "method": "眼压计",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-06",
        "private": false
      },
      {
        "id": "b-l55",
        "metricKey": "IOP",
        "date": "2026-08-10",
        "carePhase": "长期随访期",
        "value": 17,
        "unit": "mmHg",
        "refLow": 10,
        "refHigh": 21,
        "method": "眼压计",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-07",
        "private": false
      },
      {
        "id": "b-l56",
        "metricKey": "IOP",
        "date": "2026-11-09",
        "carePhase": "长期随访期",
        "value": 16,
        "unit": "mmHg",
        "refLow": 10,
        "refHigh": 21,
        "method": "眼压计",
        "org": "示例肿瘤医院眼科",
        "reportId": "EYE-B-08",
        "private": false
      },
      {
        "id": "b-l57",
        "metricKey": "VISUAL_DISTRESS",
        "date": "2025-02-10",
        "carePhase": "长期随访期",
        "value": 4,
        "unit": "分",
        "refLow": 0,
        "refHigh": 10,
        "method": "视觉干扰 NRS 0-10 自评",
        "org": "本人自录",
        "reportId": "SYM-B-01",
        "private": false
      },
      {
        "id": "b-l58",
        "metricKey": "VISUAL_DISTRESS",
        "date": "2025-05-12",
        "carePhase": "长期随访期",
        "value": 5,
        "unit": "分",
        "refLow": 0,
        "refHigh": 10,
        "method": "视觉干扰 NRS 0-10 自评",
        "org": "本人自录",
        "reportId": "SYM-B-02",
        "private": false
      },
      {
        "id": "b-l59",
        "metricKey": "VISUAL_DISTRESS",
        "date": "2025-08-11",
        "carePhase": "长期随访期",
        "value": 6,
        "unit": "分",
        "refLow": 0,
        "refHigh": 10,
        "method": "视觉干扰 NRS 0-10 自评",
        "org": "本人自录",
        "reportId": "SYM-B-03",
        "private": false
      },
      {
        "id": "b-l60",
        "metricKey": "VISUAL_DISTRESS",
        "date": "2025-11-10",
        "carePhase": "长期随访期",
        "value": 4,
        "unit": "分",
        "refLow": 0,
        "refHigh": 10,
        "method": "视觉干扰 NRS 0-10 自评",
        "org": "本人自录",
        "reportId": "SYM-B-04",
        "private": false
      },
      {
        "id": "b-l61",
        "metricKey": "VISUAL_DISTRESS",
        "date": "2026-02-09",
        "carePhase": "长期随访期",
        "value": 3,
        "unit": "分",
        "refLow": 0,
        "refHigh": 10,
        "method": "视觉干扰 NRS 0-10 自评",
        "org": "本人自录",
        "reportId": "SYM-B-05",
        "private": false
      },
      {
        "id": "b-l62",
        "metricKey": "VISUAL_DISTRESS",
        "date": "2026-05-11",
        "carePhase": "长期随访期",
        "value": 3,
        "unit": "分",
        "refLow": 0,
        "refHigh": 10,
        "method": "视觉干扰 NRS 0-10 自评",
        "org": "本人自录",
        "reportId": "SYM-B-06",
        "private": false
      },
      {
        "id": "b-l63",
        "metricKey": "VISUAL_DISTRESS",
        "date": "2026-08-10",
        "carePhase": "长期随访期",
        "value": 4,
        "unit": "分",
        "refLow": 0,
        "refHigh": 10,
        "method": "视觉干扰 NRS 0-10 自评",
        "org": "本人自录",
        "reportId": "SYM-B-07",
        "private": false
      },
      {
        "id": "b-l64",
        "metricKey": "VISUAL_DISTRESS",
        "date": "2026-11-09",
        "carePhase": "长期随访期",
        "value": 3,
        "unit": "分",
        "refLow": 0,
        "refHigh": 10,
        "method": "视觉干扰 NRS 0-10 自评",
        "org": "本人自录",
        "reportId": "SYM-B-08",
        "private": false
      }
    ],
    "feelings": [
      {
        "id": "bf1",
        "kind": "anxiety",
        "notedOn": "2025-08-16",
        "topic": "眼内打针恐惧与视力波动",
        "body": "第一次在眼球上扎针注射雷珠单抗，心里极度恐惧，打完后几天总觉得视线模糊，反复担心黄斑会不会穿孔。",
        "author": "本人",
        "private": true
      },
      {
        "id": "bf2",
        "kind": "loneliness",
        "notedOn": "2026-02-12",
        "topic": "高危分型下的心理重压",
        "body": "得知自己是 3 号染色体单体和 GEP 2 型高危，常常在深夜惊醒，每次做肝脏 MRI 都像是在等待宣判。",
        "author": "本人",
        "private": true
      },
      {
        "id": "bf3",
        "kind": "family",
        "notedOn": "2026-09-18",
        "topic": "不愿拖累子女的顾虑",
        "body": "女儿工作压力大，每次去肿瘤医院都尽量自己坐地铁去，不想总让孩子们请假陪我奔波折腾。",
        "author": "本人",
        "private": true
      }
    ],
    "visitPrep": [
      {
        "id": "bv1",
        "itemKind": "question",
        "content": "放疗后 22 个月视力稳定在 0.5，黄斑厚度受控，雷珠单抗眼内注射是否可以延长注射间隔？",
        "sourceRef": "抗 VEGF 注射随访单",
        "selectedForExport": true,
        "addedOn": "2026-11-09",
        "answered": false,
        "private": false
      },
      {
        "id": "bv2",
        "itemKind": "question",
        "content": "高危 GEP 2 随访已满近两年，下一次肝脏 MRI 增强平扫建议继续按 3 个月还是可调整？",
        "sourceRef": "8 次连续肝脏 MRI 记录",
        "selectedForExport": true,
        "addedOn": "2026-11-09",
        "answered": false,
        "private": false
      },
      {
        "id": "bv3",
        "itemKind": "question",
        "content": "HLA-A*02:01 阳性未来是否具备参与相关靶向免疫临床研究的线索储备？",
        "sourceRef": "分子病理 HLA 报告单",
        "selectedForExport": true,
        "addedOn": "2026-11-09",
        "answered": false,
        "private": false
      }
    ],
    "reports": [
      {
        "id": "br1",
        "title": "左眼脉络膜病灶病理及预后分子全套报告",
        "kind": "分子病理",
        "reportedOn": "2024-12-26",
        "sourceState": "原件已登记",
        "keyFinding": "左眼脉络膜黑色素瘤（上皮样混合型，AJCC T3a）；Monosomy 3；BAP1 突变缺失；GEP Class 2；HLA-A*02:01 阳性。",
        "fullText": "【分子病理全套】左眼葡萄膜黑色素瘤，肿瘤厚度 6.9 mm，基底直径 14.2 mm。GEP Class 2 基因表达谱；3 号染色体单体；BAP1 突变；HLA-A*02:01 阳性。提示远处转移高风险，建议每 3 个月密集随访肝脏影像。",
        "private": false
      },
      {
        "id": "br2",
        "title": "放疗后 22 个月眼科随访及第 8 次肝脏 MRI 总结",
        "kind": "影像复查",
        "reportedOn": "2026-11-09",
        "sourceState": "原件已登记",
        "keyFinding": "左眼瘤体厚度微缩至 4.1 mm，视网膜在位；雷珠单抗×5 后黄斑水肿吸收；第 8 次肝脏 MRI 未见新发转移灶；LDH 195，GGT 39，ALP 89，ALT 22。",
        "fullText": "【随访小结】眼底超声示瘤体较治疗前显著平伏（6.9mm -> 4.1mm）；连续 8 季度肝脏 MRI 平扫+增强未见明确转移病灶，生化正常。",
        "private": false
      }
    ],
    "docs": [
      {
        "id": "bd1",
        "name": "2024-12-26_分子病理与HLA全套报告.pdf",
        "docType": "病理报告",
        "docDate": "2024-12-26",
        "state": "已核对",
        "private": false
      },
      {
        "id": "bd2",
        "name": "2025-01-14_碘125敷贴放疗出院总结.pdf",
        "docType": "治疗记录",
        "docDate": "2025-01-14",
        "state": "已登记",
        "private": false
      },
      {
        "id": "bd3",
        "name": "2026-11-09_第8次肝脏MRI与超声生化复查.pdf",
        "docType": "影像化验",
        "docDate": "2026-11-09",
        "state": "已核对",
        "private": false
      }
    ],
    "hospitals": [
      {
        "id": "bh1",
        "name": "示例肿瘤专科医院",
        "dept": "眼肿瘤科 / 腹部放疗与微创介入科",
        "contact": "门诊楼 5 层 · 010-0000-0105（示例电话）",
        "ver": 1
      }
    ],
    "savedTrials": [
      "NCT01735955",
      "NCT02702973",
      "NCT07627698"
    ]
  }
]

  var DEMO_DATA = {
    TODAY: "2026-11-23",
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SNAPSHOT_META: TRIAL_SNAPSHOT_META,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: PROFILES
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = DEMO_DATA
  }
  if (typeof global !== "undefined") {
    global.DEMO_DATA = DEMO_DATA
  }
})(typeof window !== "undefined" ? window : globalThis)
