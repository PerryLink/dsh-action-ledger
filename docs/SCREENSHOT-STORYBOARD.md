# dsh-action-ledger 实拍截图分镜脚本（Screenshot Storyboard）

> **当前状态**：本插件为纯工具型插件（无独立 Web UI），11 语 README 暂不嵌入占位 `<img>`；待后续在本地 DSH 桌面端完成 `1440×900` 实拍截图后再回填。
> **建议落盘目录**：`C:\dshcap\dsh-action-ledger\`

## 计划分镜（1440×900 PNG，脱敏演示数据）

| 序号 | 目标文件名 | 场景主题 | 展示要素 | 脱敏要求 |
| --- | --- | --- | --- | --- |
| 1 | `01-ingest-minutes.png` | 会议纪要抽取入库 | DSH 对话调用 `action_ingest_minutes`，展示从示例周会纪要抽取行动项、负责人归一化与截止日，以及幂等入库返回摘要 | 使用虚构项目名（如 `Project Atlas`）与化名（`Alice`/`Bob`） |
| 2 | `02-diff-and-overdue.png` | 会间差分与慢性延期预警 | 连续展示 `action_diff_previous` 与 `action_list_overdue` 输出，高亮新增/闭环项及多次顺延风险标记 | 不含真实公司名、真实人名或真实排期 |
| 3 | `03-export-digest.png` | 状态更新与进度摘要导出 | 展示 `action_update_status` 更新阻塞原因后，通过 `action_export_digest` 生成按负责人分组的 Markdown 进度摘要 | 确保终端路径与环境变量无个人敏感信息 |

## 实拍验收清单

1. 分辨率统一 `1440×900`，PNG 无裁切、无系统通知弹窗遮挡。
2. 截图确认无个人路径/真实联系人/令牌后，再拷入 `docs/screenshots/` 并同步更新 11 语 README。
