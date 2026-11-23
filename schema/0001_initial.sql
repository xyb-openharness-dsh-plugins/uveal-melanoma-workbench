/* 葡萄膜黑色素瘤（Uveal Melanoma · 小瞳宝 UveaPal）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 仅为患者/照护者视角记录）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL；
 *   3. 更正只新增版本（ver + superseded_by），历史行保留；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表）。
 *
 * 葡萄膜黑色素瘤数据层红线（0 判读列）：
 *   A. 不设 diagnosis / risk_level / grade / stage / staging / prognosis / efficacy /
 *      response_status / eligible / suitability 等判读列；
 *   B. AJCC T 分期仅在 uveal_pathology.documented_ajcc_text 原文照录，严禁系统推算；
 *   C. 分子结果（GEP 分型 / 3 号染色体 / BAP1 / SF3B1 / EIF1AX / PRAME / HLA 分型）仅记报告原话，
 *      不生成预后结论或靶向药物资格结论；
 *   D. 瘤体厚度 / 基底直径仅存客观毫米值（ocular_ultrasound），变化读时计算且标 ±mm；
 *   E. 临床试验匹配仅存核对项数，pct 读时计算；
 *   F. 私密记录三出口隔离：含隐私风险的表均设 is_private（feelings_logs 缺省 1），
 *      看板摘要 / 复诊导出 / AI 上下文三出口共用同一过滤强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,
  headline      TEXT,
  anchor_date   TEXT,
  anchor_label  TEXT,
  action_plan   TEXT,
  dash_keys     TEXT,
  affected_eye  TEXT,            -- 右眼 / 左眼（仅记录侧别）
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- liver_surveillance / liver_function / ocular_metrics / ocular_symptom
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve',  -- curve / discrete_node（VISUAL_DISTRESS 只画节点）
  change_mode   TEXT NOT NULL DEFAULT 'pct',    -- pct / abs（TUMOR_THICKNESS 标 ±mm）
  uln_mode      INTEGER NOT NULL DEFAULT 0,     -- 1 = ×ULN 型，缺化验单上限返回 needsUln
  color         TEXT NOT NULL,
  ctcae_term    TEXT,
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心监测指标时序（1） ---------- */

/* 可比组 = care_phase + method + org + unit，不做跨组合并 */
CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,
  care_phase    TEXT,            -- 治疗前基线 / 敷贴放疗后随访期 / 长期随访期（仅分轨标签）
  value         REAL,
  value_text    TEXT,
  unit          TEXT,
  ref_low       REAL,
  ref_high      REAL,            -- 本张化验单自带上限；×ULN 型不得借用通用上限
  method        TEXT,
  org           TEXT,
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、葡萄膜黑色素瘤专属业务表（10） ---------- */

/* 1. 病理与解剖定位（AJCC 原文照录） */
CREATE TABLE IF NOT EXISTS uveal_pathology (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  recorded_on           TEXT,
  eye_side              TEXT,          -- 右眼 / 左眼
  primary_site          TEXT,          -- 脉络膜 / 睫状体 / 虹膜（报告原话）
  largest_basal_diameter_mm REAL,      -- 最大基底直径
  documented_ajcc_text  TEXT,          -- 报告/医生原文（如 AJCC 第 8 版 T2a），不推算
  cell_type_text        TEXT,          -- 梭形 / 上皮样 / 混合（报告原话）
  extrascleral_text     TEXT,          -- 巩膜外侵犯原话
  source_ref            TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER
);

/* 2. 分子检测（报告原话，不生成预后结论） */
CREATE TABLE IF NOT EXISTS molecular_prognosis (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  tested_on             TEXT,
  specimen_source       TEXT,          -- 细针穿刺活检 / 摘除标本
  gep_class_text        TEXT,          -- GEP Class 1A / 1B / 2 报告原话
  chr3_text             TEXT,          -- 二体 / 单体 3 号染色体 原话
  chr8q_text            TEXT,          -- 8q 扩增原话
  driver_gene_text      TEXT,          -- GNAQ / GNA11 / CYSLTR2 / PLCB4 原话
  prognostic_gene_text  TEXT,          -- BAP1 / SF3B1 / EIF1AX 原话
  prame_text            TEXT,          -- PRAME 原话
  lab_org               TEXT,
  report_id             TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER
);

/* 3. HLA 分型（免疫靶向门槛仅记录结果原话） */
CREATE TABLE IF NOT EXISTS hla_typing (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  tested_on     TEXT,
  allele_text   TEXT,            -- 如 HLA-A*02:01 阳性 / 待查
  result_state  TEXT,            -- 阳性 / 阴性 / 待查（仅登记状态）
  lab_org       TEXT,
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* 4. 眼部超声（瘤体厚度 / 基底直径） */
CREATE TABLE IF NOT EXISTS ocular_ultrasound (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  measured_on       TEXT NOT NULL,
  tumor_thickness_mm REAL,
  basal_diameter_mm  REAL,
  internal_reflectivity_text TEXT,
  subretinal_fluid_text TEXT,
  method            TEXT,          -- A/B 超 / UBM
  org               TEXT,
  note              TEXT,
  is_private        INTEGER NOT NULL DEFAULT 0,
  ver               INTEGER NOT NULL DEFAULT 1,
  superseded_by     INTEGER
);

/* 5. 敷贴放疗 / 质子 / 摘除治疗记录 */
CREATE TABLE IF NOT EXISTS plaque_radiation_records (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  modality_text     TEXT NOT NULL, -- 碘-125 敷贴 / 钌-106 敷贴 / 质子 / 眼球摘除
  start_date        TEXT,
  end_date          TEXT,
  apex_dose_gy      REAL,          -- 医嘱原值
  duration_hours    REAL,
  hospital          TEXT,
  documented_by     TEXT,
  note              TEXT,
  is_private        INTEGER NOT NULL DEFAULT 0,
  ver               INTEGER NOT NULL DEFAULT 1,
  superseded_by     INTEGER
);

/* 6. 抗 VEGF 眼内注射 */
CREATE TABLE IF NOT EXISTS anti_vegf_injections (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  injected_on       TEXT NOT NULL,
  agent_text        TEXT NOT NULL, -- 药物原话
  indication_text   TEXT,          -- 医生记录的注射原因原话（如 放射性黄斑水肿）
  eye_side          TEXT,
  central_macular_thickness_um REAL, -- OCT 中心黄斑厚度（μm，报告原值）
  hospital          TEXT,
  note              TEXT,
  is_private        INTEGER NOT NULL DEFAULT 0,
  ver               INTEGER NOT NULL DEFAULT 1,
  superseded_by     INTEGER
);

/* 7. 眼科随访检查（视力 / 眼压 / 眼底） */
CREATE TABLE IF NOT EXISTS ocular_exam_logs (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  examined_on       TEXT NOT NULL,
  bcva_decimal      REAL,
  iop_mmhg          REAL,
  fundus_text       TEXT,          -- 眼底/OCT 报告原话（含放射性视网膜病变描述）
  hospital          TEXT,
  note              TEXT,
  is_private        INTEGER NOT NULL DEFAULT 0,
  ver               INTEGER NOT NULL DEFAULT 1,
  superseded_by     INTEGER
);

/* 8. 肝脏影像监测 */
CREATE TABLE IF NOT EXISTS liver_surveillance_imaging (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  imaged_on         TEXT NOT NULL,
  modality_text     TEXT NOT NULL, -- 肝脏 MRI / 腹部超声 / 增强 CT
  report_text       TEXT,          -- 影像报告原话摘录
  lesion_count_text TEXT,
  hospital          TEXT,
  next_due_on       TEXT,          -- 医嘱复查日期
  is_private        INTEGER NOT NULL DEFAULT 0,
  ver               INTEGER NOT NULL DEFAULT 1,
  superseded_by     INTEGER
);

/* 9. 全身 / 肝定向治疗记录 */
CREATE TABLE IF NOT EXISTS systemic_liver_therapies (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  therapy_text      TEXT NOT NULL, -- 药物/手术/肝动脉灌注/栓塞/消融/免疫治疗原话
  route_text        TEXT,
  start_date        TEXT,
  end_date          TEXT,
  hospital          TEXT,
  source_ref        TEXT,
  note              TEXT,
  is_private        INTEGER NOT NULL DEFAULT 0,
  ver               INTEGER NOT NULL DEFAULT 1,
  superseded_by     INTEGER
);

/* 10. 视觉干扰与畏光自评 */
CREATE TABLE IF NOT EXISTS visual_distress_logs (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on         TEXT NOT NULL,
  distress_nrs      INTEGER,       -- 0-10 自评
  photophobia_text  TEXT,
  floaters_text     TEXT,
  fatigue_text      TEXT,
  note              TEXT,
  is_private        INTEGER NOT NULL DEFAULT 0,
  ver               INTEGER NOT NULL DEFAULT 1,
  superseded_by     INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / anxiety / family / body_image
  noted_on      TEXT NOT NULL,
  topic         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（8） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 眼部超声 / 病理与基因 / 放疗小结 / OCT / 肝脏MRI / 肝功生化
  reported_on   TEXT,
  source_state  TEXT,
  key_finding   TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_pathology_profile ON uveal_pathology(profile_key, recorded_on);
CREATE INDEX IF NOT EXISTS idx_molecular_profile ON molecular_prognosis(profile_key, tested_on);
CREATE INDEX IF NOT EXISTS idx_hla_profile ON hla_typing(profile_key, tested_on);
CREATE INDEX IF NOT EXISTS idx_us_profile ON ocular_ultrasound(profile_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_plaque_profile ON plaque_radiation_records(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_vegf_profile ON anti_vegf_injections(profile_key, injected_on);
CREATE INDEX IF NOT EXISTS idx_exam_profile ON ocular_exam_logs(profile_key, examined_on);
CREATE INDEX IF NOT EXISTS idx_liverimg_profile ON liver_surveillance_imaging(profile_key, imaged_on);
CREATE INDEX IF NOT EXISTS idx_therapy_profile ON systemic_liver_therapies(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_distress_profile ON visual_distress_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
