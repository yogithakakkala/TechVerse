import { useEffect, useRef, useState } from 'react';

const examples: Record<string, string> = {
  'A neuron': `const x = [1, 0.5], w = [0.8, -0.4], b = 0.1;
const z = x.reduce((s, v, i) => s + v * w[i], b);
console.log('z =', z.toFixed(3));
console.log('sigmoid =', (1 / (1 + Math.exp(-z))).toFixed(3));`,
  'Gradient descent': `let w = 0;
for (let step = 1; step <= 10; step++) {
  const grad = 2 * (w - 3);      // loss = (w - 3)^2
  w -= 0.2 * grad;
  console.log(step, w.toFixed(4));
}`,
  'Cosine similarity': `const cos = (a, b) => {
  const dot = a.reduce((s, v, i) => s + v * b[i], 0);
  return dot / (Math.hypot(...a) * Math.hypot(...b));
};
console.log(cos([1, 2], [2, 4]), cos([1, 0], [0, 1]));`,
  'Binary search': `const data = [2, 5, 8, 12, 16, 23, 38];
let lo = 0, hi = data.length - 1;
while (lo <= hi) {
  const mid = (lo + hi) >> 1;
  console.log('check', data[mid]);
  if (data[mid] === 23) break;
  data[mid] < 23 ? lo = mid + 1 : hi = mid - 1;
}`,
};

// Runs the code in a separate worker thread with no access to the page, stopped after 3 seconds.
const prelude = `const console = { log: (...a) => postMessage(a.map(v => typeof v === 'object' ? JSON.stringify(v) : String(v)).join(' ')) };\n`;

export function CodeRunner() {
  const [code, setCode] = useState(examples['A neuron']);
  const [out, setOut] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  const run = () => {
    stop.current(); setOut([]); setBusy(true);
    const url = URL.createObjectURL(new Blob([prelude + code + '\n;postMessage(null);'], { type: 'text/javascript' }));
    let worker: Worker;
    try { worker = new Worker(url); } catch { setOut(['This browser does not allow running code here.']); setBusy(false); return; }
    let lines = 0;
    const end = (msg?: string) => { clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url); setBusy(false); if (msg) setOut(o => [...o, msg]); };
    const timer = setTimeout(() => end('Stopped after 3 seconds. Is there an endless loop?'), 3000);
    stop.current = () => end();
    worker.onmessage = e => { if (e.data === null) return end(); if (++lines > 200) return end('Output limit reached.'); setOut(o => [...o, e.data]); };
    worker.onerror = e => end(`Error: ${e.message || 'could not run this code'}`);
  };
  return (
    <div className="card space-y-3">
      <div className="flex flex-wrap gap-2">{Object.keys(examples).map(n => <button key={n} className="chip" onClick={() => { setCode(examples[n]); setOut([]); }}>{n}</button>)}</div>
      <textarea id="code-src" className="field mono py-2 text-xs leading-5" rows={10} value={code} onChange={e => setCode(e.target.value)} spellCheck={false} autoCapitalize="off" aria-label="JavaScript code" />
      <button className="btn btn-primary" onClick={run} disabled={busy}>{busy ? 'Running…' : '▶ Run JavaScript'}</button>
      <pre className="mono min-h-16 overflow-x-auto rounded bg-raise p-3 text-xs" role="status">{out.join('\n') || (busy ? '' : 'Output appears here.')}</pre>
    </div>
  );
}
