# dsh-action-ledger

**简体中文** | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

面向 **DeepSeek Harness（DSH 0.4.x）** 的跨会议行动项持久化台账插件（Cordis ID：`perrylink-action-ledger`）。支持从会议纪要幂等抽取行动项、负责人别名归一化、系列会议分桶、会间差分对比、逾期与慢性延期预警，以及结构化 Markdown 进度摘要导出。

## 安装

```bash
dsh plugin --profile <name> add dsh-action-ledger
```

- **兼容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` 默认 PTC 模式），Node.js `^24.22.3 || >=26.13.1`。
- **生态协同**：可与 `dsh-avbrief`、`dsh-dida`、`dsh-cal` 搭配形成从纪要转写到日程与任务跟进的完整会议闭环。

## 工具清单

本插件为纯工具型插件（无独立 Web UI），注册 5 个本地工具：

| 工具名 | 风险级别 | 功能说明 |
| --- | --- | --- |
| `action_ingest_minutes` | R1 本地写入 | 从会议纪要抽取行动项、负责人（`@姓名` / `负责人：`）与截止日，按文本指纹幂等入库并归入会议系列桶。 |
| `action_diff_previous` | R0 只读 | 对比本期与上期会议台账，输出新增、已完成与持续未闭环项。 |
| `action_list_overdue` | R0 只读 | 按逾期天数与负责人列出逾期及即将到期行动项，标记多次修改截止日的慢性延期风险项。 |
| `action_update_status` | R1 本地写入 | 更新行动项状态（`open` / `in_progress` / `blocked` / `done` / `cancelled`）、阻塞原因或顺延截止日（自动记录延期次数）。 |
| `action_export_digest` | R1 本地写入 | 导出按负责人或状态分组的 Markdown 会议进度摘要。 |

## 典型用法

1. **会后入库**：将周会或项目例会纪要交给助手调用 `action_ingest_minutes`，自动归并负责人别名并按指纹去重写入台账。
2. **会前复盘**：下次开会前调用 `action_diff_previous` 与 `action_list_overdue`，快速识别上期未闭环事项与多次顺延的慢性延期风险项。
3. **状态推进与同步**：通过 `action_update_status` 记录进展、阻塞原因或新截止日，再调用 `action_export_digest` 生成按负责人/状态分组的 Markdown 进度摘要。

## 配置

本插件无需额外配置项，安装启用后即可直接使用全部 5 个工具。台账数据以零原生依赖的原子 JSON（`.tmp -> rename`）方式存储在本地数据目录中。

## 安全与隐私

- **网络外发策略**：`Plugin Local-Only` / `Egress: Unknown (Host-Managed)`。插件本身不发起任何外部网络请求，数据完全保存在本地。
- **行为边界**：仅执行本地台账读写与摘要生成，绝不自动向 IM、邮件或第三方系统发送催办消息。

## 更多文档与许可

- 中文市场说明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英文市场说明：[docs/MARKET-en.md](docs/MARKET-en.md)
- 实拍截图分镜计划：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 开源协议：Apache-2.0（详见 [LICENSE](LICENSE)）
