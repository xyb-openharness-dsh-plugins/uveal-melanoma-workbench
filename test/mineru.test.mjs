import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import {
  resolveMineruToken, saveMineruToken, importFiles, enqueue, parseJob,
  extractObservationCandidates, MINERU_TOKEN_URL,
} from '../dsh/mineru.js'
import { Workbench } from '../dsh/workbench.js'

test('MinerU Token 解析优先级：密钥文件先于环境变量 MINERU_TOKEN', () => {
  const res = resolveMineruToken({
    readFileFn: () => 'file-token-9988',
    env: { MINERU_TOKEN: 'env-token-1122' },
    tokenFile: '/fake/token',
  })
  assert.equal(res.source, 'file')
  assert.equal(res.token, 'file-token-9988')

  const fallback = resolveMineruToken({
    readFileFn: () => null,
    env: { MINERU_TOKEN: 'env-token-1122' },
    tokenFile: '/fake/token',
  })
  assert.equal(fallback.source, 'env')
  assert.equal(fallback.token, 'env-token-1122')
})

test('saveMineruToken 以 0600 权限落盘且不接受空值', () => {
  const dir = mkdtempSync(join(tmpdir(), 'uveal-tok-'))
  try {
    const file = join(dir, 'mineru-token')
    assert.equal(saveMineruToken('   ', { tokenFile: file }).saved, false)
    const saved = saveMineruToken('demo-token-4321', { tokenFile: file })
    assert.equal(saved.saved, true)
    const mode = statSync(file).mode & 0o777
    assert.equal(mode, 0o600)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('importFiles / enqueue / parseJob 完整流转且无 Token 时云任务返回 needsSetup', () => {
  const batch = importFiles([
    { name: 'lab.md', size: 1024 },
    { name: 'pathology.pdf', size: 4096 },
    { name: 'malware.exe', size: 100 },
  ])
  assert.equal(batch.accepted.length, 2)
  assert.equal(batch.rejected.length, 1)
  const q = enqueue(batch)
  const cloud = parseJob(q.jobs[1], { token: null })
  assert.equal(cloud.status, 'needsSetup')
  assert.equal(cloud.tokenUrl, MINERU_TOKEN_URL)
})

test('extractObservationCandidates 准确抽取葡萄膜黑色素瘤 8 项核心指标', () => {
  const text = [
    '2026-11-23 复查报告',
    '乳酸脱氢酶: 198 U/L',
    'γ-谷氨酰转肽酶: 36 U/L',
    '碱性磷酸酶: 78 U/L',
    '谷丙转氨酶: 24 U/L',
    '瘤体厚度: 4.8 mm',
    '最佳矫正视力: 0.8',
  ].join('\n')
  const cands = extractObservationCandidates(text)
  const codes = cands.map((c) => c.payload.metricCode)
  assert.deepEqual(codes, ['LDH', 'GGT', 'ALP', 'ALT', 'TUMOR_THICKNESS', 'BCVA_DECIMAL'])
  assert.equal(cands[0].payload.occurredAt, '2026-11-23')
})

test('Workbench MinerU 六部件端到端：导入 → 本机抽取(in_use=0) → 核对入库 → 重复冲突进 import_conflicts', () => {
  const dir = mkdtempSync(join(tmpdir(), 'uveal-m6-'))
  try {
    const wb = new Workbench({ root: dir })
    wb.open()
    const imp = wb.mineruImport({ profileKey: 'demo_a_su', files: [{ name: 'fu.md', size: 200 }] })
    assert.equal(imp.ok, true)
    const ext = wb.mineruExtractLocal({
      batchRowId: imp.batchRowId,
      name: 'fu.md',
      text: '2026-11-23\n乳酸脱氢酶: 198 U/L\nγ-谷氨酰转肽酶: 36 U/L',
    })
    assert.equal(ext.candidates.length, 2)
    const ids = ext.candidates.map((c) => c.candidateId)

    const ver1 = wb.mineruVerify({ profileKey: 'demo_a_su', acceptIds: ids })
    assert.equal(ver1.accepted.length, 2)
    assert.equal(ver1.conflicts.length, 0)

    /* 第二次导入同日同值应进冲突表而不重复写 lab_results */
    const imp2 = wb.mineruImport({ profileKey: 'demo_a_su', files: [{ name: 'fu2.md', size: 200 }] })
    const ext2 = wb.mineruExtractLocal({
      batchRowId: imp2.batchRowId,
      name: 'fu2.md',
      text: '2026-11-23\n乳酸脱氢酶: 198 U/L',
    })
    const ver2 = wb.mineruVerify({ profileKey: 'demo_a_su', acceptIds: [ext2.candidates[0].candidateId] })
    assert.equal(ver2.accepted.length, 0)
    assert.equal(ver2.conflicts.length, 1)
    assert.equal(ver2.conflicts[0].kind, 'duplicate')
    wb.close()
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('mineruStatus 只回显掩码后 4 位，绝不回显明文', () => {
  const dir = mkdtempSync(join(tmpdir(), 'uveal-mask-'))
  try {
    const tf = join(dir, 'tok')
    const wb = new Workbench({ root: dir, tokenFile: tf })
    wb.saveMineruToken({ token: 'secret-value-9876' })
    const st = wb.mineruStatus()
    assert.equal(st.configured, true)
    assert.equal(st.masked, '****9876')
    assert.ok(!JSON.stringify(st).includes('secret-value'))
    wb.close()
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
