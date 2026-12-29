import { useState } from 'react';
import { confusion, findPath, kmeansStep, mse, polyfit, polyval, type Algo, type Pt } from '../engine/sims';
import { Chips, Slider, fmt } from '../ui/controls';

const sx = (x: number) => 160 + x * 145, sy = (y: number) => 110 - y * 65;
const rand = (() => { let s = 11; return () => ((s = (s * 48271) % 2147483647) / 2147483647); })();
const truth = (x: number) => Math.sin(2.6 * x) * 0.8;
const sample = (n: number): Pt[] => Array.from({ length: n }, (_, i) => { const x = -1 + (2 * (i + 0.5)) / n; return [x, truth(x) + (rand() - 0.5) * 0.5]; });
const train = sample(12), test = sample(9);

export function FitLab({ start = 1 }: { start?: number }) {
  const [deg, setDeg] = useState(start);
  const [extra, setExtra] = useState<Pt[]>([]);
  const data = [...train, ...extra];
  const c = polyfit(data, deg);
  const path = Array.from({ length: 101 }, (_, i) => { const x = -1 + i / 50; return `${i ? 'L' : 'M'}${sx(x)} ${sy(Math.max(-1.6, Math.min(1.6, polyval(c, x))))}`; }).join('');
  return (
    <div className="card space-y-3">
      <svg viewBox="0 0 320 220" className="w-full max-w-md mx-auto block cursor-crosshair rounded-lg bg-raise" role="img" aria-label="Data points and fitted curve. Tap to add a training point."
        onClick={e => { const r = e.currentTarget.getBoundingClientRect(); const px = ((e.clientX - r.left) / r.width) * 320, py = ((e.clientY - r.top) / r.height) * 220; setExtra(p => [...p, [(px - 160) / 145, (110 - py) / 65]]); }}>
        <path d={path} fill="none" stroke="var(--color-violet)" strokeWidth="2.5" />
        {data.map((p, i) => <circle key={i} cx={sx(p[0])} cy={sy(p[1])} r="4.5" fill="var(--color-cyan)" />)}
        {test.map((p, i) => <circle key={i} cx={sx(p[0])} cy={sy(p[1])} r="4" fill="none" stroke="var(--color-warm)" strokeWidth="2" />)}
      </svg>
      <p className="text-xs text-mute">Filled: training points (tap to add one). Rings: test points the fit never sees.</p>
      <Slider label="Polynomial degree (model complexity)" value={deg} min={0} max={11} step={1} onChange={setDeg} />
      <p className="mono text-sm" role="status">train error {fmt(mse(data, c), 3)} · test error {fmt(mse(test, c), 3)}</p>
      {deg === 1 && <p className="mono text-xs text-mute">y = {fmt(c[1])}·x + {fmt(c[0])}</p>}
      <p className="text-sm text-mute">Degree 0 to 1 underfits this wavy data. Very high degrees chase noise: training error keeps falling while test error can rise.</p>
      <button className="btn" onClick={() => setExtra([])}>Remove added points</button>
    </div>
  );
}

const blobs: Pt[] = [[-0.6, 0.6], [0.6, 0.5], [0, -0.7]].flatMap(([cx, cy]) => Array.from({ length: 14 }, (): Pt => [cx + (rand() - 0.5) * 0.55, cy + (rand() - 0.5) * 0.8]));
const colours = ['var(--color-blue)', 'var(--color-warm)', 'var(--color-good)', 'var(--color-violet)', 'var(--color-cyan)'];
export function KMeansLab() {
  const [k, setK] = useState(3);
  const init = (n: number, shift = 0) => ({ centres: Array.from({ length: n }, (_, i) => blobs[(i * 3 + shift) % blobs.length]), assign: [] as number[], n: 0, moved: true });
  const [s, setS] = useState(() => init(3));
  const [seed, setSeed] = useState(0);
  const step = () => { const r = kmeansStep(blobs, s.centres); setS({ ...r, n: s.n + 1, moved: r.assign.join() !== s.assign.join() }); };
  return (
    <div className="card space-y-3">
      <svg viewBox="0 0 320 220" className="w-full max-w-md mx-auto block rounded-lg bg-raise" role="img" aria-label={`K-means with ${k} clusters after ${s.n} iterations`}>
        {blobs.map((p, i) => <circle key={i} cx={sx(p[0])} cy={sy(p[1])} r="4" fill={s.assign.length ? colours[s.assign[i]] : 'var(--color-mute)'} />)}
        {s.centres.map((p, i) => <path key={i} d={`M${sx(p[0]) - 8} ${sy(p[1]) - 8}l16 16m0-16l-16 16`} stroke={colours[i]} strokeWidth="4" />)}
      </svg>
      <Slider label="k (number of clusters)" value={k} min={2} max={5} step={1} onChange={v => { setK(v); setS(init(v, seed)); }} />
      <div className="flex flex-wrap gap-2"><button className="btn btn-primary" onClick={step} disabled={!s.moved}>Assign and move centres</button><button className="btn" onClick={() => { setSeed(seed + 5); setS(init(k, seed + 5)); }}>New starting centres</button></div>
      <p className="mono text-sm" role="status">iteration {s.n}{!s.moved ? ' · converged' : ''}</p>
    </div>
  );
}

const scored = [[0.95, 1], [0.9, 1], [0.85, 1], [0.8, 0], [0.74, 1], [0.66, 1], [0.6, 0], [0.55, 1], [0.48, 0], [0.42, 1], [0.35, 0], [0.3, 0], [0.22, 0], [0.18, 1], [0.1, 0], [0.05, 0]].map(([score, y]) => ({ score, y }));
export function MetricsLab() {
  const [t, setT] = useState(0.5);
  const c = confusion(scored, t);
  return (
    <div className="card space-y-3">
      <p className="text-sm text-mute">A spam filter scored 16 messages. Messages at or above the threshold are flagged.</p>
      <div className="flex flex-wrap gap-1">{scored.map((s, i) => <span key={i} className={`mono rounded border px-2 py-1 text-xs ${s.score >= t ? 'bg-raise border-cyan' : 'border-line'}`}>{s.y ? 'spam' : 'ok'} {s.score}</span>)}</div>
      <Slider label="Threshold" value={t} min={0} max={1} step={0.05} onChange={setT} />
      <div className="grid grid-cols-2 gap-2 text-center text-sm">{[['Spam caught (TP)', c.tp], ['Good flagged (FP)', c.fp], ['Spam missed (FN)', c.fn], ['Good kept (TN)', c.tn]].map(([l, v]) => <div key={l} className="rounded-lg bg-raise p-2">{l}<b className="mono block text-lg">{v}</b></div>)}</div>
      <p className="mono text-sm" role="status">accuracy {fmt(c.accuracy)} · precision {fmt(c.precision)} · recall {fmt(c.recall)}</p>
    </div>
  );
}

export function ScalingLab() {
  const [text, setText] = useState('12, 15, 14, 10, 95');
  const xs = text.split(',').map(s => Number(s.trim())).filter((v, i) => Number.isFinite(v) && text.split(',')[i].trim() !== '');
  const min = Math.min(...xs), max = Math.max(...xs), mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length);
  return (
    <div className="card space-y-3">
      <input id="scale-values" className="field mono" value={text} onChange={e => setText(e.target.value)} aria-label="Comma separated numbers" />
      {xs.length < 2 ? <p className="text-warm">Enter at least two numbers.</p> : <>
        <div className="overflow-x-auto"><table className="mono w-full text-sm"><thead><tr className="text-left text-mute"><th>value</th><th>min-max (0..1)</th><th>z-score</th></tr></thead><tbody>{xs.map((v, i) => <tr key={i} className="border-t border-line"><td className="py-1">{v}</td><td>{fmt(max === min ? 0 : (v - min) / (max - min))}</td><td>{fmt(sd ? (v - mean) / sd : 0)}</td></tr>)}</tbody></table></div>
        <p className="mono text-xs text-mute">min {min} · max {max} · mean {fmt(mean)} · std {fmt(sd)}</p></>}
      <p className="text-sm text-mute">Change the last value to 1000 and watch min-max squash everything else toward 0. In real projects, compute these statistics on training data only.</p>
    </div>
  );
}

const W = 14, H = 10;
export function SearchLab() {
  const [algo, setAlgo] = useState<Algo>('BFS');
  const [walls, setWalls] = useState(() => new Set([2, 3, 4, 5, 6, 7].map(y => y * W + 7)));
  const startCell = 4 * W + 1, goal = 4 * W + 12;
  const r = findPath(W, H, walls, startCell, goal, algo);
  const [shown, setShown] = useState(true);
  return (
    <div className="card space-y-3">
      <Chips label="Algorithm" value={algo} onChange={setAlgo} options={(['BFS', 'DFS', 'A*'] as const).map(v => ({ v, label: v }))} />
      <div className="grid gap-px" style={{ gridTemplateColumns: `repeat(${W}, minmax(0, 1fr))` }}>
        {Array.from({ length: W * H }, (_, i) => {
          const bg = i === startCell ? 'bg-good' : i === goal ? 'bg-warm' : walls.has(i) ? 'bg-ink' : shown && r.path.includes(i) ? 'bg-cyan' : shown && r.visited.includes(i) ? 'bg-violet/40' : 'bg-raise';
          return <button key={i} aria-label={`Row ${Math.floor(i / W) + 1} column ${(i % W) + 1}${walls.has(i) ? ', wall' : ''}`} className={`aspect-square cursor-pointer rounded-sm ${bg}`} onClick={() => { if (i === startCell || i === goal) return; const n = new Set(walls); if (!n.delete(i)) n.add(i); setWalls(n); }} />;
        })}
      </div>
      <p className="mono text-sm" role="status">{r.path.length ? `explored ${r.visited.length} cells · path ${r.path.length - 1} moves` : 'No path: the goal is walled off.'}</p>
      <div className="flex gap-2"><button className="btn" onClick={() => setShown(s => !s)}>{shown ? 'Hide' : 'Show'} search</button><button className="btn" onClick={() => setWalls(new Set())}>Clear walls</button></div>
      <p className="text-sm text-mute">Tap cells to add walls. BFS and A* give shortest paths here; DFS often does not. A* usually explores fewer cells by estimating distance to the goal.</p>
    </div>
  );
}

const shapes: Record<string, number[]> = {
  'Vertical edges': [-1, 0, 1, -2, 0, 2, -1, 0, 1], 'Horizontal edges': [-1, -2, -1, 0, 0, 0, 1, 2, 1], Blur: Array(9).fill(1 / 9), Sharpen: [0, -1, 0, -1, 5, -1, 0, -1, 0],
};
export function ConvLab() {
  const [img, setImg] = useState<number[]>(() => Array.from({ length: 64 }, (_, i) => (i % 8 >= 2 && i % 8 <= 4 && i > 8 && i < 56 ? 1 : 0)));
  const [name, setName] = useState('Vertical edges');
  const k = shapes[name];
  const out = Array.from({ length: 36 }, (_, i) => { const x = i % 6, y = Math.floor(i / 6); return k.reduce((s, w, j) => s + w * img[(y + Math.floor(j / 3)) * 8 + x + (j % 3)], 0); });
  return (
    <div className="card space-y-3">
      <Chips label="Filter" value={name} onChange={setName} options={Object.keys(shapes).map(v => ({ v, label: v }))} />
      <div className="grid grid-cols-2 gap-3">
        <div><p className="mb-1 text-xs text-mute">Image (tap to paint)</p><div className="grid grid-cols-8 gap-px">{img.map((v, i) => <button key={i} aria-label={`Pixel ${i + 1} ${v ? 'on' : 'off'}`} className={`aspect-square cursor-pointer ${v ? 'bg-ink' : 'bg-raise'}`} onClick={() => setImg(img.map((o, n) => (n === i ? 1 - o : o)))} />)}</div></div>
        <div><p className="mb-1 text-xs text-mute">Feature map</p><div className="grid grid-cols-6 gap-px">{out.map((v, i) => <span key={i} title={fmt(v)} className="aspect-square bg-raise"><span className="block h-full w-full" style={{ background: v >= 0 ? 'var(--color-cyan)' : 'var(--color-warm)', opacity: Math.min(1, Math.abs(v) / 3) }} /></span>)}</div></div>
      </div>
      <p className="mono text-xs text-mute">kernel: {[0, 3, 6].map(r => k.slice(r, r + 3).map(v => fmt(v, v % 1 ? 2 : 0)).join(' ')).join('  |  ')}</p>
      <p className="text-sm text-mute">Cyan is positive, orange negative. A real CNN learns its filter values during training.</p>
    </div>
  );
}

const facts = ['fever', 'cough', 'sneezing', 'itchy eyes', 'tired'];
export function RulesLab() {
  const [on, setOn] = useState<string[]>(['fever', 'cough']);
  const [rules, setRules] = useState([{ a: 'fever', b: 'cough', then: 'flu-like' }, { a: 'sneezing', b: 'itchy eyes', then: 'allergy-like' }, { a: 'flu-like', b: 'tired', then: 'advise rest' }]);
  const [form, setForm] = useState({ a: 'tired', b: 'tired', then: '' });
  const known = new Set(on); const trace: string[] = [];
  for (let changed = true; changed;) { changed = false; for (const r of rules) if (known.has(r.a) && known.has(r.b) && !known.has(r.then)) { known.add(r.then); trace.push(`IF ${r.a} AND ${r.b} → ${r.then}`); changed = true; } }
  const all = [...facts, ...rules.map(r => r.then)].filter((v, i, a) => a.indexOf(v) === i);
  return (
    <div className="card space-y-3">
      <p className="text-sm text-mute">Choose the facts you observe.</p>
      <div className="flex flex-wrap gap-2">{facts.map(f => <button key={f} className={`chip ${on.includes(f) ? 'chip-on' : ''}`} aria-pressed={on.includes(f)} onClick={() => setOn(o => o.includes(f) ? o.filter(x => x !== f) : [...o, f])}>{f}</button>)}</div>
      <p className="font-medium">Rules that fired (forward chaining)</p>
      <ol className="mono text-xs">{trace.length ? trace.map(t => <li key={t}>{t}</li>) : <li className="text-mute">None.</li>}</ol>
      <p className="font-medium">Add your own rule</p>
      <div className="grid grid-cols-2 gap-2">{(['a', 'b'] as const).map(k => <select key={k} id={`rule-${k}`} className="field" aria-label={`Condition ${k}`} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })}>{all.map(f => <option key={f}>{f}</option>)}</select>)}</div>
      <input id="rule-then" className="field" placeholder="Then conclude…" value={form.then} onChange={e => setForm({ ...form, then: e.target.value })} />
      <div className="flex gap-2"><button className="btn btn-primary" disabled={!form.then.trim()} onClick={() => { setRules([...rules, { ...form, then: form.then.trim() }]); setForm({ ...form, then: '' }); }}>Add rule</button></div>
      <p className="text-xs text-mute">A toy example of how rule engines work. It is not medical advice.</p>
    </div>
  );
}

// 5x5 grid world learned with tabular Q-learning
const GOAL = 24, PIT = 12, moves = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const move = (s: number, a: number) => { const x = Math.max(0, Math.min(4, (s % 5) + moves[a][0])), y = Math.max(0, Math.min(4, Math.floor(s / 5) + moves[a][1])); return y * 5 + x; };
export function QLab() {
  const [state, setState] = useState(() => ({ q: Array.from({ length: 25 }, () => [0, 0, 0, 0]), episodes: 0 }));
  const [eps, setEps] = useState(0.2);
  const run = (n: number) => {
    const q = state.q.map(r => [...r]);
    for (let e = 0; e < n; e++) for (let s = 0, t = 0; t < 100 && s !== GOAL && s !== PIT; t++) {
      const best = Math.max(...q[s]), ties = [0, 1, 2, 3].filter(a => q[s][a] === best);
      const a = Math.random() < eps ? Math.floor(Math.random() * 4) : ties[Math.floor(Math.random() * ties.length)];
      const next = move(s, a), reward = next === GOAL ? 1 : next === PIT ? -1 : -0.02;
      q[s][a] += 0.3 * (reward + (next === GOAL || next === PIT ? 0 : 0.95 * Math.max(...q[next])) - q[s][a]);
      s = next;
    }
    setState({ q, episodes: state.episodes + n });
  };
  return (
    <div className="card space-y-3">
      <div className="mx-auto grid max-w-72 grid-cols-5 gap-1">{state.q.map((r, s) => { const v = Math.max(...r), best = r.indexOf(v); return <span key={s} className="flex aspect-square items-center justify-center rounded text-lg" style={{ background: s === GOAL ? 'var(--color-good)' : s === PIT ? 'var(--color-warm)' : `color-mix(in srgb, var(--color-violet) ${Math.max(0, v) * 80}%, var(--color-raise))` }}>{s === GOAL ? '★' : s === PIT ? '✕' : r.some(x => x !== 0) ? '↑→↓←'[best] : s === 0 ? 'S' : ''}</span>; })}</div>
      <Slider label="Exploration rate (ε)" value={eps} min={0} max={1} step={0.05} onChange={setEps} />
      <div className="flex flex-wrap gap-2"><button className="btn btn-primary" onClick={() => run(1)}>1 episode</button><button className="btn" onClick={() => run(50)}>50 episodes</button><button className="btn" onClick={() => setState({ q: state.q.map(() => [0, 0, 0, 0]), episodes: 0 })}>Reset</button></div>
      <p className="mono text-sm" role="status">{state.episodes} episodes</p>
      <p className="text-sm text-mute">The agent starts top left, gets +1 at the star, −1 at the cross and a small cost per move. Arrows show the best known action.</p>
    </div>
  );
}

const fruit: [number, number][] = [[3, 0], [4, 0], [4.5, 0], [5, 0], [5.5, 1], [6, 0], [6.5, 1], [7, 1], [7.5, 1], [8, 1], [9, 1]];
const gini = (g: [number, number][]) => { if (!g.length) return 0; const p = g.filter(f => f[1]).length / g.length; return 2 * p * (1 - p); };
export function TreeLab() {
  const [t, setT] = useState(4);
  const sides = [fruit.filter(f => f[0] < t), fruit.filter(f => f[0] >= t)];
  const score = (gini(sides[0]) * sides[0].length + gini(sides[1]) * sides[1].length) / fruit.length;
  return (
    <div className="card space-y-3">
      <p className="text-sm text-mute">Pick one question that best separates lemons (L) from oranges (O) by diameter in cm. Sample data.</p>
      <Slider label="Split: diameter < ?" value={t} min={3} max={9} step={0.25} onChange={setT} />
      <div className="grid grid-cols-2 gap-2">{sides.map((g, i) => <div key={i} className="rounded-lg bg-raise p-2"><p className="text-xs text-mute">{i ? 'No' : 'Yes'} → predict {g.filter(f => f[1]).length * 2 > g.length ? 'orange' : 'lemon'}</p><p className="mono text-sm">{g.map((f, k) => <span key={k} className={`mr-1 inline-block ${f[1] ? 'text-warm' : 'text-good'}`}>{f[1] ? 'O' : 'L'}{f[0]}</span>)}</p><p className="mono text-xs">Gini {fmt(gini(g))}</p></div>)}</div>
      <p className="mono text-sm" role="status">weighted impurity {fmt(score, 3)} (lower is better)</p>
      <p className="text-sm text-mute">A tree learner tries many thresholds, keeps the lowest impurity and repeats inside each branch.</p>
    </div>
  );
}
