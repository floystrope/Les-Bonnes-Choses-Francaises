#!/usr/bin/env python3
"""Collecte des titres et liens depuis le flux RSS officiel Service-Public.
Ne copie pas le texte intégral des articles : les sujets sont des pistes à vérifier.
"""
import datetime as dt
import hashlib
import json
import re
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

FEED_URL = "https://www.service-public.gouv.fr/abonnements/rss/actu-actualites-particuliers.rss"
OUT = Path("inbox")
OUT.mkdir(exist_ok=True)

req = urllib.request.Request(FEED_URL, headers={"User-Agent": "LesBonnesChosesFrancaises/1.0 (RSS reader)"})
with urllib.request.urlopen(req, timeout=30) as response:
    raw = response.read()

root = ET.fromstring(raw)
items = []
for item in root.findall(".//item"):
    title = (item.findtext("title") or "").strip()
    link = (item.findtext("link") or "").strip()
    description = (item.findtext("description") or "").strip()
    pub_date = (item.findtext("pubDate") or "").strip()
    if not title or not link:
        continue
    # Keep only short plain-text excerpts; strip markup.
    summary = re.sub(r"<[^>]+>", " ", description)
    summary = re.sub(r"\s+", " ", summary).strip()[:420]
    item_id = hashlib.sha256(link.encode("utf-8")).hexdigest()[:12]
    items.append({
        "id": item_id,
        "title": title,
        "summary": summary,
        "link": link,
        "date": pub_date,
        "source": "Service-Public.fr",
        "source_feed": FEED_URL,
        "status": "needs_review"
    })

today = dt.datetime.now(dt.timezone.utc).date().isoformat()
path = OUT / f"{today}.json"
existing = []
if path.exists():
    existing = json.loads(path.read_text(encoding="utf-8"))
known = {x.get("id") for x in existing}
new_items = [x for x in items if x["id"] not in known]
if new_items:
    path.write_text(json.dumps(existing + new_items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(new_items)} nouveau(x) sujet(s) ajouté(s) dans {path}")
else:
    print("Aucun nouveau sujet.")
