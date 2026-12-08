"""Export one numbered tile from a local equal-cell 2×2 Midjourney grid."""

import argparse
import json
from io import BytesIO
from pathlib import Path

from PIL import Image


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("grid", type=Path)
    parser.add_argument("--tile", required=True, type=int, choices=(1, 2, 3, 4))
    parser.add_argument("--output", required=True, type=Path, help="New PNG file")
    args = parser.parse_args()
    if args.output.suffix.lower() != ".png":
        parser.error("output must have a .png extension")
    try:
        with Image.open(args.grid) as image:
            width, height = image.size
            if width % 2 or height % 2 or getattr(image, "n_frames", 1) != 1:
                parser.exit(1, "expected a single-frame 2×2 grid with even dimensions\n")
            row, col = divmod(args.tile - 1, 2)
            w, h = width // 2, height // 2
            bounds = (col * w, row * h, (col + 1) * w, (row + 1) * h)
            tile = image.crop(bounds).convert("RGBA")
        # Encoding before opening the output also preserves the destination on a decode error.
        buffer = BytesIO()
        tile.save(buffer, format="PNG")
        with args.output.open("xb") as destination:
            destination.write(buffer.getvalue())
    except (OSError, ValueError) as error:
        parser.exit(1, f"cannot export tile: {error}\n")
    print(
        json.dumps(
            {
                "tile": args.tile,
                "bounds": bounds,
                "width": w,
                "height": h,
                "output": str(args.output),
            }
        )
    )


if __name__ == "__main__":
    main()
