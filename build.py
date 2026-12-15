from __future__ import annotations

import argparse
from pathlib import Path


ROOT = Path(__file__).resolve().parent
PARTS = [
    "00-core-data.js",
    "01-snooker.js",
    "02-data-and-shared-formatters.js",
    "03-shared-services.js",
    "04-football.js",
    "05-national-teams.js",
    "06-nba.js",
    "07-ttbl.js",
    "08-app.js",
]


def build(outputs: list[Path]) -> None:
    template = (ROOT / "src" / "index.template.html").read_text(encoding="utf-8")
    css = (ROOT / "src" / "css" / "dashboard.css").read_text(encoding="utf-8").rstrip()
    js = "\n\n".join(
        (ROOT / "src" / "js" / name).read_text(encoding="utf-8").rstrip()
        for name in PARTS
    )
    if "<!-- CSS_PLACEHOLDER -->" not in template or "<!-- JS_PLACEHOLDER -->" not in template:
        raise SystemExit("Template is missing a build placeholder")
    result = template.replace("<!-- CSS_PLACEHOLDER -->", css, 1)
    result = result.replace("<!-- JS_PLACEHOLDER -->", js, 1)
    for output in outputs:
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(result, encoding="utf-8", newline="\n")
        print(f"Built {output} ({output.stat().st_size:,} bytes)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Build the standalone sports dashboard HTML")
    parser.add_argument("--output", type=Path, default=None)
    args = parser.parse_args()
    if args.output is None:
        build([ROOT / "dist" / "index.html", ROOT / "index.html"])
    else:
        build([args.output.resolve()])
