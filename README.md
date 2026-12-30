# dsh-action-ledger

[![npm version](https://img.shields.io/npm/v/dsh-action-ledger?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-action-ledger)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-action-ledger?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-action-ledger?ref=badge)

简体中文 | [English](README-en.md)

**面向 DeepSeek Harness 的跨会议行动项持久台账与历次对照插件：从会议纪要自动抽取负责人与截止日、跨期 Diff 上周未闭环项、按逾期天数排序催办并一键导出周会进度摘要。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps
<!-- /automd:compat -->

> **双轴隐私边界**：轴1 执行隔离：`Plugin Local-Only`（全部会议行动项台账原子存储在本地，零外联）；轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（逾期清单与进度摘要会进入宿主 LLM 上下文，取决于宿主机模型端点）。

## 简介

`dsh-action-ledger`（Cordis 行 ID `perrylink-action-ledger`）面向项目经理、团队主管与 PMO。大多数团队“开完会就忘、每次周会重复聊同一个卡点”，原因在于纪要散落在不同文档里缺少跨会议持久化台账。本插件把每次会议纪要中的 TODO 抽取并归并进统一本地台账，支持与上期会议一键 Diff（一眼看清哪些新增、哪些已完成、哪些反复延期），自动生成按负责人分组的逾期催办清单与周报进度摘要。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-action-ledger
```

2. 确认 profile 中已挂载 `perrylink-action-ledger`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-action-ledger'
```

### 装完后第一句试试

> 把今天的产品周会纪要录进项目台账，和上周的会议记录做一次 Diff 对比，列出所有已逾期或连续延期超过 2 次的行动项，并导出一份可直接发群的周会进度摘要。

卸载请执行 `dsh plugin --profile <name> remove dsh-action-ledger`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **纪要行动项结构化入库**：自动解析责任人（`@姓名` / `负责人：`）、截止日期与优先级，并按内容指纹去重防重复建单。
- **跨期会议 Diff 对照**：精准对比两期会议间的新增项、已闭环项与持续挂起项，避免“老问题被新议题淹没”。
- **逾期与反复延期雷达**：按逾期天数降序排列待催办事项，标记多次修改截止日的“慢性延期”风险项。
- **完整状态流转与周报导出**：支持 `open / in_progress / blocked / done / cancelled` 状态更新，一键导出按负责人分组的 Markdown 进度摘要。

## 工作原理

`action_ingest_minutes` 解析会议文本并原子写入本地 JSON 台账；`action_diff_previous` 对比指定会议 ID 与前序会议快照；`action_list_overdue` 基于参考日期筛选逾期/临期项；`action_update_status` 维护状态变更与延期计数；`action_export_digest` 输出精简可发群的 Markdown 汇总。

## 命令、工具与界面

插件注册 5 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `action_ingest_minutes` | R1（本地写入） | 从会议纪要抽取行动项、负责人与截止日并幂等入库 |
| `action_diff_previous` | R0（只读） | 对比本期与上期会议台账，输出新增、完成与持续未闭环项 |
| `action_list_overdue` | R0（只读） | 按逾期天数与负责人列出逾期及即将到期行动项 |
| `action_update_status` | R1（本地写入） | 更新行动项状态、阻塞原因或顺延截止日（自动记录延期次数） |
| `action_export_digest` | R1（本地写入） | 导出按负责人/状态分组的 Markdown 会议进度摘要 |

## 配置

```yaml
- insert:
    - id: perrylink-action-ledger
      name: 'dsh-action-ledger'
```

## 安全边界、权限与已知限制

- **纯本地零外联**：不绑定任何外部 IM 或项目管理 SaaS，机密项目会议记录完全留存本机。
- **不自动群发催办**：导出摘要仅供用户审阅后手动发送，绝不静默向同事发消息。
- **原子落盘**：台账更新走 `.tmp → rename`，异常中断不损坏历史记录。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer Dependencies**：`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`、`@deepseek-ai/cordis >=4.0.5 <5.0.0`

## FAQ

- **同一条行动项在连续两周纪要里都被提到，会变成两条重复任务吗？**
  不会。入库时按标准化文本指纹去重，并在 Diff 中识别为“持续未闭环项”。
- **如果项目录音还没转成文字怎么办？**
  可先用 `dsh-avbrief` 本地转写会议录音，再把纪要交给 `action_ingest_minutes`。
- **支持按个人筛选只看某位同事的待办吗？**
  支持按 `owner` 过滤逾期清单与导出摘要。

## 生态与互操作

可与 `dsh-avbrief`（本地会议录音转写）、`dsh-dida`（同步个人待办）及 `dsh-cal`（关键里程碑入日历）无缝衔接。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 Apache-2.0 许可证发布。

<!-- automd:footer -->
© PerryLink · Apache-2.0 · `dsh-action-ledger`
<!-- /automd:footer -->
