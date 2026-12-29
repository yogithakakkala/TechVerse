/** Deterministic logic behind the simulators. No UI here. */

/* ---- tokenizer: real byte-pair-style merges learned from a small corpus ---- */
export const corpus = 'the cat sat on the mat. the dog sat on the log. learning is fun and learners learn by doing. the model is learning the tokens. running, jumping and playing are things that happen. tokenization splits text into tokens.';
const words = (s: string) => s.toLowerCase().match(/\p{L}+|\p{N}+|[^\s\p{L}\p{N}]/gu) ?? [];
function mergePair(w: string[], a: string, b: string) {
  const out: string[] = [];
  for (let i = 0; i < w.length; i++) {
    if (w[i] === a && w[i + 1] === b) { out.push(a + b); i++; } else out.push(w[i]);
  }
  return out;
}
export function learnMerges(text: string, n: number): [string, string][] {
  let ws = words(text).map(w => [...w]);
  const merges: [string, string][] = [];
  while (merges.length < n) {
    const count = new Map<string, number>();
    for (const w of ws) for (let i = 0; i < w.length - 1; i++) { const k = `${w[i]} ${w[i + 1]}`; count.set(k, (count.get(k) ?? 0) + 1); }
    let best = '', top = 1;
    for (const [k, c] of count) if (c > top) { best = k; top = c; }
    if (!best) break;
    const [a, b] = best.split(' ');
    merges.push([a, b]);
    ws = ws.map(w => mergePair(w, a, b));
  }
  return merges;
}
export const tokenize = (text: string, merges: [string, string][]) =>
  words(text).flatMap(w => merges.reduce((p, [a, b]) => mergePair(p, a, b), [...w]));

/* ---- retrieval: TF-IDF vectors and cosine similarity ---- */
const stop = new Set('a an the is are of to in on for and or how what when do does can i my you your with be it at by'.split(' '));
export const terms = (s: string) => words(s).filter(w => /[\p{L}\p{N}]/u.test(w) && !stop.has(w)).map(w => w.replace(/(ing|ed|s)$/, ''));
export function rank(query: string, docs: string[]) {
  const all = docs.map(terms);
  const idf = (t: string) => Math.log((docs.length + 1) / (all.filter(d => d.includes(t)).length + 1)) + 1;
  const vec = (ts: string[]) => ts.reduce((m, t) => m.set(t, (m.get(t) ?? 0) + idf(t)), new Map<string, number>());
  const norm = (v: Map<string, number>) => Math.hypot(...v.values()) || 1;
  const q = vec(terms(query));
  return docs.map((text, i) => {
    const d = vec(all[i]);
    let dot = 0;
    q.forEach((v, t) => { dot += v * (d.get(t) ?? 0); });
    return { text, i, score: dot / (norm(q) * norm(d)) };
  }).sort((a, b) => b.score - a.score);
}

/* ---- in-memory REST API ---- */
export interface Book { id: number; title: string }
export function api(db: Book[], method: string, path: string, body: string, auth: boolean): { status: number; body: unknown; db: Book[] } {
  const reply = (status: number, data: unknown, next = db) => ({ status, body: data, db: next });
  const m = path.match(/^\/books(?:\/(\d+))?$/);
  if (!m) return reply(404, { error: 'No such route' });
  const id = m[1] ? Number(m[1]) : undefined;
  if (method !== 'GET' && !auth) return reply(401, { error: 'Send a token to change data' });
  const found = db.find(b => b.id === id);
  if (id !== undefined && !found) return reply(404, { error: `Book ${id} not found` });
  if (method === 'GET') return reply(200, found ?? db);
  if (method === 'DELETE') return found ? reply(204, null, db.filter(b => b !== found)) : reply(405, { error: 'DELETE needs /books/:id' });
  if (method === 'POST' && found) return reply(405, { error: 'POST goes to /books' });
  if (method === 'PUT' && !found) return reply(405, { error: 'PUT needs /books/:id' });
  let title: unknown;
  try { title = JSON.parse(body)?.title; } catch { return reply(400, { error: 'Body is not valid JSON' }); }
  if (typeof title !== 'string' || !title.trim()) return reply(400, { error: '"title" must be a non-empty string' });
  if (found) { const b = { id: found.id, title }; return reply(200, b, db.map(o => (o === found ? b : o))); }
  const b = { id: Math.max(0, ...db.map(o => o.id)) + 1, title };
  return reply(201, b, [...db, b]);
}

/* ---- a small SQL subset: SELECT cols|COUNT(*) FROM t [WHERE a op v [AND ...]] [ORDER BY c [DESC]] [LIMIT n] ---- */
export type Row = Record<string, string | number>;
export function sql(query: string, tables: Record<string, Row[]>): Row[] {
  const m = query.trim().replace(/;$/, '').match(/^select\s+(.+?)\s+from\s+(\w+)(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+(\w+)(\s+desc|\s+asc)?)?(?:\s+limit\s+(\d+))?$/is);
  if (!m) throw new Error('Supported form: SELECT cols FROM table [WHERE …] [ORDER BY col [DESC]] [LIMIT n]');
  const [, cols, name, where, order, dir, limit] = m;
  const table = tables[name.toLowerCase()];
  if (!table) throw new Error(`No table "${name}". Try: ${Object.keys(tables).join(', ')}`);
  const col = (c: string) => { const k = c.trim().toLowerCase(); if (!(k in table[0])) throw new Error(`No column "${c}" in ${name}`); return k; };
  let rows = [...table];
  for (const cond of where ? where.split(/\s+and\s+/i) : []) {
    const c = cond.match(/^(\w+)\s*(>=|<=|!=|<>|=|>|<)\s*(?:'([^']*)'|(-?[\d.]+))$/);
    if (!c) throw new Error(`Cannot read condition "${cond}". Use col = 'text' or col > 5, joined with AND.`);
    const [, field, op, str, num] = c;
    const key = col(field), v = str ?? Number(num);
    rows = rows.filter(r => {
      const x = r[key];
      return op === '=' ? x === v : op === '!=' || op === '<>' ? x !== v : op === '>' ? x > v : op === '<' ? x < v : op === '>=' ? x >= v : x <= v;
    });
  }
  if (order) { const k = col(order), s = /desc/i.test(dir ?? '') ? -1 : 1; rows.sort((a, b) => (a[k] > b[k] ? s : a[k] < b[k] ? -s : 0)); }
  if (limit) rows = rows.slice(0, Number(limit));
  if (/^count\(\*\)$/i.test(cols.trim())) return [{ count: rows.length }];
  if (cols.trim() === '*') return rows;
  const keys = cols.split(',').map(col);
  return rows.map(r => Object.fromEntries(keys.map(k => [k, r[k]])));
}

/* ---- grid path search ---- */
export type Algo = 'BFS' | 'DFS' | 'A*';
export function findPath(w: number, h: number, walls: Set<number>, start: number, goal: number, algo: Algo) {
  const open = [start], from = new Map<number, number>(), cost = new Map([[start, 0]]), visited: number[] = [], seen = new Set<number>();
  const dist = (a: number) => Math.abs((a % w) - (goal % w)) + Math.abs(Math.floor(a / w) - Math.floor(goal / w));
  while (open.length) {
    if (algo === 'A*') open.sort((a, b) => cost.get(a)! + dist(a) - cost.get(b)! - dist(b));
    const cur = algo === 'DFS' ? open.pop()! : open.shift()!;
    if (seen.has(cur)) continue;
    seen.add(cur); visited.push(cur);
    if (cur === goal) break;
    const x = cur % w, y = Math.floor(cur / w);
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const nx = x + dx, ny = y + dy, n = ny * w + nx;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || walls.has(n) || seen.has(n)) continue;
      const c = cost.get(cur)! + 1;
      if (algo === 'DFS' || !cost.has(n) || c < cost.get(n)!) { cost.set(n, c); from.set(n, cur); open.push(n); }
    }
  }
  const path: number[] = [];
  if (seen.has(goal)) for (let n: number | undefined = goal; n !== undefined; n = n === start ? undefined : from.get(n)) path.unshift(n);
  return { visited, path };
}

/* ---- statistics ---- */
export type Pt = [number, number];
export function kmeansStep(points: Pt[], centres: Pt[]) {
  const assign = points.map(p => centres.reduce((best, c, i) => (Math.hypot(p[0] - c[0], p[1] - c[1]) < Math.hypot(p[0] - centres[best][0], p[1] - centres[best][1]) ? i : best), 0));
  const next = centres.map((c, i): Pt => {
    const g = points.filter((_, k) => assign[k] === i);
    return g.length ? [g.reduce((s, p) => s + p[0], 0) / g.length, g.reduce((s, p) => s + p[1], 0) / g.length] : c;
  });
  return { assign, centres: next };
}

/** Least squares polynomial fit via the normal equations with a tiny ridge term. x should be in [-1, 1]. */
export function polyfit(points: Pt[], degree: number): number[] {
  const n = degree + 1;
  const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => points.reduce((s, [x]) => s + x ** (i + j), i === j ? 1e-9 : 0)));
  const b = Array.from({ length: n }, (_, i) => points.reduce((s, [x, y]) => s + y * x ** i, 0));
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
  }
  const x = Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) x[r] = (b[r] - A[r].slice(r + 1).reduce((s, a, k) => s + a * x[r + 1 + k], 0)) / A[r][r];
  return x;
}
export const polyval = (c: number[], x: number) => c.reduce((s, a, i) => s + a * x ** i, 0);
export const mse = (points: Pt[], c: number[]) => points.reduce((s, [x, y]) => s + (polyval(c, x) - y) ** 2, 0) / (points.length || 1);

export function confusion(items: { score: number; y: number }[], t: number) {
  const c = { tp: 0, fp: 0, tn: 0, fn: 0 };
  for (const { score, y } of items) c[score >= t ? (y ? 'tp' : 'fp') : (y ? 'fn' : 'tn')]++;
  return { ...c, accuracy: (c.tp + c.tn) / items.length, precision: c.tp + c.fp ? c.tp / (c.tp + c.fp) : 0, recall: c.tp + c.fn ? c.tp / (c.tp + c.fn) : 0 };
}

export function softmax(v: number[]) {
  const m = Math.max(...v), e = v.map(x => Math.exp(x - m)), s = e.reduce((a, b) => a + b, 0);
  return e.map(x => x / s);
}
