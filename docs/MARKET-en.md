# Action Ledger Market Listing (English)

## Positioning

`dsh-action-ledger` (Cordis ID: `perrylink-action-ledger`) is a cross-meeting persistent action-item ledger plugin for **DeepSeek Harness (DSH 0.4.x)**. It keeps recurring standups, project syncs, and cross-functional reviews accountable by tracking action items across meetings without letting commitments slip through the cracks.

## Core Capabilities

- **Idempotent Minutes Ingestion (`action_ingest_minutes`, R1 Local Write)**: Extracts action items, owners (`@Name` / `Owner:` with alias normalization), and due dates from meeting notes, deduplicating by text fingerprint into per-series buckets.
- **Meeting-over-Meeting Diff (`action_diff_previous`, R0 Read-Only)**: Compares the current meeting ledger against the previous session in the same series to surface newly added, completed, and persistently open items.
- **Overdue & Chronic Slippage Alerts (`action_list_overdue`, R0 Read-Only)**: Lists overdue and upcoming action items by days overdue and owner, flagging items whose deadlines have been pushed multiple times.
- **Status & Reschedule Tracking (`action_update_status`, R1 Local Write)**: Updates item states (`open` / `in_progress` / `blocked` / `done` / `cancelled`), blocker notes, and revised due dates while automatically counting deferrals.
- **Markdown Digest Export (`action_export_digest`, R1 Local Write)**: Exports structured Markdown progress digests grouped by owner or status for pre-meeting briefs and weekly updates.

## Why Action Ledger

- **Zero Native Dependencies & Atomic Persistence**: Uses atomic `.tmp -> rename` JSON storage with no external database setup, compatible with DSH `0.4.1-alpha.1` default PTC mode.
- **Strict Local-Only Safety**: `Plugin Local-Only` / `Egress: Unknown (Host-Managed)` — makes zero outbound network calls and never auto-sends reminders or messages.
- **Ecosystem Ready**: Pairs naturally with `dsh-avbrief` (meeting transcription), `dsh-dida` (task lists), and `dsh-cal` (calendar follow-ups).

## Install & Configuration

```bash
dsh plugin --profile <name> add dsh-action-ledger
```

No plugin-level configuration keys are required; all 5 tools are ready to use immediately after installation.

## Compatibility & License

- **DSH**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **License**: Apache-2.0 (see [LICENSE](../LICENSE))
