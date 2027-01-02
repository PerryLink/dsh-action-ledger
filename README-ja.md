# dsh-action-ledger

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | **日本語** | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**DeepSeek Harness（DSH 0.4.x）** 向けの会議横断アクションアイテム永続台帳プラグイン（Cordis ID: `perrylink-action-ledger`）。議事録からの冪等な抽出、担当者別名の正規化、定例シリーズ別管理、前回会議との差分比較、期限超過・慢性遅延の検知、Markdown 進捗ダイジェスト出力に対応します。

## インストール

```bash
dsh plugin --profile <name> add dsh-action-ledger
```

- **互換性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` のデフォルト PTC モード対応）、Node.js `^24.22.3 || >=26.13.1`。
- **連携プラグイン**：`dsh-avbrief`、`dsh-dida`、`dsh-cal` と組み合わせることで会議後のフォローアップを効率化できます。

## ツール一覧

独立した Web UI を持たないツール専用プラグインで、5 つのローカルツールを登録します。

| ツール名 | リスクレベル | 機能概要 |
| --- | --- | --- |
| `action_ingest_minutes` | R1 ローカル書込 | 議事録からアクションアイテム・担当者（`@氏名` / `担当者:`）・期限を抽出し、テキスト指紋で冪等に台帳へ登録します。 |
| `action_diff_previous` | R0 読取専用 | 今回と前回の会議台帳を比較し、新規・完了・継続未完了の項目を出力します。 |
| `action_list_overdue` | R0 読取専用 | 超過日数と担当者別に期限超過・期限間近の項目を一覧表示し、複数回延期された慢性遅延リスクを強調します。 |
| `action_update_status` | R1 ローカル書込 | ステータス（`open` / `in_progress` / `blocked` / `done` / `cancelled`）、ブロッカー理由、延期後の期限を更新し延期回数を自動記録します。 |
| `action_export_digest` | R1 ローカル書込 | 担当者別またはステータス別に整理した Markdown 進捗ダイジェストを出力します。 |

## 主な使い方

1. **会議後の登録**：議事録を `action_ingest_minutes` に渡し、担当者別名を正規化して重複なく台帳へ取り込みます。
2. **次回会議前の確認**：`action_diff_previous` と `action_list_overdue` で未完了項目と慢性的な期限延期を把握します。
3. **進捗更新と共有**：`action_update_status` で最新状況を反映し、`action_export_digest` で共有用 Markdown サマリーを作成します。

## 設定

プラグイン固有の設定キーは不要です。インストール後すぐに 5 つのツールを利用でき、ネイティブ依存なしの原子 JSON（`.tmp -> rename`）でローカル保存されます。

## セキュリティとプライバシー

- **通信ポリシー**：`Plugin Local-Only` / `Egress: Unknown (Host-Managed)`。プラグイン自身は外部通信を行わず、全データをローカルに保持します。
- **動作境界**：ローカル台帳の読み書きとダイジェスト生成のみを行い、チャットやメールを自動送信することはありません。

## ドキュメントとライセンス

- 中国語マーケット説明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英語マーケット説明：[docs/MARKET-en.md](docs/MARKET-en.md)
- スクリーンショット計画：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス：Apache-2.0（詳細は [LICENSE](LICENSE) を参照）
