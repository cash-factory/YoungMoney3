#!/usr/bin/env python3
"""Archive the 18 licensed YM-FX editorial photos into the public repo.

Images are sourced from the exact references documented in
public/home-living/PHOTO-SOURCES.md, not arbitrary user-supplied URLs.
Only Unsplash's image CDN is allowed. Never copy private workspace media.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path
import tempfile
import time
from urllib.parse import urlencode, urlparse
from urllib.request import Request, urlopen

OUTPUT = Path("public/assets/editorial")
ROWS = (
    ("journal", "photo-1752225494606-ae09aca08bea"),
    ("trades", "photo-1768055105681-7d2096c5165f"),
    ("weekly-reviews", "photo-1768055104910-8c8d213835fb"),
    ("analytics", "photo-1748439435495-722cc1728b7e"),
    ("playbook", "photo-1772588627475-fd08b4e4d7ce"),
    ("setups", "photo-1768055104929-cf2317674a80"),
    ("risk-management", "photo-1768055104923-a6f76e7478c7"),
    ("goals", "photo-1692158962119-8103c7d78c86"),
    ("market-sessions", "photo-1762427354397-854a52e0ded7"),
    ("testing-workspace", "photo-1759752393850-828c6550a48f"),
    ("brokers-charting", "photo-1723465554601-4f86477a0ce3"),
    ("copy-studio", "photo-1648913133706-57b52812afde"),
    ("ai-insights", "photo-1778146476147-5f8d4bd03c79"),
    ("media-library", "photo-1681838514946-a446603b100a"),
    ("notes", "photo-1781690643160-73d0743dfbde"),
    ("study-material", "photo-1770003354577-82b2a2d09d19"),
    ("mt5-connections", "photo-1768428581300-157f55d32cc2"),
    ("calendar", "photo-1787062421104-ef07371ef394"),
)
MAX_BYTES = 2_500_000
MIN_BYTES = 2_000


def verify_webp(data: bytes, label: str) -> None:
    if not (MIN_BYTES <= len(data) <= MAX_BYTES):
        raise ValueError(f"{label}: unexpected image size {len(data)}")
    if data[:4] != b"RIFF" or data[8:12] != b"WEBP":
        raise ValueError(f"{label}: response is not a WebP image")
    if len(data) != int.from_bytes(data[4:8], "little") + 8:
        raise ValueError(f"{label}: truncated or malformed WebP RIFF length")


def download(slug: str, photo_id: str) -> bytes:
    url = "https://images.unsplash.com/" + photo_id + "?" + urlencode(
        {"fm": "webp", "fit": "crop", "w": 1100, "h": 700, "q": 77}
    )
    for attempt in range(3):
        try:
            request = Request(
                url,
                headers={
                    "User-Agent": "YM-FX/1.0 editorial asset archival (public site)",
                    "Accept": "image/webp,image/*;q=0.8",
                },
            )
            with urlopen(request, timeout=30) as response:
                if urlparse(response.url).hostname != "images.unsplash.com":
                    raise ValueError(f"{slug}: unexpected image redirect")
                data = response.read(MAX_BYTES + 1)
                verify_webp(data, slug)
                return data
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2 + attempt * 3)
    raise RuntimeError(f"{slug}: download failed")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--verify", action="store_true", help="Read and validate checked-in images only")
    args = parser.parse_args()

    if len(ROWS) != 18 or len(set(s for s, _ in ROWS)) != 18:
        raise SystemExit("Invalid editorial-photo catalogue")

    OUTPUT.mkdir(parents=True, exist_ok=True)
    catalog = []
    for index, (slug, photo_id) in enumerate(ROWS):
        path = OUTPUT / (slug + ".webp")
        if args.verify:
            data = path.read_bytes()
        elif path.exists():
            data = path.read_bytes()
            verify_webp(data, slug)
        else:
            data = download(slug, photo_id)
            with tempfile.NamedTemporaryFile(mode="wb", dir=OUTPUT, delete=False) as temp:
                temp.write(data)
                temporary_name = temp.name
            os.replace(temporary_name, path)
        verify_webp(data, slug)
        digest = hashlib.sha256(data).hexdigest()
        catalog.append({
            "index": index,
            "category": slug,
            "path": "/assets/editorial/" + path.name,
            "unsplash_photo_id": photo_id,
            "sha256": digest,
            "bytes": len(data),
            "license": "Unsplash License — https://unsplash.com/license",
        })
        print(f"{index + 1:02d}/18 {slug}: {len(data)} bytes sha256:{digest[:12]}", flush=True)

    manifest = OUTPUT / "catalog.json"
    if args.verify:
        recorded = json.loads(manifest.read_text(encoding="utf-8"))
        if recorded != catalog:
            raise SystemExit("Editorial asset manifest differs from checked-in images")
    else:
        manifest.write_text(json.dumps(catalog, indent=2) + "\n", encoding="utf-8")
    print(f"Verified {len(catalog)} editorial photographs.", flush=True)


if __name__ == "__main__":
    main()
