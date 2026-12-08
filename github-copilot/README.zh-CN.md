# Midjourney

![Midjourney](assets/icon.png)

生成或混合 Midjourney 图像，对已有结果执行变体或放大。 [English](README.md)

## 本地开发用例

按从左到右、从上到下的编号，从本地 2×2 方案图中提取选定格，保存为仓库可用的 PNG。样例第 3 格为左下绿色区域，已有输出文件会被保护。 [离线脚本和样例](skills/midjourney/SKILL.md#offline-repository-workflow)只需 Python 和 Pillow，无需账号。

```sh
copilot plugin marketplace add AceDataCloud/MCPs
copilot plugin install midjourney@acedatacloud
```

安装 Python 3.10+ 和 [uv](https://docs.astral.sh/uv/)，在启动 Copilot 的环境中设置应用密钥 `ACEDATACLOUD_MIDJOURNEY_API_TOKEN`。用 `midjourney_list_actions` 查看可用操作。请求处理媒体时，所选输入会发到 Ace Data Cloud，可能消耗 Credits。[应用密钥](https://platform.acedata.cloud/console/applications) · [工具和工作流](skills/midjourney/SKILL.md) · [正式发行](https://github.com/AceDataCloud/MidjourneyMCP/releases)
