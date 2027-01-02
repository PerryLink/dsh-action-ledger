# Action Ledger 市场说明（中文）

## 一句话定位

`dsh-action-ledger`（Cordis ID：`perrylink-action-ledger`）是面向 **DeepSeek Harness（DSH 0.4.x）** 的跨会议行动项持久化台账插件，帮助团队在周会、项目例会与跨部门对齐会中持续追踪行动项闭环，避免任务在会后沉没或反复延期。

## 核心能力

- **幂等抽取入库（`action_ingest_minutes`，R1 本地写入）**：从会议纪要中自动抽取行动项、负责人（支持 `@姓名` / `负责人：` 与别名归一化）与截止日，按文本指纹去重入库并归入对应会议系列桶。
- **会间差分对比（`action_diff_previous`，R0 只读）**：对比本期与上期同一系列会议台账，清晰输出新增、已完成与持续未闭环项。
- **逾期与慢性延期预警（`action_list_overdue`，R0 只读）**：按逾期天数与负责人列出逾期及即将到期的行动项，自动标记多次修改截止日的慢性延期风险项。
- **状态与顺延更新（`action_update_status`，R1 本地写入）**：维护行动项状态（`open` / `in_progress` / `blocked` / `done` / `cancelled`）、阻塞原因与顺延后的截止日，并自动累计延期次数。
- **进度摘要导出（`action_export_digest`，R1 本地写入）**：按负责人或状态分组导出结构化 Markdown 会议进度摘要，便于会前同步或周报粘贴。

## 为什么选择它

- **零原生依赖，原子落盘**：采用 `.tmp -> rename` 原子 JSON 存储，免除数据库部署负担，适配 DSH `0.4.1-alpha.1` 默认 PTC 模式。
- **安全边界清晰**：`Plugin Local-Only` / `Egress: Unknown (Host-Managed)`；插件自身不发任何外部网络请求，也绝不自动向 IM/邮件外发催办消息。
- **生态协同**：可与 `dsh-avbrief`（音视频纪要转写）、`dsh-dida`（任务清单联动）及 `dsh-cal`（日程追踪）搭配组成完整会议闭环。

## 安装与配置

```bash
dsh plugin --profile <name> add dsh-action-ledger
```

无需插件级配置键，安装后即可在对话中直接调用全部 5 个工具。

## 兼容性与许可

- **DSH 版本**：`>=0.4.0-rc.1 <0.5.0-0`
- **Node.js 版本**：`^24.22.3 || >=26.13.1`
- **开源协议**：Apache-2.0（详见 [LICENSE](../LICENSE)）
