// 依存ゼロ。ブラウザー(ES module)とNodeテストで同じファイルを使う。
export const normalize = s => String(s ?? "").normalize("NFKC").toLowerCase()
  .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60))
  .replace(/[・「」『』（）()！!？?、。,]/g, " ").replace(/\s+/g, " ").trim();

const DIGIT = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6 };
const num = d => DIGIT[d] ?? Number(d);

export function extractGrades(q) {
  const grades = new Set(), stages = new Set();
  const take = (re, fn) => { q = q.replace(re, (...m) => { fn(m); return " "; }); };
  // 中高を先に取る。「中学1年」を小1にしないため。
  take(/(中学校?|中)\s*[1-3一二三](?![0-9])(年生|年)?/g, () => stages.add("junior"));
  take(/(高校|高)\s*[1-3一二三](?![0-9])(年生|年)?/g, () => stages.add("senior"));
  take(/中学校生?|中学生?(?!年)/g, () => stages.add("junior"));
  take(/高校生?/g, () => stages.add("senior"));
  take(/低学年/g, () => [1, 2].forEach(g => grades.add(g)));
  take(/中学年/g, () => [3, 4].forEach(g => grades.add(g)));
  take(/高学年/g, () => [5, 6].forEach(g => grades.add(g)));
  take(/(?:小学校?|小)\s*([1-6一二三四五六])(?![0-9])(?:年生|年)?/g, m => grades.add(num(m[1])));
  take(/(?<![0-9])([1-6一二三四五六])\s*(?:年生|年)/g, m => grades.add(num(m[1])));
  take(/小学生|小学校/g, () => {});
  return { rest: q.replace(/\s+/g, " ").trim(), grades: [...grades], stages: [...stages] };
}

export function createEngine({ items, units, synonyms }) {
  const unitById = new Map(units.map(u => [u.id, u]));
  const stop = new Set(synonyms.stopwords.map(normalize));
  const groupOf = new Map();
  for (const g of synonyms.groups) for (const s of g.surfaces) groupOf.set(normalize(s), g);

  // 分割辞書：同義語・単元名/用語・教材キーワード。長い語を優先する。
  const dict = new Set(groupOf.keys());
  for (const g of synonyms.groups) for (const s of g.narrower ?? []) dict.add(normalize(s));
  for (const u of units) for (const t of [u.name, ...u.terms]) dict.add(normalize(t));
  for (const i of items) for (const t of [...(i.keywords ?? []), ...(i.aliases ?? [])]) dict.add(normalize(t));
  const words = [...dict].filter(w => w.length >= 2 && !w.includes(" ")).sort((a, b) => b.length - a.length);

  function segment(chunk) {
    if (dict.has(chunk)) return [chunk];
    const out = []; let rest = "", i = 0;
    const flush = () => { if (rest && !stop.has(rest)) out.push(rest); rest = ""; };
    while (i < chunk.length) {
      const hit = words.find(w => chunk.startsWith(w, i));
      // ひらがな2文字以下の語は、かたまりの途中からは切り出さない（「そだてこ」対策）
      const weak = hit && /^[ぁ-ゖ]{1,2}$/.test(hit) && rest && !stop.has(rest);
      if (hit && !weak) { flush(); out.push(hit); i += hit.length; }
      else if (stop.has(chunk[i]) && !rest) i++;
      else rest += chunk[i++];
    }
    flush();
    return out;
  }

  // 短いひらがな語は、直前がひらがなの位置では一致させない（「してコピー」≠「てこ」）
  function contains(text, term) {
    const weak = /^[ぁ-ゖ]{1,2}$/.test(term);
    for (let p = text.indexOf(term); p !== -1; p = text.indexOf(term, p + 1))
      if (!weak || p === 0 || !/[ぁ-ゖ]/.test(text[p - 1])) return true;
    return false;
  }

  const index = items.map((item, order) => {
    const links = (item.units ?? []).map(l => ({ ...l, unit: unitById.get(l.unitId) })).filter(l => l.unit);
    return {
      item, order, links,
      name: normalize(item.name),
      keywords: [...(item.keywords ?? []), ...(item.aliases ?? [])].map(normalize),
      units: links.map(l => ({ grade: l.unit.grade, coverage: l.coverage, terms: [l.unit.name, ...l.unit.terms].map(normalize) })),
      description: normalize(item.description),
      subjects: item.subjects.map(normalize),
      // 旧検索が対象にしていた項目（対象者・学年表示）
      extra: normalize([...(item.audiences ?? []).map(a => a + "向け"), item.gradeLabel].join(" ")),
    };
  });

  const UNIT = { core: 50, part: 35, related: 15 };

  function scoreTerm(d, term) {
    let best = 0;
    if (d.name === term) best = 100; else if (contains(d.name, term)) best = 60;
    for (const u of d.units)
      if (u.terms.some(t => t === term || (term.length >= 2 && contains(t, term)))) best = Math.max(best, UNIT[u.coverage]);
    if (d.keywords.some(k => contains(k, term))) best = Math.max(best, 30);
    if (d.subjects.includes(term)) best = Math.max(best, 20);
    if (contains(d.description, term)) best = Math.max(best, 10);
    if (contains(d.extra, term)) best = Math.max(best, 5);
    return best;
  }

  function scoreToken(d, token) {
    const g = groupOf.get(token);
    let best = 0;
    for (const s of g ? g.surfaces.map(normalize) : [token]) best = Math.max(best, scoreTerm(d, s));
    for (const s of g?.narrower ?? []) best = Math.max(best, scoreTerm(d, normalize(s)) * 0.6);
    if (g?.mediaType && d.item.mediaTypes?.includes(g.mediaType)) best = Math.max(best, 25);
    if (g?.purpose && d.item.purposes?.includes(g.purpose)) best = Math.max(best, 25);
    if (g?.subject && d.item.subjects.includes(g.subject)) best = Math.max(best, 20);
    return best;
  }

  // そのままどこかに含まれる語（タイトルの入力途中など）は分割しない
  const literal = chunk => index.some(d => [d.name, d.description, d.extra, ...d.keywords].some(t => contains(t, chunk)));
  function parse(query) {
    const { rest, grades, stages } = extractGrades(normalize(query));
    const tokens = index.some(d => d.name === rest) ? [rest]
      : rest.split(" ").filter(Boolean).flatMap(c => literal(c) ? [c] : segment(c)).filter(t => !stop.has(t));
    return { tokens, grades, stages };
  }

  function search(query) {
    const { tokens, grades, stages } = parse(query);
    const hits = [];
    for (const d of index) {
      let score = 0, ok = true;
      for (const t of tokens) { const s = scoreToken(d, t); if (!s) { ok = false; break; } score += s; }
      if (!ok) continue;
      let band = 0; // 0=学年一致 / 1=学年指定なし
      const stageMatch = stages.some(s => d.item.student?.stages?.includes(s));
      if (grades.length) {
        const byUnit = d.units.some(u => grades.includes(u.grade) && tokens.some(t => {
          const group = groupOf.get(t);
          return [...(group?.surfaces ?? [t]), ...(group?.narrower ?? [])].map(normalize)
            .some(term => u.terms.some(x => x === term || (term.length >= 2 && contains(x, term))));
        }));
        if (byUnit) score += 40;
        else if (grades.some(g => d.item.grades.includes(g))) score += 20;
        else if (stageMatch) score += 20;
        else if (!d.item.grades.length && tokens.length) band = 1;
        else continue;
      }
      if (!grades.length && stages.length && !stageMatch) continue;
      hits.push({ id: d.item.id, score, band, order: d.order });
    }
    return hits.sort((a, b) => a.band - b.band || b.score - a.score || a.order - b.order);
  }
  return { search, parse };
}
