import assert from "node:assert/strict";
import fs from "node:fs";
import { readFilters, resultUrl, refine, purposes } from "../catalog-filters.mjs";
import { createEngine } from "../search-core.mjs";

const html = fs.readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const data = JSON.parse(html.match(/id="portal-data" type="application\/json">(.*?)<\/script>/)[1]);
const engine = createEngine(data);
const origin = "https://manabitane.jp/?keep=1#catalog";
const state = {q:"てこ", grade:"6", subject:"理科", unit:"sci-6-lever", purpose:"experiment", audience:"授業"};
const url = new URL(resultUrl(origin, state));
assert.deepEqual(readFilters(url), state);
assert.equal(resultUrl(url, {}), origin);
const run = v => refine(data, engine.search(v.q || ""), v);
const ids = v => run(v).matches.map(i => i.id);
const lever = {...state, audience:"", purpose:""};
assert.deepEqual(ids(lever), ["rika-lab", "science-rpg", "detective-science", "shikumi-museum"]);
assert.deepEqual(ids({...lever, purpose:"experiment"}), ["rika-lab", "detective-science"]);
assert.deepEqual(ids({...lever, q:"該当しない入力"}), []);
assert.equal(run({...lever, q:"該当しない入力"}).unit, lever.unit);
assert.equal(ids({unit:"sci-6-human-body"})[0], "karada-daibouken");
for (const [grade,unit] of [["4","sci-4-body-movement"],["6","sci-6-human-body"]]) {
  assert.ok(ids({grade,subject:"理科",unit}).includes("karada-daibouken"));
}
assert.ok(ids({q:"小4 理科 人の体のつくりと運動"}).includes("karada-daibouken"));
assert.equal(ids({}).length, data.items.length);
const subjects = ["", ...new Set(data.items.flatMap(i => i.subjects))];
let checks = 0;
for (const grade of ["","1","2","3","4","5","6","unspecified"]) {
  for (const subject of subjects) for (const audience of ["","家庭","先生","授業"]) {
    const values = {grade, subject, audience};
    const {matches, units, options} = run(values);
    const expected = data.items.filter(i => {
      const grades = subject && i.subjectGrades ? i.subjectGrades[subject] ?? [] : i.grades;
      const unspecified = !grades.length || (!subject && i.subjectGrades && i.subjects.some(s => !i.subjectGrades[s]?.length));
      return (!subject || i.subjects.includes(subject)) && (!audience || i.audiences.includes(audience))
        && (!grade || (grade === "unspecified" ? unspecified : grades.includes(+grade)));
    });
    assert.deepEqual(matches, expected);
    for (const u of units) {
      assert(!grade || u.grade === +grade);
      assert(!subject || subject === u.subject);
      const rows = run({...values, unit:u.id}).matches;
      assert(rows.length && rows.every(i => i.units.some(l => l.unitId === u.id)));
    }
    for (const purpose of options) {
      const rows = run({...values, purpose}).matches;
      assert(purposes[purpose] && rows.length && rows.every(i => i.purposes.includes(purpose)));
    }
    checks++;
  }
}
console.log(checks, "filter combinations passed");
