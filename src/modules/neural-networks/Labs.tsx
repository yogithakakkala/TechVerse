import { useEffect, useMemo, useState } from 'react';
import { accuracy, forward, loss, randomNetwork, trainStep, truthTable, type Activation, type Network, type Sample } from '../../engine/network';
import { curve, curveSlope, descend } from '../../engine/descent';
import { Chips, Slider, fmt } from '../../ui/controls';
import { NetworkGraph } from '../../visuals/NetworkGraph';
import { LinePlot } from '../../visuals/plots';

const curvePoints: [number, number][] = Array.from({ length: 121 }, (_, i) => { const w = -3.6 + i * 0.06; return [w, curve(w)]; });

export function DescentLab({ onDone }: { onDone?: () => void }) {
  const [start, setStart] = useState(3);
  const [rate, setRate] = useState(0.2);
  const [path, setPath] = useState([3]);
  const [auto, setAuto] = useState(false);
  const w = path[path.length - 1];
  const out = Math.abs(w) > 3.6;
  const flat = Math.abs(curveSlope(w)) < 0.01;
  const step = () => setPath(p => [...p, descend(p[p.length - 1], rate)].slice(-30));
  useEffect(() => {
    if (!auto) return;
    if (flat || out) { setAuto(false); return; }
    const id = setTimeout(step, 350);
    return () => clearTimeout(id);
  });
  useEffect(() => { if (flat && path.length > 1 && w < 0) onDone?.(); }, [flat, path.length, w, onDone]);
  const reset = (s = start) => { setPath([s]); setAuto(false); };
  return (
    <div className="card space-y-3">
      <LinePlot label={`Loss curve. Current weight ${fmt(w)}, loss ${fmt(curve(w))}`} xLabel="weight w" yLabel="loss" points={curvePoints} xDomain={[-3.6, 3.6]} yDomain={[0, 4]} marker={out ? undefined : [w, curve(w)]} trail={path.filter(p => Math.abs(p) <= 3.6).map(p => [p, curve(p)])} />
      <p className="mono text-sm" role="status">w = {fmt(w)} · loss = {fmt(curve(w), 3)} · slope = {fmt(curveSlope(w), 3)} · steps = {path.length - 1}</p>
      <p className="text-sm text-mute" role="status">
        {out ? 'The steps overshot and left the chart. The learning rate is too large.' : flat && path.length > 1 ? (w < 0 ? 'You reached the deeper valley.' : 'The slope is near zero, but this is the shallow valley: a local minimum. Try another start or a bigger rate.') : 'Each step: new w = w − rate × slope. Goal: settle in the deeper left valley.'}
      </p>
      <Slider label="Learning rate" value={rate} min={0.05} max={2.5} step={0.05} onChange={setRate} />
      <Slider label="Start weight" value={start} min={-3.5} max={3.5} onChange={v => { setStart(v); reset(v); }} />
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={() => setAuto(a => !a)} disabled={out || flat}>{auto ? 'Pause' : '▶ Descend'}</button>
        <button className="btn" onClick={step} disabled={out}>One step</button>
        <button className="btn" onClick={() => reset()}>Reset</button>
      </div>
    </div>
  );
}

const datasets: Record<string, Sample[]> = {
  AND: truthTable((a, b) => a & b), OR: truthTable((a, b) => a | b), XOR: truthTable((a, b) => a ^ b),
  Circle: Array.from({ length: 49 }, (_, i) => { const x = [(i % 7) / 6, Math.floor(i / 7) / 6]; return { x, y: Math.hypot(x[0] - 0.5, x[1] - 0.5) < 0.34 ? 1 : 0 }; }),
};

function DecisionMap({ net, data }: { net: Network; data: Sample[] }) {
  const N = 20;
  return (
    <svg viewBox="-8 -8 216 216" className="mx-auto block w-full max-w-64" role="img" aria-label="Network output across the input square, with data points">
      {Array.from({ length: N * N }, (_, i) => {
        const c = i % N, r = Math.floor(i / N);
        const p = forward(net, [(c + 0.5) / N, 1 - (r + 0.5) / N]).a.at(-1)![0];
        return <rect key={i} x={c * 10} y={r * 10} width="10.3" height="10.3" fill={p >= 0.5 ? 'var(--color-blue)' : 'var(--color-warm)'} opacity={0.1 + Math.abs(p - 0.5)} />;
      })}
      {data.map((s, i) => <circle key={i} cx={s.x[0] * 200} cy={200 - s.x[1] * 200} r="6" fill={s.y ? 'var(--color-blue)' : 'var(--color-warm)'} stroke="var(--color-ink)" strokeWidth="2" />)}
    </svg>
  );
}

export function TrainLab({ onDone }: { onDone?: () => void }) {
  const [name, setName] = useState('XOR');
  const [hidden, setHidden] = useState(4);
  const [fn, setFn] = useState<Activation>('tanh');
  const [rate, setRate] = useState(0.5);
  const [seed, setSeed] = useState(3);
  const make = () => randomNetwork(hidden ? [2, hidden, 1] : [2, 1], fn, seed);
  const [state, setState] = useState(() => ({ net: make(), epoch: 0, history: [loss(make(), datasets.XOR)] }));
  const [running, setRunning] = useState(false);
  const data = datasets[name];
  const restart = () => { setRunning(false); setState({ net: make(), epoch: 0, history: [loss(make(), data)] }); };
  useEffect(restart, [name, hidden, fn, seed]);
  const train = (n: number) => setState(s => {
    let net = s.net;
    for (let i = 0; i < n; i++) net = trainStep(net, data, rate);
    return { net, epoch: s.epoch + n, history: [...s.history, loss(net, data)] };
  });
  useEffect(() => {
    if (!running) return;
    if (state.epoch >= 4000) { setRunning(false); return; }
    const id = setTimeout(() => train(20), 60);
    return () => clearTimeout(id);
  });
  const acc = accuracy(state.net, data);
  const now = state.history[state.history.length - 1];
  useEffect(() => { if (name === 'XOR' && acc === 1 && state.epoch > 0) onDone?.(); }, [name, acc, state.epoch, onDone]);
  const trace = useMemo(() => forward(state.net, [1, 0]), [state.net]);
  const h: [number, number][] = state.history.map((v, i) => [i * (state.epoch / Math.max(1, state.history.length - 1)), v]);
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="card space-y-3">
        <p className="text-sm text-mute">A real training run in your browser: full-batch gradient descent with backpropagation on cross-entropy loss.</p>
        <Chips label="Dataset" value={name} onChange={setName} options={Object.keys(datasets).map(v => ({ v, label: v }))} />
        <Chips label="Hidden neurons" value={hidden} onChange={setHidden} options={[0, 2, 4, 6].map(v => ({ v, label: v ? `${v} hidden` : 'no hidden layer' }))} />
        <Chips label="Activation" value={fn} onChange={setFn} options={(['tanh', 'sigmoid', 'relu'] as const).map(v => ({ v, label: v }))} />
        <Slider label="Learning rate" value={rate} min={0.05} max={3} step={0.05} onChange={setRate} />
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" onClick={() => setRunning(r => !r)} disabled={state.epoch >= 4000}>{running ? 'Pause' : '▶ Train'}</button>
          <button className="btn" onClick={() => train(1)}>1 epoch</button>
          <button className="btn" onClick={() => setSeed(s => s + 1)}>New weights</button>
          <button className="btn" onClick={restart}>Reset</button>
        </div>
        <p className="mono text-sm" role="status">epoch {state.epoch} · loss {fmt(now, 3)} · accuracy {Math.round(acc * 100)}%</p>
        <LinePlot label={`Training loss, now ${fmt(now, 3)}`} xLabel="epoch" yLabel="loss" points={h} xDomain={[0, Math.max(100, state.epoch)]} yDomain={[0, 1]} />
      </div>
      <div className="card space-y-3">
        <h3 className="font-bold">What the network believes</h3>
        <DecisionMap net={state.net} data={data} />
        <p className="text-xs text-mute">x1 runs left to right, x2 bottom to top. Blue means the output is at least 0.5. Dots are training examples.</p>
        <NetworkGraph net={state.net} trace={trace} reveal={state.net.sizes.length - 1} />
        <p className="text-xs text-mute">Neuron values shown for input x1 = 1, x2 = 0.</p>
      </div>
    </div>
  );
}
