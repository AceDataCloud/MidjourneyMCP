# Midjourney

![Midjourney](assets/icon.png)

Generate Midjourney images, blend references, describe images and transform a selected result. [简体中文](README.zh-CN.md)

## Local repository workflow

Select the exact concept tile referenced by a design review before integrating it into a repository. The [runnable example](skills/midjourney/SKILL.md#offline-repository-workflow) uses local files and works without an account or network.

## Install

```sh
copilot plugin marketplace add AceDataCloud/MCPs
copilot plugin install midjourney@acedatacloud
```

Install Python 3.10+ and [uv](https://docs.astral.sh/uv/). Set your application key as `ACEDATACLOUD_MIDJOURNEY_API_TOKEN` in the shell that starts Copilot. The plugin runs the published `mcp-midjourney==2026.12.6.3` MCP with a service-specific tool list. The metadata tool `midjourney_list_actions` displays options. Requested processing sends the selected input to Ace Data Cloud and may spend credits. [Application keys](https://platform.acedata.cloud/console/applications) · [Pricing](https://platform.acedata.cloud/models) · [Privacy](https://platform.acedata.cloud/privacy)

## Use in Copilot

Use imagine for a prompt and blend for multiple references. For variations or upscales, first retrieve the original result and select an available transform action from it. [Skill and tools](skills/midjourney/SKILL.md)

Maintained by Ace Data Cloud. [Releases](https://github.com/AceDataCloud/MidjourneyMCP/releases) · [Support](mailto:support@acedata.cloud)
