/**
 * 小瞳宝 UveaPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实档案写 is_demo = 0 与 A/B 演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?, ?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran++
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  if (!db) return
  try { db.close() } catch { /* ignore */ }
}

export function tableNames(db) {
  return db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid").all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const candidates = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = candidates.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const src = readFileSync(file, 'utf8')
  const sandbox = { window: {}, globalThis: {}, module: { exports: {} } }
  runInNewContext(src, sandbox)
  const seed = sandbox.window.DEMO_DATA || sandbox.globalThis.DEMO_DATA || sandbox.module.exports
  if (!seed) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = seed
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS c FROM subjects WHERE is_demo = 1').get()
  return Boolean(row && row.c > 0)
}

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      const childTables = [
        'lab_results', 'uveal_pathology', 'molecular_prognosis', 'hla_typing',
        'ocular_ultrasound', 'plaque_radiation_records', 'anti_vegf_injections',
        'ocular_exam_logs', 'liver_surveillance_imaging', 'systemic_liver_therapies',
        'visual_distress_logs', 'feelings_logs', 'visit_prep_items', 'trials_matches',
        'viewpoints', 'reports', 'hospitals', 'documents', 'meds', 'profile_facts',
        'section_titles', 'metric_group_titles',
      ]
      for (const k of demoKeys) {
        for (const t of childTables) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#264a73', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)

    const insPath = db.prepare(`INSERT INTO uveal_pathology
      (profile_key, recorded_on, eye_side, primary_site, largest_basal_diameter_mm, documented_ajcc_text, cell_type_text, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)

    const insMol = db.prepare(`INSERT INTO molecular_prognosis
      (profile_key, tested_on, specimen_source, gep_class_text, chr3_text, driver_gene_text, prognostic_gene_text, lab_org, report_id, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)

    const insHla = db.prepare(`INSERT INTO hla_typing
      (profile_key, tested_on, allele_text, result_state, is_private, ver)
      VALUES (?,?,?,?,?,1)`)

    const insUS = db.prepare(`INSERT INTO ocular_ultrasound
      (profile_key, measured_on, tumor_thickness_mm, basal_diameter_mm, method, org, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)

    const insPlaque = db.prepare(`INSERT INTO plaque_radiation_records
      (profile_key, modality_text, start_date, end_date, apex_dose_gy, duration_hours, hospital, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,1)`)

    const insInj = db.prepare(`INSERT INTO anti_vegf_injections
      (profile_key, injected_on, agent_text, indication_text, eye_side, central_macular_thickness_um, hospital, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,1)`)

    const insLiver = db.prepare(`INSERT INTO liver_surveillance_imaging
      (profile_key, imaged_on, modality_text, report_text, lesion_count_text, hospital, next_due_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)

    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, unit, ref_low, ref_high, method, org, report_id, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)

    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)

    const insPrep = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)

    const insRep = db.prepare(`INSERT INTO reports
      (profile_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,1,?)`)

    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,0,?)`)

    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on)
      VALUES (?,?,?,?,?,?)`)

    const insTrial = db.prepare(`INSERT INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count, evidence_json, status_note, is_saved, saved_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,?)`)

    const insFact = db.prepare(`INSERT INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver) VALUES (?,?,?,?,0,1)`)

    for (const p of seed.profiles || []) {
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.tag ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(['LDH', 'GGT', 'TUMOR_THICKNESS']), seed.TODAY, p.isDemo ? 1 : 0,
      )

      const pt = p.pathology || {}
      insPath.run(
        p.id, pt.specimenDate ?? seed.TODAY, pt.biopsySite ?? '患眼', '脉络膜',
        pt.basalDiameterMm ?? null, pt.documentedAjccText ?? null, pt.histologyText ?? null, 0,
      )

      insMol.run(
        p.id, pt.specimenDate ?? seed.TODAY, pt.biopsySite ?? '细针穿刺', pt.gepClass ?? null,
        pt.chr3Status ?? null, pt.driverGene ?? null, (pt.bap1Status || '') + ' ' + (pt.eif1axStatus || ''),
        pt.pathologyOrg ?? null, pt.reportRef ?? null, 0,
      )

      insHla.run(p.id, pt.specimenDate ?? seed.TODAY, pt.hlaStatus ?? '待查', pt.hlaStatus && pt.hlaStatus.includes('阳性') ? '阳性' : '待查', 0)

      if (pt.tumorThicknessMm) {
        insUS.run(p.id, pt.specimenDate ?? seed.TODAY, pt.tumorThicknessMm, pt.basalDiameterMm ?? null, '眼部超声', pt.pathologyOrg ?? null, 0)
      }

      for (const t of p.treatments || []) {
        insPlaque.run(
          p.id, t.title, t.startDate ?? null, t.endDate ?? null,
          t.apexDoseGy ?? null, t.durationHours ?? null, t.org ?? null, t.note ?? null, 0,
        )
      }

      for (const inj of p.antiVegfInjections || []) {
        insInj.run(
          p.id, inj.injectedOn, inj.agentText, inj.indicationText ?? null, inj.eyeSide ?? '患眼',
          inj.centralMacularThicknessUm ?? null, inj.hospital ?? null, inj.note ?? null, 0,
        )
      }

      for (const img of p.liverImaging || []) {
        insLiver.run(
          p.id, img.imagedOn, img.modalityText, img.reportText ?? null,
          img.lesionCountText ?? '0', img.hospital ?? null, img.nextDueOn ?? null, 0,
        )
      }

      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date, l.carePhase ?? null, l.value, l.unit ?? null,
          l.refLow ?? null, l.refHigh ?? null, l.method ?? null, l.org ?? null, l.reportId ?? null,
          l.private ? 1 : 0,
        )
      }

      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.kind || 'anxiety', f.notedOn ?? seed.TODAY, f.topic ?? null, f.body, f.author ?? '本人', f.private === false ? 0 : 1)
      }

      for (const v of p.visitPrep || []) {
        insPrep.run(
          p.id, v.itemKind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport ? 1 : 0, v.addedOn ?? null, v.answered ? seed.TODAY : null,
          v.private ? 1 : 0,
        )
      }

      for (const r of p.reports || []) {
        insRep.run(
          p.id, r.title, r.kind ?? '医疗报告', r.reportedOn ?? seed.TODAY,
          r.sourceState ?? null, r.keyFinding ?? null, r.private ? 1 : 0, seed.TODAY,
        )
        if (r.fullText) insFact.run(p.id, 'report_full:' + (r.id || r.title), r.fullText, r.reportedOn ?? seed.TODAY)
      }

      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.docDate ?? null, d.state ?? null, null, seed.TODAY)
      }

      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, h.ver || 1, seed.TODAY)
      }

      for (const nct of p.savedTrials || []) {
        insTrial.run(
          p.id, nct, 'ctgov:' + nct, seed.TRIAL_SNAPSHOT_META?.snapshotDate || '2026-11-23',
          '字段都对得上', 2, 2, 0, '[]', '登记状态，未核实', seed.TODAY,
        )
      }
    }
    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (e) {
    db.exec('ROLLBACK')
    throw e
  }
}

export function readMetricDefs(db) {
  const seed = loadDemoSeed()
  const seedByKey = Object.fromEntries((seed.METRIC_DEFS || []).map((m) => [m.key, m]))
  const rows = db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all()
  return rows.map((r) => {
    const base = seedByKey[r.key] || {}
    return {
      key: r.key,
      title: r.title,
      shortTitle: base.shortTitle || r.key,
      category: r.category,
      catTitle: base.catTitle || r.category,
      unit: r.unit,
      decimals: r.decimals,
      chartMode: r.chart_mode,
      changeMode: r.change_mode,
      color: r.color,
      ctcaeTerm: r.ctcae_term,
      refNote: base.refNote || null,
      note: r.note,
    }
  })
}

export function readSubject(db, pr) {
  const profileKey = pr.profile_key
  const path = db.prepare('SELECT * FROM uveal_pathology WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey) || {}
  const us = db.prepare('SELECT * FROM ocular_ultrasound WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey) || {}
  const mol = db.prepare('SELECT * FROM molecular_prognosis WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey) || {}
  const hla = db.prepare('SELECT * FROM hla_typing WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey) || {}

  const treatments = db.prepare('SELECT * FROM plaque_radiation_records WHERE profile_key = ? ORDER BY start_date, rowid').all(profileKey).map((t) => ({
    id: 'plaque-' + t.id,
    courseKind: 'plaque',
    title: t.modality_text,
    regimenText: t.modality_text,
    startDate: t.start_date,
    endDate: t.end_date,
    apexDoseGy: t.apex_dose_gy,
    durationHours: t.duration_hours,
    org: t.hospital,
    note: t.note,
    private: Boolean(t.is_private),
  }))

  const antiVegfInjections = db.prepare('SELECT * FROM anti_vegf_injections WHERE profile_key = ? ORDER BY injected_on, rowid').all(profileKey).map((c) => ({
    id: 'inj-' + c.id,
    injectedOn: c.injected_on,
    agentText: c.agent_text,
    indicationText: c.indication_text,
    eyeSide: c.eye_side,
    centralMacularThicknessUm: c.central_macular_thickness_um,
    hospital: c.hospital,
    note: c.note,
    private: Boolean(c.is_private),
  }))

  const liverImaging = db.prepare('SELECT * FROM liver_surveillance_imaging WHERE profile_key = ? ORDER BY imaged_on, rowid').all(profileKey).map((w) => ({
    id: 'img-' + w.id,
    imagedOn: w.imaged_on,
    modalityText: w.modality_text,
    reportText: w.report_text,
    lesionCountText: w.lesion_count_text,
    hospital: w.hospital,
    nextDueOn: w.next_due_on,
    private: Boolean(w.is_private),
  }))

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((l) => ({
    id: 'lab-' + l.id,
    metricKey: l.metric_key,
    date: l.measured_on,
    carePhase: l.care_phase,
    value: l.value,
    unit: l.unit,
    refLow: l.ref_low,
    refHigh: l.ref_high,
    method: l.method,
    org: l.org,
    reportId: l.report_id,
    private: Boolean(l.is_private),
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? ORDER BY noted_on, rowid').all(profileKey).map((f) => ({
    id: 'feel-' + f.id,
    kind: f.kind,
    notedOn: f.noted_on,
    topic: f.topic,
    body: f.body,
    author: f.author,
    private: Boolean(f.is_private),
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((v) => ({
    id: 'prep-' + v.id,
    itemKind: v.item_kind,
    content: v.content,
    sourceRef: v.source_ref,
    selectedForExport: Boolean(v.selected_for_export),
    addedOn: v.added_on,
    answered: Boolean(v.answered_on),
    private: Boolean(v.is_private),
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY reported_on, rowid').all(profileKey).map((r) => {
    const fact = db.prepare('SELECT fact_value FROM profile_facts WHERE profile_key = ? AND fact_key = ?').get(profileKey, 'report_full:' + (r.id || r.title))
    return {
      id: 'rep-' + r.id,
      title: r.title,
      kind: r.kind,
      reportedOn: r.reported_on,
      sourceState: r.source_state,
      keyFinding: r.key_finding,
      fullText: fact ? fact.fact_value : null,
      private: Boolean(r.is_private),
    }
  })

  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY doc_date, rowid').all(profileKey).map((d) => ({
    id: 'doc-' + d.id,
    name: d.name,
    docType: d.doc_type,
    docDate: d.doc_date,
    state: d.state,
    private: Boolean(d.is_private),
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((h) => ({
    id: 'hosp-' + h.id,
    name: h.name,
    dept: h.dept,
    contact: h.contact,
    ver: h.ver,
  }))

  const savedTrials = db.prepare('SELECT nct_id FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((t) => t.nct_id)

  return {
    id: pr.profile_key,
    name: pr.name,
    ageYears: pr.age_years,
    tag: pr.meta,
    headline: pr.headline,
    anchorDate: pr.anchor_date,
    anchorLabel: pr.anchor_label,
    actionPlan: pr.action_plan,
    isDemo: Boolean(pr.is_demo),
    pathology: {
      specimenDate: path.recorded_on,
      biopsySite: path.primary_site,
      histologyText: path.cell_type_text,
      tumorThicknessMm: us.tumor_thickness_mm ?? null,
      basalDiameterMm: path.largest_basal_diameter_mm ?? us.basal_diameter_mm ?? null,
      gepClass: mol.gep_class_text,
      chr3Status: mol.chr3_text,
      driverGene: mol.driver_gene_text,
      hlaStatus: hla.allele_text,
      documentedAjccText: path.documented_ajcc_text,
      pathologyOrg: mol.lab_org,
      reportRef: mol.report_id,
    },
    treatments,
    antiVegfInjections,
    liverImaging,
    labs,
    feelings,
    visitPrep,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
}

export function readBootstrap(db) {
  const seed = loadDemoSeed()
  const subjects = db.prepare('SELECT * FROM subjects ORDER BY rowid').all()
  const profiles = subjects.map((pr) => readSubject(db, pr))
  return {
    TODAY: seed.TODAY,
    METRIC_GROUPS: seed.METRIC_GROUPS,
    METRIC_DEFS: readMetricDefs(db),
    TRIAL_SNAPSHOT_META: seed.TRIAL_SNAPSHOT_META,
    TRIAL_SAMPLES: seed.TRIAL_SAMPLES,
    profiles,
  }
}

export function bootstrapForExit(db, exit = 'full') {
  const boot = readBootstrap(db)
  if (exit === 'full') return boot
  return stripPrivateFromBootstrap(boot)
}

export function readDerivedStatus(db, profileKey, today = '2026-11-23') {
  const sub = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!sub) return null
  const privCount = countPrivateRecords(readSubject(db, sub))
  const labs = db.prepare('SELECT COUNT(*) AS c FROM lab_results WHERE profile_key = ?').get(profileKey).c
  const lastImg = db.prepare('SELECT imaged_on FROM liver_surveillance_imaging WHERE profile_key = ? ORDER BY imaged_on DESC LIMIT 1').get(profileKey)
  let daysSinceAnchor = null
  if (sub.anchor_date) {
    const a = Date.parse(sub.anchor_date + 'T00:00:00')
    const b = Date.parse(today + 'T00:00:00')
    if (isFinite(a) && isFinite(b)) daysSinceAnchor = Math.round((b - a) / 86400000)
  }
  return {
    profileKey,
    name: sub.name,
    daysSinceAnchor,
    privateCount: privCount,
    labCount: Number(labs),
    lastLiverImageDate: lastImg?.imaged_on || null,
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key AS profileKey, name, age_years AS ageYears, meta, is_demo AS isDemo FROM subjects ORDER BY rowid').all().map((r) => ({
    ...r,
    isDemo: Boolean(r.isDemo),
  }))
}

export function createSubject(db, { name, meta, ageYears } = {}) {
  const cleanName = String(name || '').trim()
  if (!cleanName) throw new Error('请填写档案名')
  const key = 'user_' + Date.now().toString(36)
  const today = new Date().toISOString().slice(0, 10)
  db.prepare(`INSERT INTO subjects
    (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`)
    .run(key, cleanName, ageYears ?? null, meta ?? '真实个人档案', '个人自建随访档案', today, '建档日', '遵医嘱随访', JSON.stringify(['LDH', 'GGT', 'TUMOR_THICKNESS']), today)
  return { profileKey: key, name: cleanName, isDemo: false }
}

export function deleteSubject(db, profileKey) {
  const sub = db.prepare('SELECT profile_key, is_demo FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!sub) return { deleted: null, reason: 'not_found' }
  if (sub.is_demo === 1) return { deleted: null, reason: 'demo_locked' }
  db.exec('BEGIN')
  try {
    const childTables = [
      'lab_results', 'uveal_pathology', 'molecular_prognosis', 'hla_typing',
      'ocular_ultrasound', 'plaque_radiation_records', 'anti_vegf_injections',
      'ocular_exam_logs', 'liver_surveillance_imaging', 'systemic_liver_therapies',
      'visual_distress_logs', 'feelings_logs', 'visit_prep_items', 'trials_matches',
      'viewpoints', 'reports', 'hospitals', 'documents', 'meds', 'profile_facts',
    ]
    for (const t of childTables) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(profileKey)
    db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(profileKey)
    db.exec('COMMIT')
    return { deleted: profileKey }
  } catch (e) {
    db.exec('ROLLBACK')
    throw e
  }
}

export function saveHospital(db, { profileKey, name, dept, contact, ver } = {}) {
  const cleanKey = String(profileKey || '').trim()
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,?,?)')
    .run(cleanKey, name, dept ?? null, contact ?? null, ver || 1, today)
  return { ok: true, id: Number(info.lastInsertRowid) }
}

export function addRecord(db, { kind, profileKey, payload = {}, private: isPrivate } = {}) {
  const cleanKey = String(profileKey || '').trim()
  if (!cleanKey) throw new Error('缺少 profileKey')
  const sub = db.prepare('SELECT profile_key FROM subjects WHERE profile_key = ?').get(cleanKey)
  if (!sub) throw new Error('档案不存在：' + cleanKey)
  const P = payload || {}
  const priv = isPrivate ? 1 : 0
  const today = new Date().toISOString().slice(0, 10)
  let info

  if (kind === 'lab') {
    if (!P.date || P.value == null) throw new Error('化验日期与数值为必填项')
    let mKey = P.metricKey
    if (!mKey && P.metric) {
      const mdef = db.prepare('SELECT key FROM metric_defs WHERE key = ? OR title = ?').get(String(P.metric), String(P.metric))
      if (!mdef) throw new Error('未知指标：' + P.metric)
      mKey = mdef.key
    }
    if (!mKey) throw new Error('缺少 metricKey 或 metric')
    info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, unit, ref_low, ref_high, method, org, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, mKey, P.date, P.carePhase ?? null, Number(P.value), P.unit ?? null, P.refLow ?? null, P.refHigh ?? null, P.method ?? null, P.org ?? null, priv, P.note ?? null)
  } else if (kind === 'ocular_ultrasound' || kind === 'wound') {
    if (!P.measuredOn && !P.loggedOn) throw new Error('超声测量日期为必填项')
    info = db.prepare(`INSERT INTO ocular_ultrasound
      (profile_key, measured_on, tumor_thickness_mm, basal_diameter_mm, method, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.measuredOn || P.loggedOn, P.tumorThicknessMm ?? (P.healingScore ?? null), P.basalDiameterMm ?? null, P.method ?? 'A/B超', P.org ?? null, P.note ?? null, priv)
  } else if (kind === 'liver_imaging' || kind === 'lymphedema') {
    if (!P.imagedOn && !P.measuredOn) throw new Error('肝脏影像日期为必填项')
    info = db.prepare(`INSERT INTO liver_surveillance_imaging
      (profile_key, imaged_on, modality_text, report_text, lesion_count_text, hospital, next_due_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.imagedOn || P.measuredOn, P.modalityText || '肝脏MRI', P.reportText ?? null, P.lesionCountText ?? '0', P.hospital ?? null, P.nextDueOn ?? null, priv)
  } else if (kind === 'anti_vegf' || kind === 'radiation_skin') {
    if (!P.injectedOn && !P.loggedOn) throw new Error('注射/护理记录日期为必填项')
    info = db.prepare(`INSERT INTO anti_vegf_injections
      (profile_key, injected_on, agent_text, indication_text, eye_side, central_macular_thickness_um, hospital, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.injectedOn || P.loggedOn, P.agentText || '雷珠单抗', P.indicationText ?? '放射性黄斑水肿', P.eyeSide ?? '患眼', P.centralMacularThicknessUm ?? null, P.hospital ?? null, P.note ?? null, priv)
  } else if (kind === 'systemic' || kind === 'lichen') {
    if (!P.startDate && !P.loggedOn) throw new Error('治疗日期为必填项')
    info = db.prepare(`INSERT INTO systemic_liver_therapies
      (profile_key, therapy_text, route_text, start_date, end_date, hospital, source_ref, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.therapyText || P.topicalAgent || '随访观察', P.routeText ?? null, P.startDate || P.loggedOn, P.endDate ?? null, P.hospital ?? null, P.sourceRef ?? null, P.note ?? null, priv)
  } else if (kind === 'meds') {
    if (!P.name) throw new Error('药名为必填项')
    info = db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
      .run(cleanKey, P.name, P.scheduleText ?? null, P.sinceOn ?? null, P.note ?? null, priv)
  } else if (kind === 'visit_prep' || kind === 'q') {
    if (!P.content && !P.question) throw new Error('问题内容为必填项')
    info = db.prepare('INSERT INTO visit_prep_items (profile_key, item_kind, content, source_ref, selected_for_export, added_on, is_private, ver) VALUES (?,?,?,?,1,?,?,1)')
      .run(cleanKey, P.itemKind || 'question', P.content || P.question, P.sourceRef ?? null, P.addedOn ?? today, priv)
  } else if (kind === 'report') {
    if (!P.title) throw new Error('报告标题为必填项')
    info = db.prepare('INSERT INTO reports (profile_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on) VALUES (?,?,?,?,?,?,?,1,?)')
      .run(cleanKey, P.title, P.kind ?? '医疗报告', P.reportedOn ?? today, P.sourceState ?? '原件已登记', P.keyFinding ?? null, priv, today)
  } else if (kind === 'feelings' || kind === 'feel' || kind === 'family') {
    if (!P.body) throw new Error('感受内容为必填项')
    const feelPriv = isPrivate === false ? 0 : 1
    info = db.prepare('INSERT INTO feelings_logs (profile_key, kind, noted_on, topic, body, author, is_private, ver) VALUES (?,?,?,?,?,?,?,1)')
      .run(cleanKey, P.kind || (kind === 'family' ? 'family' : 'feel'), P.notedOn ?? today, P.topic ?? null, P.body, P.author ?? '本人', feelPriv)
  } else if (kind === 'treatment' || kind === 'treat') {
    if (!P.startDate || !P.title) throw new Error('治疗日期与名称为必填项')
    info = db.prepare('INSERT INTO plaque_radiation_records (profile_key, modality_text, start_date, end_date, apex_dose_gy, duration_hours, hospital, note, is_private, ver) VALUES (?,?,?,?,?,?,?,?,?,1)')
      .run(cleanKey, P.title, P.startDate, P.endDate ?? null, P.apexDoseGy ?? null, P.durationHours ?? null, P.hospital ?? null, P.note ?? null, priv)
  } else {
    throw new Error('不支持的记录类型：' + kind)
  }
  return { ok: true, id: Number(info.lastInsertRowid), kind }
}

export { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords }
