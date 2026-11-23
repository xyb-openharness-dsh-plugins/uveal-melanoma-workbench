import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  openStore, closeStore, seedDemoData, loadDemoSeed,
  readBootstrap, bootstrapForExit, readDerivedStatus, filterPublicRecords,
} from '../lib/db.mjs'

test('档案 A（苏明哲）SQLite 读模型与 demo-data 关键病理/放疗数值完全同源', () => {
  const db = openStore(':memory:')
  seedDemoData(db)
  const seedA = loadDemoSeed().profiles[0]
  const dbA = readBootstrap(db).profiles[0]
  assert.equal(dbA.name, seedA.name)
  assert.equal(dbA.pathology.tumorThicknessMm, 4.8)
  assert.equal(dbA.pathology.basalDiameterMm, 11.2)
  assert.ok(dbA.pathology.gepClass.includes('Class 1A'))
  assert.equal(dbA.treatments[0].apexDoseGy, 85)
  assert.equal(dbA.labs.length, seedA.labs.length)
  closeStore(db)
})

test('档案 B（林佩瑶）SQLite 读模型含 8 点 LDH 与 5 次抗 VEGF 注射及 8 季肝脏影像', () => {
  const db = openStore(':memory:')
  seedDemoData(db)
  const dbB = readBootstrap(db).profiles[1]
  assert.equal(dbB.pathology.tumorThicknessMm, 6.9)
  assert.ok(dbB.pathology.gepClass.includes('Class 2'))
  assert.equal(dbB.labs.filter((l) => l.metricKey === 'LDH').length, 8)
  assert.equal(dbB.antiVegfInjections.length, 5)
  assert.equal(dbB.liverImaging.length, 8)
  closeStore(db)
})

test('8 项核心指标中 7 项为 curve，VISUAL_DISTRESS 为 discrete_node', () => {
  const db = openStore(':memory:')
  seedDemoData(db)
  const defs = readBootstrap(db).METRIC_DEFS
  const discrete = defs.filter((d) => d.chartMode === 'discrete_node').map((d) => d.key)
  assert.deepEqual(discrete, ['VISUAL_DISTRESS'])
  assert.equal(defs.filter((d) => d.chartMode === 'curve').length, 7)
  closeStore(db)
})

test('readDerivedStatus 读时计算随访天数与私密隔离计数（不落库）', () => {
  const db = openStore(':memory:')
  seedDemoData(db)
  const stA = readDerivedStatus(db, 'demo_a_su', '2026-11-23')
  assert.ok(stA.labCount > 0)
  assert.ok(stA.daysSinceAnchor > 0)
  assert.equal(stA.privateCount, 3)

  const stB = readDerivedStatus(db, 'demo_b_lin', '2026-11-23')
  assert.ok(stB.labCount > 0)
  assert.ok(stB.daysSinceAnchor > 0)
  assert.ok(stB.lastLiverImageDate !== null)
  assert.equal(stB.privateCount, 3)
  closeStore(db)
})

test('三出口隐私隔离：dashboard / export / ai 全部剥离 is_private = 1 记录', () => {
  const db = openStore(':memory:')
  seedDemoData(db)
  for (const exit of ['dashboard', 'export', 'ai']) {
    const out = bootstrapForExit(db, exit)
    for (const p of out.profiles) {
      assert.equal(p.feelings.length, 0, `${exit} 出口仍残留私密 feelings`)
      assert.equal(p.privateCount, 3)
    }
  }
  closeStore(db)
})

test('filterPublicRecords 同时识别 private:true 与 is_private:1', () => {
  const rows = [
    { id: 1, private: false },
    { id: 2, private: true },
    { id: 3, is_private: 1 },
    { id: 4, is_private: 0 },
  ]
  const pub = filterPublicRecords(rows)
  assert.deepEqual(pub.map((r) => r.id), [1, 4])
})

test('seedDemoData 重复调用不会产生重复记录（幂等）', () => {
  const db = openStore(':memory:')
  const first = seedDemoData(db)
  const second = seedDemoData(db)
  assert.equal(first.skipped, false)
  assert.equal(second.skipped, true)
  assert.equal(readBootstrap(db).profiles.length, 2)
  closeStore(db)
})
