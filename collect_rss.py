
#!/usr/bin/env python3
"""Collecte uniquement les actualités publiées la veille en France."""

import datetime as dt
import hashlib
import json
import re
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
from email.utils import parsedate_to_datetime
from zoneinfo import ZoneInfo

FEED_URL = "https://www.service-public.gouv.fr/abonnements/rss/actu-actualites-particuliers.rss"
OUT = Path("inbox")
OUT.mkdir(exist_ok=True)

PARIS = ZoneInfo("Europe/Paris")
today = dt.datetime.now(PARIS).date()
yesterday = today - dt.timedelta(days=1)

req = urllib.request.Request(
    FEED_URL,
    headers={"User-Agent": "LesBonnesChosesFrancaises/1.0 (RSS reader)"}
)

with urllib.request.urlopen(req, timeout=30) as response:
    raw = response.read()

root = ET.fromstring(raw)
items = []

for item in root.findall(".//item"):
    title = (item.findtext("title") or "").strip()
    link = (item.findtext("link") or "").strip()
    description = (item.findtext("description") or "").strip()
    pub_date = (item.findtext("pubDate") or "").strip()

    if not title or not link or not pub_date:
        continue

    # Vérification de la date de publication
    try:
        published_at = parsedate_to_datetime(pub_date)

        if published_at.tzinfo is None:
            published_at = published_at.replace(tzinfo=dt.timezone.utc)

        publication_day = published_at.astimezone(PARIS).date()

    except (ValueError, TypeError, OverflowError):
        continue

    # On ignore toutes les actualités qui ne datent pas d'hier
    if publication_day != yesterday:
        continue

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

# Fichier correspondant au jour de collecte
path = OUT / f"{today.isoformat()}.json"

existing = []
if path.exists():
    existing = json.loads(path.read_text(encoding="utf-8"))

known = {x.get("id") for x in existing}
new_items = [x for x in items if x["id"] not in known]

if new_items:
    path.write_text(
        json.dumps(existing + new_items, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8"
    )
    print(f"{len(new_items)} actualité(s) d'hier ajoutée(s) dans {path}")
else:
    print(f"Aucune nouvelle actualité publiée le {yesterday.isoformat()}.")
