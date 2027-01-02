# dsh-action-ledger

[简体中文](README.md) | [English](README-en.md) | **繁體中文** | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

面向 **DeepSeek Harness（DSH 0.4.x）** 的跨會議行動項持久化台帳外掛（Cordis ID：`perrylink-action-ledger`）。支援從會議紀要冪等抽取行動項、負責人別名歸一化、系列會議分桶、會間差分比對、逾期與慢性延期預警，以及結構化 Markdown 進度摘要匯出。

## 安裝

```bash
dsh plugin --profile <name> add dsh-action-ledger
```

- **相容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` 預設 PTC 模式），Node.js `^24.22.3 || >=26.13.1`。
- **生態協同**：可與 `dsh-avbrief`、`dsh-dida`、`dsh-cal` 搭配組成完整的會議紀要與任務追蹤閉環。

## 工具清單

本外掛為純工具型外掛（無獨立 Web UI），提供 5 個本地工具：

| 工具名稱 | 風險等級 | 功能說明 |
| --- | --- | --- |
| `action_ingest_minutes` | R1 本地寫入 | 從會議紀要抽取行動項、負責人（`@姓名` / `負責人：`）與截止日，依文字指紋冪等入庫並歸入會議系列桶。 |
| `action_diff_previous` | R0 唯讀 | 比對本期與上期會議台帳，輸出新增、已完成與持續未閉環項目。 |
| `action_list_overdue` | R0 唯讀 | 依逾期天數與負責人列出逾期及即將到期行動項，標記多次修改截止日的慢性延期風險項。 |
| `action_update_status` | R1 本地寫入 | 更新行動項狀態（`open` / `in_progress` / `blocked` / `done` / `cancelled`）、阻塞原因或順延截止日（自動累計延期次數）。 |
| `action_export_digest` | R1 本地寫入 | 匯出依負責人或狀態分組的 Markdown 會議進度摘要。 |

## 典型用法

1. **會後入庫**：將例會紀要交由助手呼叫 `action_ingest_minutes`，自動歸一化負責人別名並依指紋去重入庫。
2. **會前覆盤**：下次會議前呼叫 `action_diff_previous` 與 `action_list_overdue`，快速盤點跨期未閉環項與慢性延期風險。
3. **狀態推進與摘要**：透過 `action_update_status` 更新狀態與阻塞說明，再以 `action_export_digest` 產出 Markdown 進度摘要。

## 設定

本外掛無需額外設定鍵，安裝啟用後即可直接使用全部 5 個工具。資料採用零原生相依的原子 JSON（`.tmp -> rename`）落盤於本地目錄。

## 安全與隱私

- **網路外發策略**：`Plugin Local-Only` / `Egress: Unknown (Host-Managed)`。外掛自身不發起外部網路請求，所有資料均保存在本地。
- **行為邊界**：僅處理本地台帳與摘要匯出，絕不自動向 IM 或郵件外發催辦訊息。

## 更多文件與授權

- 中文市場說明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英文市場說明：[docs/MARKET-en.md](docs/MARKET-en.md)
- 實拍截圖分鏡計畫：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 開源授權：Apache-2.0（詳見 [LICENSE](LICENSE)）
