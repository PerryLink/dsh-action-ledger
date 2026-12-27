# dsh-action-ledger

[简体中文](README.md) | English

> Cross-meeting action-item ledger with recurring-meeting diff tracking, overdue escalation, and weekly digest export (`perrylink-action-ledger`).

<!-- automd:compat -->
- **DSH Compatibility**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Data Flow**: Local-only ledger (`~/.dsh/action-ledger`); zero meeting transcripts uploaded
- **License**: Apache-2.0
<!-- /automd:compat -->

## Overview

`dsh-action-ledger` stops meeting commitments from vanishing between weekly syncs. It ingests meeting notes into a persistent local ledger, diffs this week's action items against last week's, surfaces chronically slipped deliverables, and exports crisp stakeholder digests.

## Quick Start

Install the plugin in DeepSeek Harness:

```bash
dsh plugin add dsh-action-ledger
```

Or configure it in `cordis.patch.yml`:

```yaml
plugins:
  perrylink-action-ledger:
    ledgerDir: ~/.dsh/action-ledger
```

**First prompt to try**:

> Ingest today's Q2 Product Sync minutes, diff open items against last Tuesday's meeting, list every overdue owner, and export a Friday status digest.

## Core Capabilities

- **Structured Minutes Ingestion**: Extracts owners, due dates, priorities, and source meeting metadata (`action_ingest_minutes`).
- **Cross-Meeting Diff Tracking**: Compares consecutive meetings in a series to show newly added, completed, slipped, and dropped items (`action_diff_previous`).
- **Overdue & Slippage Radar**: Lists overdue items ranked by age and slip count (`action_list_overdue`).
- **Status Lifecycle Updates**: Marks items in-progress, blocked, done, or reassigned with audit timestamps (`action_update_status`).
- **Weekly Digest Export**: Generates ready-to-send Markdown/JSON PMO summaries (`action_export_digest`).

## How It Works

1. Feed raw or structured meeting notes into `action_ingest_minutes`.
2. Run `action_diff_previous` to verify accountability across recurring syncs.
3. Update statuses (`action_update_status`), review blockers (`action_list_overdue`), and share summaries (`action_export_digest`).

## Tools

| Tool | Purpose | Side Effects |
| --- | --- | --- |
| `action_ingest_minutes` | Parse meeting notes and persist structured action items to the local ledger | Writes local ledger |
| `action_diff_previous` | Diff open/closed/slipped items against the previous meeting in the same series | Read-only |
| `action_list_overdue` | List overdue or repeatedly slipped action items by owner or project | Read-only |
| `action_update_status` | Update status, due date, owner, or blocker note for a specific action ID | Updates local ledger |
| `action_export_digest` | Export a formatted Markdown or JSON action-item status digest | Read-only / optional file write |

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `ledgerDir` | `string` | `~/.dsh/action-ledger` | Local directory for storing meeting series and action items |

## Security & Privacy Boundaries

- **Local-Only Governance**: Internal meeting minutes and owner assignments never leave your machine.
- **Append-Friendly Audit Trail**: Status transitions preserve history so slipped due dates stay visible.

## Compatibility

Tested against DeepSeek Harness `0.4.0-rc.1`, `@deepseek-ai/cordis` `4.2.x`, and Node.js `24.9+`.

## FAQ

**Can it track multiple independent recurring meetings (e.g., Engineering Weekly vs Exec Sync)?**
Yes. Each meeting is scoped by a `seriesId` so `action_diff_previous` compares within the right series while `action_list_overdue` can aggregate across all series.

## Ecosystem

Part of the **PerryLink DSH Plugin Ecosystem**. Pairs with `dsh-solo-crm` for client follow-ups and `dsh-yuque-sync` for publishing weekly notes.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the **Apache-2.0** License.

<!-- automd:footer -->
