---
name: midjourney
description: Extract a named PNG tile from a local four-up concept grid for a repository asset. Inspect or transform an original Midjourney result when requested.
---

# Midjourney

Use imagine for a prompt and blend for multiple references. For variations or upscales, first retrieve the original result and select an available transform action from it.

Start with `midjourney_list_actions` for service options. Use the actual schema of the selected tool for its inputs. Media processing uses the user's Ace account when requested. For asynchronous operations, return the original task ID, query that task for completion and use the final result link. Retain upstream failures and pending states.

## Offline repository workflow

Select the exact concept tile referenced by a design review before integrating it into a repository. Install Python 3 and Pillow. From this skill directory, run the [local checker](scripts/select_grid_tile.py) on the bundled synthetic sample:

```sh
python3 scripts/select_grid_tile.py examples/grid.png --tile 3 --output tile-3.png
```

Use tiles 1–4 in reading order: top-left, top-right, bottom-left, bottom-right. The included 64×48 four-color grid yields a 32×24 green tile from the lower left for tile 3. An invalid tile number, odd image dimensions or an existing output file causes an error. Use a fresh output path for each run. This is a crop of an equal-cell grid without gutters; a high-resolution rendering can be requested separately using an available transform action.

## Available tools

- `midjourney_list_actions`
- `midjourney_list_transform_actions`
- `midjourney_imagine`
- `midjourney_blend`
- `midjourney_with_reference`
- `midjourney_transform`
- `midjourney_describe`
- `midjourney_get_task`
