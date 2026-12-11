"""Check the integration against the exact prior published catalog."""
import json, subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="c492d42e5aa3fa79f6dbff46fc121cdf435a6c3c"
def load(p):return json.loads((ROOT/p).read_text(encoding="utf-8"))
def old(p):return json.loads(subprocess.check_output(["git","show",BASE+":"+p],cwd=ROOT,text=True))
oldcat=old("portal/_catalog.json");cat=load("portal/_catalog.json")
prev=old("guide/_illustrated-steps.json");curr=load("guide/_illustrated-steps.json")
ids=set(load("guide/_illustrated-batch2a-plan.json")["items"])|set(load("guide/_illustrated-batch2b-plan.json")["items"])
assert len(ids)==7
assert set(curr["items"])==set(prev["items"])|ids
assert all(curr["items"][k]==v for k,v in prev["items"].items())
assert len(cat["items"])==len(oldcat["items"])==47
now={x["id"]:x for x in cat["items"]}
for item in oldcat["items"]:
    if item["id"] in ids: item["demo"]=now[item["id"]]["demo"]
    assert item==now[item["id"]],item["id"]
assert cat==oldcat
content=load("guide/_guide-content.json")
oldcontent=old("guide/_guide-content.json")
assert all(content["items"][k]==v for k,v in oldcontent["items"].items() if k not in ids)
assert load("guide/_benefits.json")==old("guide/_benefits.json")
assert len(curr["items"])==16
print("47 catalog entries, 16 illustrated guides, seven demo references changed, S09 unchanged")
