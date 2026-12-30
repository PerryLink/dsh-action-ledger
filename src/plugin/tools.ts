import { defineTool } from '@deepseek-ai/dsh-tools'
import type { ActionLedgerStore, ActionStatus } from '../core/engine.js'

function text(value: string): { type: 'text'; text: string }[] {
  return [{ type: 'text', text: value }]
}

export function createTools(store: ActionLedgerStore) {
  const actionIngestMinutes = defineTool({
    name: 'action_ingest_minutes',
    description: 'Ingest meeting action items into a series bucket, normalizing owner aliases and tracking reassignments and deadline slips.',
    parameters: {
      series: { type: 'string', required: true, description: 'Meeting series / project bucket (e.g. weekly-product)' },
      meeting_date: { type: 'string', required: true, description: 'YYYY-MM-DD' },
      items_json: { type: 'string', required: true, description: 'JSON array of { title, owner, dueDate, status? }' },
      aliases_json: { type: 'string', description: 'Optional JSON map of owner aliases to canonical names' },
    },
    output: {
      schema: { type: 'object', additionalProperties: false, properties: { added: { type: 'number', required: true }, updated: { type: 'number', required: true }, reassigned: { type: 'array', items: { type: 'string' }, required: true }, slipped: { type: 'array', items: { type: 'string' }, required: true } } },
      render: (_args, value) => text(`Ingested: +${value.added} new, ${value.updated} updated, ${value.reassigned.length} reassigned, ${value.slipped.length} slipped.`),
    },
    async execute(args) {
      if (args.aliases_json) await store.registerAliases(JSON.parse(args.aliases_json))
      return store.ingestMinutes({ series: args.series, meetingDate: args.meeting_date, items: JSON.parse(args.items_json) })
    },
  })

  const actionDiffPrevious = defineTool({
    name: 'action_diff_previous',
    description: 'Compare current status across a meeting series to surface newly closed, still-open, reassigned, and slipped items.',
    parameters: { series: { type: 'string', required: true } },
    output: {
      schema: { type: 'object', additionalProperties: false, properties: { closed_count: { type: 'number', required: true }, open_count: { type: 'number', required: true }, summary: { type: 'string', required: true } } },
      render: (_args, value) => text(value.summary),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const diff = await store.diffPrevious(args.series)
      const summary = `Closed (${diff.closed.length}): ${diff.closed.join('; ') || 'none'}\nOpen (${diff.stillOpen.length}): ${diff.stillOpen.join('; ') || 'none'}\nReassigned: ${diff.reassigned.join('; ') || 'none'}\nSlipped: ${diff.chronicSlipped.join('; ') || 'none'}`
      return { closed_count: diff.closed.length, open_count: diff.stillOpen.length, summary }
    },
  })

  const actionListOverdue = defineTool({
    name: 'action_list_overdue',
    description: 'List open/blocked action items overdue as of a given date.',
    parameters: { as_of_date: { type: 'string', required: true, description: 'YYYY-MM-DD' }, series: { type: 'string' } },
    output: {
      schema: { type: 'object', additionalProperties: false, properties: { count: { type: 'number', required: true }, overdue: { type: 'array', items: { type: 'string' }, required: true } } },
      render: (_args, value) => text(value.count === 0 ? 'No overdue items.' : value.overdue.join('\n')),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const items = await store.listOverdue(args.as_of_date, args.series)
      return { count: items.length, overdue: items.map((i) => `${i.actionId} [${i.series}] ${i.title} — ${i.owner} (due ${i.dueDate}, slipped ${i.slippedCount}x)`) }
    },
  })

  const actionUpdateStatus = defineTool({
    name: 'action_update_status',
    description: 'Update the lifecycle status (open/done/blocked/dropped) of an action item.',
    parameters: { action_id: { type: 'string', required: true }, status: { type: 'string', enum: ['open', 'done', 'blocked', 'dropped'], required: true } },
    output: {
      schema: { type: 'object', additionalProperties: false, properties: { action_id: { type: 'string', required: true }, status: { type: 'string', required: true } } },
      render: (_args, value) => text(`Updated ${value.action_id} -> ${value.status}`),
    },
    async execute(args) {
      const item = await store.updateStatus(args.action_id, args.status as ActionStatus)
      return { action_id: item.actionId, status: item.status }
    },
  })

  const actionExportDigest = defineTool({
    name: 'action_export_digest',
    description: 'Generate a compact Markdown digest of open and overdue items for a meeting series.',
    parameters: { series: { type: 'string', required: true }, as_of_date: { type: 'string', required: true } },
    output: {
      schema: { type: 'object', additionalProperties: false, properties: { markdown: { type: 'string', required: true } } },
      render: (_args, value) => text(value.markdown),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const diff = await store.diffPrevious(args.series)
      const overdue = await store.listOverdue(args.as_of_date, args.series)
      const md = `## 例会行动项摘要 (${args.series} · 截至 ${args.as_of_date})\n- 超期未闭环：${overdue.length} 项\n- 待推进：${diff.stillOpen.length} 项\n- 已闭环：${diff.closed.length} 项\n- 换责任人：${diff.reassigned.length} 项\n- 延期记录：${diff.chronicSlipped.length} 项`
      return { markdown: md }
    },
  })

  return [actionIngestMinutes, actionDiffPrevious, actionListOverdue, actionUpdateStatus, actionExportDigest]
}
