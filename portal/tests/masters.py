"""Check search metadata without third-party dependencies."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
def read(name):
    return json.loads((root / name).read_text(encoding="utf-8"))

units = read("_units.json")["units"]
groups = read("_synonyms.json")["groups"]
schema = read("_catalog.schema.json")["properties"]
assert schema["schemaVersion"]["const"] == 2
fields = schema["items"]["items"]["properties"]
for rows in (units, groups):
    assert rows and len({r["id"] for r in rows}) == len(rows)
for unit in units:
    prefix = {"算数": "math", "理科": "sci"}[unit["subject"]]
    assert unit["grade"] in range(1 if prefix == "math" else 3, 7)
    assert unit["id"] == f'{prefix}-{unit["grade"]}-{unit["slug"]}', unit["id"]
    assert unit["name"].strip()
for group in groups:
    assert group["surfaces"] and all(s.strip() for s in group["surfaces"])
    for key in ("mediaType", "subject", "purpose"):
        if key in group:
            assert group[key] in fields[key+"s"]["items"]["enum"]
print(len(units), len(groups))
