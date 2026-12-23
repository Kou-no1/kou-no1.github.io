// node search.test.mjs <path/to/portal/_catalog.json>
import assert from "node:assert/strict";
import fs from "node:fs";
import { createEngine } from "../search-core.mjs";
const read = p => JSON.parse(fs.readFileSync(p, "utf8"));
const here = f => new URL(f, import.meta.url);
const catalog = read(process.argv[2] ?? here("../_catalog.json"));
assert.equal(catalog.schemaVersion, 2);
const published = catalog.items.filter(i => i.status === "published" && i.review === "eligible");
const drafts = read(here("./drafts.fixture.json")).items;
const make = items => createEngine({ items, units: read(here("../_units.json")).units, synonyms: read(here("../_synonyms.json")) });
const pub = make(published), all = make([...published, ...drafts]);
const ids = (e, q) => e.search(q).map(h => h.id);
const cases = [
  // [検索エンジン, クエリ, 含むべきID, 含んではいけないID]
  [pub, "漢字プリント", ["kotoba-no-tane", "masume"], []],
  [pub, "小3 漢字プリント", ["kotoba-no-tane"], []],
  [pub, "小３　漢字ぷりんと", ["kotoba-no-tane"], []],
  [all, "小5 割合", ["wariai-lab", "math-portal"], []],
  [all, "五年生のわりあい", ["wariai-lab"], []],
  [all, "5年 ワリアイ", ["wariai-lab"], []],
  [all, "小6 てこ", ["rika-lab", "science-rpg", "detective-science", "shikumi-museum"], ["rubi-furi"]],
  [all, "6年テコ", ["rika-lab"], ["rubi-furi"]],
  [pub, "小6 てこ", ["science-rpg", "detective-science", "shikumi-museum"], ["rubi-furi"]],
  [pub, "中学1年", [], ["moji-no-tane"]],
  [pub, "小5", ["kotoba-no-tane"], ["masume", "moji-no-tane"]],
  [pub, "中学生 理科", ["detective-science"], []],
  [pub, "してコピー", ["rubi-furi"], []],
];
let failed = 0;
for (const [e, q, must, not] of cases) {
  const got = ids(e, q);
  const ok = must.every(i => got.includes(i)) && not.every(i => !got.includes(i));
  if (!ok) failed++;
  console.log(ok ? "OK " : "NG ", e === pub ? "公開のみ" : "下書込み", JSON.stringify(q), got.length, got.slice(0, 5).join(","));
}
assert.equal(ids(pub, "").length, published.length);
assert.equal(failed, 0, `${failed} failed`);

const html = fs.readFileSync(here("../../index.html"), "utf8");
const payload = JSON.parse(html.match(/id="portal-data" type="application\/json">(.*?)<\/script>/)[1]);
const live = createEngine(payload);
assert.deepEqual(payload.items.map(i => i.id), published.map(i => i.id));
for (const item of published) assert.equal(ids(live, item.name)[0], item.id, item.name);
for (const [engine, query, yes, no] of cases) {
  if (engine !== pub) continue;
  const result = ids(live, query);
  for (const id of yes) assert(result.includes(id), query);
  for (const id of no) assert(!result.includes(id), query);
}
assert.deepEqual(live.parse("中学年").grades, [3, 4]);
assert.deepEqual(live.parse("中学1年").grades, []);
assert(ids(live, "小3 中1").includes("kotoba-no-tane"));
assert(ids(live, "小5 割合").includes("math-portal"));
assert(!ids(live, "てこ").includes("rubi-furi"));
console.log("13 cases + generated catalog checks passed");
