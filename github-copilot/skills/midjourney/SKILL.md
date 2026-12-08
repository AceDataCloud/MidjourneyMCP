---
name: midjourney
description: Generate Midjourney images, blend references, describe images and transform a selected result. Use when the user asks for a Midjourney workflow.
---

# Midjourney

Use imagine for a prompt and blend for multiple references. For variations or upscales, first retrieve the original result and select an available transform action from it.

Start with `midjourney_list_actions` for service options. Use the actual schema of the selected tool for its inputs. Media processing uses the user's Ace account when requested. For asynchronous operations, return the original task ID, query that task for completion and use the final result link. Retain upstream failures and pending states.

## Available tools

- `midjourney_list_actions`
- `midjourney_list_transform_actions`
- `midjourney_imagine`
- `midjourney_blend`
- `midjourney_with_reference`
- `midjourney_transform`
- `midjourney_describe`
- `midjourney_get_task`
