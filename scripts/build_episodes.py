#!/usr/bin/env python3
"""Lee el feed RSS del podcast y escribe data/episodes.json.

Lo corre la GitHub Action .github/workflows/actualizar-episodios.yml
(diario y cada 3 horas los martes). Solo usa la librería estándar.
"""
import email.utils
import html
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

FEED = "https://media.rss.com/efecto-inspiracion/feed.xml"
OUT = Path(__file__).resolve().parent.parent / "data" / "episodes.json"
IT = "{http://www.itunes.com/dtds/podcast-1.0.dtd}"


def text(el, tag, default=""):
    found = el.find(tag)
    return (found.text or "").strip() if found is not None and found.text else default


def plain(raw):
    raw = re.sub(r"<br\s*/?>|</p>", "\n", raw or "", flags=re.I)
    raw = re.sub(r"<[^>]+>", "", raw)
    return re.sub(r"[ \t]+", " ", html.unescape(raw)).strip()


def seconds(value):
    value = (value or "").strip()
    if not value:
        return 0
    if ":" in value:
        total = 0
        for part in value.split(":"):
            total = total * 60 + int(float(part or 0))
        return total
    return int(float(value))


def main():
    req = urllib.request.Request(FEED, headers={"User-Agent": "efecto-inspiracion-site/1.0"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        root = ET.fromstring(resp.read())
    ch = root.find("channel")
    cover = ch.find(IT + "image")
    episodes = []
    for item in ch.findall("item"):
        enc = item.find("enclosure")
        if enc is None or not enc.get("url"):
            continue
        title = text(item, "title")
        theme, guest = (title.rsplit(". ", 1) + [""])[:2] if ". " in title else (title, "")
        img = item.find(IT + "image")
        pub = text(item, "pubDate")
        date = email.utils.parsedate_to_datetime(pub).astimezone(timezone.utc) if pub else None
        n = text(item, IT + "episode")
        episodes.append({
            "number": int(n) if n.isdigit() else None,
            "title": title,
            "theme": theme.strip(),
            "guest": guest.strip().rstrip("."),
            "date": date.strftime("%Y-%m-%dT%H:%M:%SZ") if date else "",
            "audio": enc.get("url"),
            "duration": seconds(text(item, IT + "duration")),
            "image": img.get("href") if img is not None else "",
            "summary": plain(text(item, "description")),
        })
    if not episodes:
        sys.exit("El feed no trajo episodios; no se sobreescribe el archivo.")
    data = {
        "title": text(ch, "title"),
        "author": text(ch, IT + "author"),
        "description": plain(text(ch, "description")),
        "image": cover.get("href") if cover is not None else "",
        "link": text(ch, "link"),
        "updated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": "feed",
        "episodes": episodes,
    }
    old = json.loads(OUT.read_text("utf-8")) if OUT.exists() else {}
    if old.get("episodes") == episodes and old.get("description") == data["description"]:
        print("Sin cambios.")
        return
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", "utf-8")
    print(f"Escribí {len(episodes)} episodios. El más nuevo: {episodes[0]['title']}")


if __name__ == "__main__":
    main()
