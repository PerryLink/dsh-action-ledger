# dsh-action-ledger

[简体中文](README.md) | **English** | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

Cross-meeting persistent action-item ledger plugin for **DeepSeek Harness (DSH 0.4.x)** (Cordis ID: `perrylink-action-ledger`). Extract action items idempotently from meeting minutes, normalize owner aliases, bucket by meeting series, diff across sessions, surface overdue and chronic slippage risks, and export Markdown progress digests.

## Installation

```bash
dsh plugin --profile <name> add dsh-action-ledger
```

- **Compatibility**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` default PTC mode), Node.js `^24.22.3 || >=26.13.1`.
- **Ecosystem Pairing**: Works alongside `dsh-avbrief`, `dsh-dida`, and `dsh-cal` for an end-to-end meeting workflow.

## Tools

This is a tool-only plugin (no standalone Web UI) registering 5 local tools:

| Tool | Risk Level | Description |
| --- | --- | --- |
| `action_ingest_minutes` | R1 Local Write | Extracts action items, owners (`@Name` / `Owner:`), and due dates from meeting minutes, storing them idempotently by text fingerprint into series buckets. |
| `action_diff_previous` | R0 Read-Only | Compares the current meeting ledger against the previous session to output added, completed, and persistently open items. |
| `action_list_overdue` | R0 Read-Only | Lists overdue and upcoming items by days overdue and owner, flagging items with repeated deadline changes as chronic slippage risks. |
| `action_update_status` | R1 Local Write | Updates item status (`open` / `in_progress` / `blocked` / `done` / `cancelled`), blocker notes, or postponed due dates (auto-tracking deferral counts). |
| `action_export_digest` | R1 Local Write | Exports a Markdown meeting progress digest grouped by owner or status. |

## Typical Workflow

1. **Post-Meeting Ingestion**: Pass meeting notes to `action_ingest_minutes` to normalize owner aliases and deduplicate action items by text fingerprint.
2. **Pre-Meeting Review**: Run `action_diff_previous` and `action_list_overdue` before the next sync to highlight carry-over tasks and chronic deadline slippage.
3. **Status Updates & Digest**: Update progress or blockers via `action_update_status`, then call `action_export_digest` to produce a shareable Markdown summary.

## Configuration

No plugin-level configuration keys are required. All 5 tools work out of the box using zero-native-dependency atomic JSON storage (`.tmp -> rename`).

## Security & Privacy

- **Network Policy**: `Plugin Local-Only` / `Egress: Unknown (Host-Managed)`. The plugin makes no outbound network requests and keeps all ledger data local.
- **Safety Boundary**: Performs local ledger operations and Markdown generation only—never auto-sends messages, emails, or external notifications.

## Documentation & License

- Chinese Market Listing: [docs/MARKET-zh.md](docs/MARKET-zh.md)
- English Market Listing: [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- License: Apache-2.0 (see [LICENSE](LICENSE))
