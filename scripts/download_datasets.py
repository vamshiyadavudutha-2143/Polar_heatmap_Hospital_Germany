#!/usr/bin/env python3
"""Download the Germany hospital point dataset used by POLAR Heatmap."""
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

OUT = Path("public/data/hospitals.geojson")
ENDPOINT = (
    "https://services2.arcgis.com/jUpNdisbWqRpMo35/ArcGIS/rest/services/"
    "Krankenh%C3%A4user_in_Deutschland/FeatureServer/0/query"
)

def request_page(offset: int):
    params = {
        "where": "1=1",
        "outFields": "*",
        "returnGeometry": "true",
        "outSR": "4326",
        "f": "json",
        "resultRecordCount": "2000",
        "resultOffset": str(offset),
    }
    url = ENDPOINT + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={
        "User-Agent": "POLAR-Heatmap-Germany/1.0 (educational project)"
    })
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=120) as response:
                payload = json.loads(response.read().decode("utf-8"))
            if "error" in payload:
                raise RuntimeError(payload["error"])
            return payload
        except Exception:
            if attempt == 2:
                raise
            wait = 3 * (attempt + 1)
            print(f"Temporary data-service issue. Retrying in {wait}s...")
            time.sleep(wait)

def main():
    print("Downloading Germany hospital locations...")
    features = []
    offset = 0
    while True:
        payload = request_page(offset)
        rows = payload.get("features", [])
        for row in rows:
            geometry = row.get("geometry") or {}
            attributes = row.get("attributes") or {}
            lon, lat = geometry.get("x"), geometry.get("y")
            if lon is None or lat is None:
                continue
            props = {str(k): v for k, v in attributes.items() if v is not None}
            props["name"] = (
                props.get("KH_Name")
                or props.get("Standortname")
                or props.get("Name")
                or "Hospital"
            )
            features.append({
                "type": "Feature",
                "properties": props,
                "geometry": {"type": "Point", "coordinates": [lon, lat]},
            })
        print(f"Retrieved {len(features):,} hospital records...")
        offset += len(rows)
        if not rows or len(rows) < 2000:
            break

    if not features:
        raise RuntimeError("No hospital records were returned. Existing data was not overwritten.")

    collection = {"type": "FeatureCollection", "features": features}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    temporary = OUT.with_suffix(".geojson.tmp")
    temporary.write_text(json.dumps(collection, ensure_ascii=False), encoding="utf-8")
    temporary.replace(OUT)
    print(f"Success: saved {len(features):,} hospital locations to {OUT}")

if __name__ == "__main__":
    main()
