import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  openStore, closeStore, seedDemoData, listSubjects, createSubject,
  deleteSubject, addRecord, saveHospital, readBootstrap,
} from '../lib/db.mjs'

function makeDb() {
  const db = openStore(':memory:')
  seedDemoData(db)
  return db
}

test('播种后包含苏明哲（A）与林佩瑶（B）两套演示档案及 8 项核心指标', () => {
  const db = makeDb()
  const boot = readBootstrap(db)
  assert.equal(boot.profiles.length, 2)
  assert.equal(boot.profiles[0].id, 'demo_a_su')
  assert.equal(boot.profiles[0].name, '苏明哲')
  assert.equal(boot.profiles[1].id, 'demo_b_lin')
  assert.equal(boot.profiles[1].name, '林佩瑶')
  assert.equal(boot.METRIC_DEFS.length, 8)
  closeStore(db)
})

test('新建真实患者档案写 is_demo = 0 且与 A/B 演示档案并存', () => {
  const db = makeDb()
  const created = createSubject(db, { name: '李阿姨', meta: '葡萄膜黑色素瘤保眼放疗后随访', ageYears: 62 })
  assert.equal(created.isDemo, false)
  const list = listSubjects(db)
  assert.equal(list.length, 3)
  const mine = list.find((s) => s.profileKey === created.profileKey)
  assert.equal(mine.isDemo, false)
  assert.equal(mine.name, '李阿姨')
  closeStore(db)
})

test('演示档案不可删除，真实个人档案可安全删除', () => {
  const db = makeDb()
  const denied = deleteSubject(db, 'demo_a_su')
  assert.equal(denied.deleted, null)
  const created = createSubject(db, { name: '临时测试档案' })
  const removed = deleteSubject(db, created.profileKey)
  assert.equal(removed.deleted, created.profileKey)
  assert.equal(listSubjects(db).length, 2)
  closeStore(db)
})

test('addRecord 支持写入 lab 化验记录并立即可读', () => {
  const db = makeDb()
  const res = addRecord(db, {
    kind: 'lab',
    profileKey: 'demo_a_su',
    payload: { metricKey: 'LDH', date: '2026-11-23', value: 1.0, unit: 'ng/mL', carePhase: '随访期' },
  })
  assert.equal(res.ok, true)
  const chen = readBootstrap(db).profiles.find((p) => p.id === 'demo_a_su')
  assert.ok(chen.labs.some((l) => l.metricKey === 'LDH' && l.date === '2026-11-23' && l.value === 1.0))
  closeStore(db)
})

test('addRecord 支持写入眼球超声、肝脏影像、全身治疗与抗VEGF四类专护流水', () => {
  const db = makeDb()
  assert.equal(addRecord(db, { kind: 'ocular_ultrasound', profileKey: 'demo_a_su', payload: { measuredOn: '2026-11-23', tumorThicknessMm: 4.5 } }).ok, true)
  assert.equal(addRecord(db, { kind: 'liver_imaging', profileKey: 'demo_b_lin', payload: { imagedOn: '2026-11-23', modalityText: '肝脏MRI', lesionCountText: '0' } }).ok, true)
  assert.equal(addRecord(db, { kind: 'systemic', profileKey: 'demo_a_su', payload: { loggedOn: '2026-11-23', therapyText: '随访观察' } }).ok, true)
  assert.equal(addRecord(db, { kind: 'anti_vegf', profileKey: 'demo_b_lin', payload: { loggedOn: '2026-11-23', agentText: '雷珠单抗' } }).ok, true)
  const boot = readBootstrap(db)
  assert.equal(boot.profiles[1].liverImaging.length, 9)
  assert.equal(boot.profiles[1].antiVegfInjections.length, 6)
  closeStore(db)
})

test('addRecord 写入 feelings 默认 is_private = 1', () => {
  const db = makeDb()
  addRecord(db, { kind: 'feelings', profileKey: 'demo_a_su', payload: { notedOn: '2026-11-23', topic: '隐私心事', body: '不想告诉家人' } })
  const chen = readBootstrap(db).profiles.find((p) => p.id === 'demo_a_su')
  const added = chen.feelings.find((f) => f.topic === '隐私心事')
  assert.ok(added)
  assert.equal(added.private, true)
  closeStore(db)
})

test('saveHospital 支持新增并保留版本字段 ver', () => {
  const db = makeDb()
  const res = saveHospital(db, { profileKey: 'demo_a_su', name: '示例第二医院', dept: '眼肿瘤专科', contact: '2 楼', ver: 2 })
  assert.equal(res.ok, true)
  const chen = readBootstrap(db).profiles.find((p) => p.id === 'demo_a_su')
  assert.ok(chen.hospitals.some((h) => h.name === '示例第二医院' && h.ver === 2))
  closeStore(db)
})

test('非法记录类型与缺失档案名均抛出明确错误', () => {
  const db = makeDb()
  assert.throws(() => createSubject(db, { name: '   ' }), /填写档案名/)
  assert.throws(() => addRecord(db, { kind: 'unknown_kind', profileKey: 'demo_a_su', payload: {} }), /不支持的记录类型/)
  closeStore(db)
})
