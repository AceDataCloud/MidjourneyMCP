# Midjourney MCP

AI image generation with Midjourney — imagine, edit, blend, upscale, describe.

## Setup

1. Install [Midjourney MCP](https://marketplace.visualstudio.com/items?itemName=acedatacloud.mcp-midjourney) from publisher **acedatacloud** in VS Code 1.101 or later.
2. Open [Applications](https://platform.acedata.cloud/console/applications?utm_source=vscode&utm_medium=referral&utm_campaign=evergreen) and sign in. On **General application**, choose **Create API Key** if you have no key, then use **① Copy**. For a separate key, select **② Manage Keys → Create**.

   ![Copy the masked application key or open Manage Keys](https://raw.githubusercontent.com/AceDataCloud/NanoBananaDify/2522b2f57210597af2db866445319334a1677a23/_assets/tutorial/get-api-key-en.png)

3. In the Command Palette, run **Midjourney MCP: Set Ace Data Cloud API Key** and paste the raw api key. VS Code stores it in SecretStorage.
4. In **Chat → Agent**, choose a tool-capable model. Open **Configure Tools**, enable **Midjourney MCP**, and ask: “Call `midjourney_list_actions`.” List all available Midjourney API actions and corresponding tools.

Check pricing before generating. If a request returns a task ID, keep it and query that same task for the result.

[Service details](https://platform.acedata.cloud/services/d87e5e99-b797-4ade-9e73-b896896b0461?utm_source=vscode&utm_medium=referral&utm_campaign=evergreen)

## Tools

| Tool | Purpose |
|---|---|
| `midjourney_blend` | Blend multiple images together using Midjourney. |
| `midjourney_describe` | Get AI-generated descriptions of an image. |
| `midjourney_edit` | Edit an existing image using Midjourney. |
| `midjourney_extend_video` | Extend an existing Midjourney video to make it longer. |
| `midjourney_generate_video` | Generate a video from a reference image using Midjourney. |
| `midjourney_get_prompt_guide` | Get guidance on writing effective prompts for Midjourney. |
| `midjourney_get_seed` | Get the seed value of a previously generated Midjourney image. |
| `midjourney_get_task` | Query the status and result of a Midjourney generation task. |
| `midjourney_get_tasks_batch` | Query multiple Midjourney generation tasks at once. |
| `midjourney_imagine` | Generate AI images from a text prompt using Midjourney. |
| `midjourney_list_actions` | List all available Midjourney API actions and corresponding tools. |
| `midjourney_list_transform_actions` | List all available transformation actions for Midjourney images. |
| `midjourney_shorten` | Shorten and analyze a Midjourney prompt using Midjourney's built-in prompt analyzer. |
| `midjourney_transform` | Transform an existing Midjourney image with various operations. |
| `midjourney_translate` | Translate Chinese text to English for use as Midjourney prompts. |
| `midjourney_with_reference` | Generate images using a reference image as inspiration. |

### Alternative: manual `mcp.json`

Use **MCP: Open User Configuration** or a workspace's `.vscode/mcp.json` instead of enabling the same server twice.

```json
{
  "servers": {
    "midjourney": {
      "type": "http",
      "url": "https://midjourney.mcp.acedata.cloud/mcp",
      "headers": {
        "Authorization": "Bearer ${input:acedatacloud_api_token}"
      }
    }
  },
  "inputs": [
    {
      "type": "promptString",
      "id": "acedatacloud_api_token",
      "description": "Ace Data Cloud API Key",
      "password": true
    }
  ]
}
```
