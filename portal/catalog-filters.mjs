export const purposes = {
  learn: "学ぶ", practice: "練習する", review: "復習する", experiment: "実験する",
  explore: "調べる", create: "作る", record: "記録する", present: "授業で提示する",
  prep: "授業の準備をする", classroom: "学級で使う"
};
export const keys = ["q", "grade", "subject", "unit", "purpose", "audience"];

export function readFilters(url) {
  return Object.fromEntries(keys.map(k => [k, url.searchParams.get(k) || ""]));
}
export function resultUrl(href, values) {
  const url = new URL(href);
  for (const k of keys) {
    if (values[k]) url.searchParams.set(k, values[k]);
    else url.searchParams.delete(k);
  }
  return url.href;
}

const priority = {core: 0, part: 1, related: 2};
export function refine(catalog, ranked, values) {
  const {grade, subject, audience} = values;
  const items = new Map(catalog.items.map(i => [i.id, i]));
  const hits = new Set(ranked.map(h => h.id));
  const pool = catalog.items.filter(i =>
    (!subject || i.subjects.includes(subject)) && (!audience || i.audiences.includes(audience)));
  function gradeMatch(i) {
    if (!grade) return true;
    const grades = subject && i.subjectGrades ? i.subjectGrades[subject] ?? [] : i.grades;
    if (grade === "unspecified") return !grades.length || (!subject && i.subjectGrades
      && i.subjects.some(s => !i.subjectGrades[s]?.length));
    return grades.includes(Number(grade));
  }
  // An explicit unit can include a related resource without a general grade assignment.
  const linked = (item, id) => item.units.find(l => l.unitId === id);
  const eligible = (i, id) => gradeMatch(i) || (!i.grades.length && id && linked(i, id));
  const hasPurpose = (i, key) => !key || i.purposes.includes(key);
  const available = catalog.units.filter(u => (!grade || u.grade === Number(grade))
    && (!subject || subject === u.subject)
    && pool.some(i => linked(i, u.id) && eligible(i, u.id)));
  const unit = available.find(u => u.id === values.unit)?.id || "";
  const rows = pool.filter(i => eligible(i, unit) && (!unit || linked(i, unit)));
  const purpose = values.purpose && Object.hasOwn(purposes, values.purpose)
    && rows.some(i => hasPurpose(i, values.purpose)) ? values.purpose : "";
  // Keep active constraints while typing, even when the new query has no matches.
  const units = available.filter(u => u.id === unit || pool.some(i =>
    hits.has(i.id) && linked(i, u.id) && eligible(i, u.id) && hasPurpose(i, purpose)));
  const options = Object.keys(purposes).filter(k => k === purpose ||
    rows.some(i => hits.has(i.id) && hasPurpose(i, k)));
  const allowed = new Set(rows.filter(i => hasPurpose(i, purpose)).map(i => i.id));
  const matches = ranked.filter(h => allowed.has(h.id)).map(h => items.get(h.id));
  if (unit) matches.sort((a,b) => priority[linked(a, unit).coverage] - priority[linked(b, unit).coverage]);
  return {matches, units, options, unit, purpose};
}
