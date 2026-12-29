import { useMemo, useState } from 'react';
import { corpus, learnMerges, rank, softmax, tokenize } from '../engine/sims';
import { Chips, Slider, fmt } from '../ui/controls';

export function TokenizerLab() {
  const [text, setText] = useState('Learners are learning tokenization.');
  const [n, setN] = useState(40);
  const merges = useMemo(() => learnMerges(corpus, n), [n]);
  const tokens = tokenize(text, merges);
  const vocab = [...new Set([...tokens])];
  return (
    <div className="card space-y-3">
      <textarea id="tok-text" className="field py-2" rows={3} value={text} onChange={e => setText(e.target.value)} aria-label="Text to tokenize" />
      <Slider label="Merges learned" value={n} min={0} max={80} step={1} onChange={setN} />
      <div className="flex flex-wrap gap-1" aria-label="Tokens">{tokens.map((t, i) => <span key={i} className="mono rounded border border-line px-2 py-1 text-sm" style={{ background: i % 2 ? 'var(--color-raise)' : 'transparent' }}>{t}</span>)}</div>
      <p className="mono text-sm" role="status">{[...text].length} characters → {tokens.length} tokens</p>
      <p className="mono break-words text-xs text-mute">ids: {tokens.map(t => vocab.indexOf(t) + 1).join(', ')}</p>
      <p className="text-xs text-mute">The merge rules are really learned (byte-pair style) from one tiny sample paragraph, lowercased. Ids here are local to your text. Production tokenizers have vocabularies of tens of thousands or more.</p>
    </div>
  );
}

const notes = [
  'Employees get 24 days of paid leave each calendar year.',
  'Remote work is allowed up to three days a week with manager approval.',
  'Expense claims must be submitted within 30 days with receipts.',
  'The office is open from 8 am to 8 pm on weekdays.',
  'New laptops are replaced every four years.',
  'Parental leave is 26 weeks for the primary caregiver.',
];
export function RagLab() {
  const [docs, setDocs] = useState(notes.join('\n'));
  const [q, setQ] = useState('How many days can I work remotely?');
  const [k, setK] = useState(2);
  const [stage, setStage] = useState(0);
  const list = docs.split('\n').filter(Boolean);
  const hits = rank(q, list).slice(0, k).filter(h => h.score > 0.08);
  const names = ['Question', 'Embed', 'Search', 'Retrieve', 'Build prompt', 'Answer'];
  const prompt = `Answer using only these notes. If they do not say, reply "I don't know".\n${hits.map((h, i) => `[${i + 1}] ${h.text}`).join('\n') || '(nothing relevant found)'}\nQuestion: ${q}`;
  return (
    <div className="space-y-3">
      <div className="card space-y-3">
        <label className="block text-sm text-mute">Knowledge base, one note per line<textarea id="rag-docs" className="field mt-1 py-2 text-sm" rows={6} value={docs} onChange={e => { setDocs(e.target.value); setStage(0); }} /></label>
        <label className="block text-sm text-mute">Question<input id="rag-q" className="field mt-1" value={q} onChange={e => { setQ(e.target.value); setStage(0); }} /></label>
        <Slider label="Notes to retrieve (k)" value={k} min={1} max={4} step={1} onChange={setK} />
        <div className="flex flex-wrap gap-2"><button className="btn btn-primary" onClick={() => setStage(s => (s >= 5 ? 1 : s + 1))}>{stage === 0 ? 'Start pipeline' : stage >= 5 ? 'Run again' : `Next: ${names[stage + 1] ?? 'Answer'}`}</button></div>
        <div className="flex flex-wrap items-center gap-1 text-xs">{names.map((n, i) => <span key={n} className={`rounded-full border px-2 py-1 ${i <= stage && stage > 0 ? 'border-cyan text-cyan' : 'border-line text-mute'}`}>{n}</span>)}</div>
      </div>
      {stage >= 1 && <div className="card"><b>Embed</b><p className="text-sm text-mute">The question becomes a vector. This lab uses TF-IDF word weights, a simple stand-in for a neural embedding, so it matches words rather than meaning.</p></div>}
      {stage >= 2 && <div className="card space-y-1"><b>Search scores</b>{rank(q, list).map(h => <div key={h.i} className="flex gap-2 text-sm"><span className="mono shrink-0 text-cyan">{fmt(h.score)}</span><span className={stage >= 3 && hits.some(x => x.i === h.i) ? '' : 'text-mute'}>{h.text}</span></div>)}</div>}
      {stage >= 4 && <div className="card"><b>Prompt sent to the model</b><pre className="mono whitespace-pre-wrap text-xs">{prompt}</pre></div>}
      {stage >= 5 && <div className="card !border-cyan" role="status"><b>Answer (simulated)</b><p>{hits[0] ? `${hits[0].text} [1]` : "I don't know. The notes do not cover this."}</p><p className="text-xs text-mute">No language model runs here. The top note is quoted to show where a grounded answer would come from.</p></div>}
    </div>
  );
}

const space: [string, number, number, number][] = [ // word, x = animal..machine, y = small..large, colour
  ['cat', 1.5, 2.5, 0], ['dog', 2, 3.4, 0], ['horse', 2.6, 7, 0], ['mouse', 1.6, 1, 0], ['elephant', 1.2, 9, 0],
  ['car', 8, 6, 1], ['truck', 8.6, 8, 1], ['bicycle', 7.4, 3.6, 1], ['drone', 8.8, 1.8, 1], ['ship', 9, 9.2, 1],
];
export function VectorLab() {
  const [q, setQ] = useState([2, 3]);
  const [metric, setMetric] = useState('cosine');
  const score = (x: number, y: number) => metric === 'cosine' ? (x * q[0] + y * q[1]) / (Math.hypot(x, y) * Math.hypot(...q)) : -Math.hypot(x - q[0], y - q[1]);
  const top = [...space].sort((a, b) => score(b[1], b[2]) - score(a[1], a[2])).slice(0, 3);
  return (
    <div className="card space-y-3">
      <svg viewBox="0 0 320 320" className="mx-auto block w-full max-w-sm" role="img" aria-label={`Nearest words: ${top.map(t => t[0]).join(', ')}`}>
        <path d="M10 10V310H310" fill="none" stroke="var(--color-line)" />
        {metric === 'cosine' && <line x1="10" y1="310" x2={10 + q[0] * 30} y2={310 - q[1] * 30} stroke="var(--color-violet)" />}
        {top.map(t => <line key={t[0]} x1={10 + q[0] * 30} y1={310 - q[1] * 30} x2={10 + t[1] * 30} y2={310 - t[2] * 30} stroke="var(--color-cyan)" strokeDasharray="4" />)}
        {space.map(([w, x, y, c]) => <g key={w}><circle cx={10 + x * 30} cy={310 - y * 30} r="5" fill={c ? 'var(--color-warm)' : 'var(--color-blue)'} /><text x={17 + x * 30} y={314 - y * 30} fontSize="11" fill="var(--color-ink)">{w}</text></g>)}
        <circle cx={10 + q[0] * 30} cy={310 - q[1] * 30} r="8" fill="var(--color-violet)" />
      </svg>
      <Slider label="Query: animal ↔ machine" value={q[0]} min={0.5} max={9.5} onChange={v => setQ([v, q[1]])} />
      <Slider label="Query: small ↔ large" value={q[1]} min={0.5} max={9.5} onChange={v => setQ([q[0], v])} />
      <Chips label="Similarity measure" value={metric} onChange={setMetric} options={[{ v: 'cosine', label: 'Cosine (angle)' }, { v: 'distance', label: 'Euclidean distance' }]} />
      <p className="text-sm" role="status">Top 3: <b>{top.map(t => t[0]).join(', ')}</b></p>
      <p className="text-xs text-mute">Hand-placed 2D points for teaching. Real embeddings are learned and have hundreds or thousands of dimensions. Switch measures to see that they can disagree.</p>
    </div>
  );
}

const sentence = ['The', 'cat', 'drank', 'milk', 'because', 'it', 'was', 'hungry'];
// made-up 4D features: [animal, drink, action, state]
const feats = [[0, 0, 0, 0], [3, 0, 0, 0.5], [0.5, 1, 2, 0], [0, 3, 0, 0], [0, 0, 0.3, 0.3], [2.6, 0.4, 0, 0.6], [0, 0, 0.5, 1], [1.5, 0, 0, 3]];
export function AttentionLab() {
  const [w, setW] = useState(5);
  const [sharp, setSharp] = useState(1);
  const weights = softmax(feats.map(f => (sharp * f.reduce((s, v, i) => s + v * feats[w][i], 0)) / 2));
  return (
    <div className="card space-y-3">
      <p className="text-sm text-mute">Pick a word. Bars show how much it draws from each word.</p>
      <Chips label="Word" value={w} onChange={setW} options={sentence.map((s, i) => ({ v: i, label: s }))} />
      {sentence.map((s, i) => <div key={i} className="flex items-center gap-2 text-sm"><span className="w-16 shrink-0">{s}</span><div className="h-4 flex-1 rounded bg-raise"><div className="h-full rounded bg-violet" style={{ width: `${weights[i] * 100}%` }} /></div><span className="mono w-10 text-right text-xs">{Math.round(weights[i] * 100)}%</span></div>)}
      <Slider label="Sharpness" value={sharp} min={0} max={2} onChange={setSharp} />
      <p className="text-xs text-mute">Simulation: the vectors are hand-written so the pattern is readable, and queries, keys and values are the same vector. A real model learns separate projections for each.</p>
    </div>
  );
}

const tools = {
  calculator: (q: string) => { const m = q.match(/(-?[\d.]+)\s*([-+*/x])\s*(-?[\d.]+)/); if (!m) return 'error: no sum found'; const a = +m[1], b = +m[3]; return String(m[2] === '+' ? a + b : m[2] === '-' ? a - b : m[2] === '/' ? a / b : a * b); },
  weather: (q: string) => { const city = ['pune', 'delhi', 'mumbai'].find(c => q.toLowerCase().includes(c)); return city ? { pune: '24 °C, clear', delhi: '18 °C, haze', mumbai: '29 °C, humid' }[city]! : 'error: unknown city (try Pune, Delhi or Mumbai)'; },
  notes: (q: string) => rank(q, notes)[0].score > 0.08 ? rank(q, notes)[0].text : 'error: nothing found',
};
export function AgentLab() {
  const [goal, setGoal] = useState('What is the weather in Pune?');
  const [off, setOff] = useState<string[]>([]);
  const [shown, setShown] = useState(0);
  const want = /weather|temperature/i.test(goal) ? 'weather' : /\d\s*[-+*/x]\s*\d/.test(goal) ? 'calculator' : 'notes';
  const available = !off.includes(want);
  const result = available ? tools[want](goal) : '';
  const trace = [
    ['Goal', goal],
    ['Plan', want === 'calculator' ? 'This needs exact arithmetic.' : want === 'weather' ? 'This needs live data.' : 'This needs a company note.'],
    ['Tool selection', available ? `${want}(${JSON.stringify(goal)})` : `The ${want} tool is disabled. No suitable tool.`],
    ...(available ? [['Tool execution', `running ${want}…`], ['Observation', result]] : []),
    ['Final response', !available ? 'I cannot complete this with the tools I have.' : result.startsWith('error') ? `The tool failed: ${result.slice(7)}` : `Result: ${result}`],
  ];
  const reset = (g: string) => { setGoal(g); setShown(0); };
  return (
    <div className="card space-y-3">
      <input id="agent-goal" className="field" value={goal} onChange={e => reset(e.target.value)} aria-label="Goal for the agent" />
      <div className="flex flex-wrap gap-2">{['What is the weather in Pune?', 'What is 48 * 17?', 'How long is parental leave?'].map(e => <button key={e} className="chip" onClick={() => reset(e)}>{e}</button>)}</div>
      <p className="text-sm text-mute">Tools available (tap to disable):</p>
      <div className="flex flex-wrap gap-2">{Object.keys(tools).map(t => <button key={t} className={`chip ${off.includes(t) ? 'line-through' : 'chip-on'}`} aria-pressed={!off.includes(t)} onClick={() => { setOff(o => o.includes(t) ? o.filter(x => x !== t) : [...o, t]); setShown(0); }}>{t}</button>)}</div>
      <div className="flex gap-2"><button className="btn btn-primary" onClick={() => setShown(s => s + 1)} disabled={shown >= trace.length}>Next step</button><button className="btn" onClick={() => setShown(0)}>Reset</button></div>
      <ol className="space-y-2" aria-live="polite">{trace.slice(0, shown).map(([t, d]) => <li key={t} className="rounded-lg bg-raise p-3"><b className="text-cyan">{t}</b><p className="mono break-words text-xs">{d}</p></li>)}</ol>
      <p className="text-xs text-mute">Simulation: simple rules stand in for the model's decisions, and the weather values are fixed sample data.</p>
    </div>
  );
}
