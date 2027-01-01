# Midjourney for FastGPT

在工作流中使用 Imagine 生成图片，并取回结果图。

[English](https://github.com/AceDataCloud/MCPs/blob/main/midjourney/fastgpt/README.md) · [服务与价格](https://platform.acedata.cloud/services/d87e5e99-b797-4ade-9e73-b896896b0461?utm_source=fastgpt&utm_medium=referral&utm_campaign=evergreen)

## 安装插件

1. 在 FastGPT 的 **工作台 → 系统工具 → + 安装工具 → 从插件市场安装** 中，搜索 **Ace Data Cloud Midjourney 图像**（`acedataMidjourney`），核对作者为 **Ace Data Cloud** 后选择安装。[打开插件市场](https://cloud.fastgpt.io/config/tool/marketplace)
2. 团队安装需要商业版授权、系统管理员开启“允许团队上传插件”，并由团队管理员或所有者操作。也可请系统管理员统一安装。手动安装时，从[作者发行页](https://github.com/AceDataCloud/MCPs/releases/tag/fastgpt-midjourney-v0.2.7)下载 `.pkg` 和 `SHA256SUMS`，在安装菜单选择“从本地安装”，上传后确认导入。[FastGPT 安装说明](https://github.com/labring/FastGPT/blob/777de52c2c8d6cacf7373547ceeb65e599282172/document/content/plugin/team-installation.mdx)

## 获取密钥并连接

1. 登录 [Ace Data Cloud 应用管理](https://platform.acedata.cloud/console/applications?utm_source=fastgpt&utm_medium=referral&utm_campaign=evergreen)，打开 **General Application（通用应用）**。确认已开通 [Midjourney 服务](https://platform.acedata.cloud/services/d87e5e99-b797-4ade-9e73-b896896b0461?utm_source=fastgpt&utm_medium=referral&utm_campaign=evergreen)。
2. 点击图中 **①** 复制应用密钥，或在 **② Manage Keys → Create** 创建专用密钥。若启用 **Allowed APIs**，本例需要 `/midjourney/imagine`, `/midjourney/tasks`。

![在 Ace 应用页复制已有密钥或打开密钥管理](assets/get-api-key-en.png)

3. 打开已安装的插件，在 **Ace Data Cloud API key** 中粘贴密钥原值并保存。无需 `Bearer` 前缀。团队安装和系统安装分别保存密钥。

## 运行第一个工作流

在 **Studio → Create Agent → Workflow** 新建工作流。从 **System Tools** 添加 **Ace Data Cloud Midjourney / Generate image** 和 **Retrieve task**，激活两个工具并选择已配置的 **System secret**。连接 **Process starts → Generate image → Retrieve task → Basic / Assigned Reply**。生成工具按下表填写，其余留空：

| 字段 | 首次运行值 |
|---|---|
| Version | 8.2 |
| Mode | fast |

**Prompt**：A teal ceramic cube on a cream background, studio product photograph --ar 1:1

查询工具的 **Task ID** 选择 **Variable Reference → Generate image → Task ID**。在 **Assigned Reply** 中用变量选择器插入查询工具的 status、success、taskId、mediaUrls 和 costCredits。选择 **Save Only**，再用 **Run Preview** 执行一次。若结果为 pending，保存 taskId；之后新建 **Process starts → Retrieve task → Basic / Assigned Reply** 工作流，只填同一个 Task ID 查询。重跑生成工作流会再次提交并计费。
status=succeeded 且 success=true 后打开 mediaUrls。用 taskId 在 Ace Data Cloud 请求记录核对调用与 Credits；实际套餐换算与价格以当期为准。

以下 FastGPT 截图展示插件安装，以及**通过 FastGPT 只读查询此前已生成的任务**；并非新发起的 FastGPT 生成。

![FastGPT 插件状态 Normal，系统密钥已配置](assets/fastgpt-installed-configured.png)

![FastGPT 查询此前生成任务的工作流](assets/fastgpt-lookup-workflow.png)

![FastGPT Run Preview 返回此前生成的媒体](assets/fastgpt-lookup-result.png)

多个已有任务可用 **Retrieve tasks** 输入 1–20 个 Task ID，一次只读查询。逐项检查状态；只有全部成功时批次才算成功。此工具不会提交新生成。

如果有请求的任务未返回，或返回的任务 ID 无法对应，批量结果会保持待完成。请核对已有任务 ID，不要重新提交生成。

## 本地调试

[examples/generate.json](https://github.com/AceDataCloud/MCPs/blob/main/midjourney/fastgpt/examples/generate.json) 不含密钥。把真实密钥写入本地 .secrets.local.json，内容为 {"apiKey":"YOUR_OWN_KEY"}，然后运行：

~~~sh
pnpm install --frozen-lockfile
pnpm exec fastgpt-plugin debug . --run --tool generate --input-file examples/generate.json --secrets-file .secrets.local.json
pnpm exec fastgpt-plugin build --entry . --output ./dist
pnpm exec fastgpt-plugin check --entry . --output ./dist
pnpm exec fastgpt-plugin pack --entry . --dist ./dist --output ./out
~~~

若 pending，另建本地 examples/retrieve.local.json，内容为 {"taskId":"返回的任务 ID"}；只运行：

~~~sh
pnpm exec fastgpt-plugin debug . --run --tool retrieveTask --input-file examples/retrieve.local.json --secrets-file .secrets.local.json
~~~

本地密钥文件已由 Git 忽略。

## 常见问题

401/403 检查密钥、权限与余额；400 核对参数；429 降低并发；超时、5xx 或任务失败先查原任务和请求记录，不要自动重试付费生成。客服只需 taskId 或 traceId，不需要密钥。

插件只向 api.acedata.cloud 发送所选输入和令牌。[隐私说明](https://github.com/AceDataCloud/MCPs/blob/main/midjourney/fastgpt/PRIVACY.md) · [源码与问题反馈](https://github.com/AceDataCloud/MCPs/issues)。

## 0.2.5 原任务成品

图片任务完成后可用 `rawImageUrl` 取原图，`rawImageWidth` 和 `rawImageHeight` 对应原图尺寸。原 `mediaUrls` 保留缩略图，方便已有流程继续使用。已完成的 Describe 任务可读取 `descriptions`。查询按原任务 ID 和 trace 核对，未完成时保持 pending。

生成默认仍为 `8.2` / `fast`。8.1 支持 `fast` 与 `relax`。继续使用已有 Midjourney 权限的应用密钥。
