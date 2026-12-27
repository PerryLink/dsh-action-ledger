import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { ActionLedgerStore } from '../lib/core/engine.js'

test('ActionLedgerStore: alias normalization, slip detection & overdue tracking', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'dsh-action-ledger-test-'))
  const store = new ActionLedgerStore(dir)
  await store.registerAliases({ '老张': '张伟', '@ZhangWei': '张伟' })

  await store.ingestMinutes({
    series: 'weekly',
    meetingDate: '2026-12-15',
    items: [{ title: '完成压测报告', owner: '老张', dueDate: '2026-12-20' }],
  })
  const r2 = await store.ingestMinutes({
    series: 'weekly',
    meetingDate: '2026-12-22',
    items: [{ title: '完成压测报告', owner: '@ZhangWei', dueDate: '2026-12-25' }],
  })
  assert.equal(r2.reassigned.length, 0) // Same canonical owner 张伟
  assert.equal(r2.slipped.length, 1)

  const overdue = await store.listOverdue('2026-12-27', 'weekly')
  assert.equal(overdue.length, 1)
  assert.equal(overdue[0].owner, '张伟')
})
