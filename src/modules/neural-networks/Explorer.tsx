import { useEffect, useState } from 'react';
import { activationOf, forward, randomNetwork, xorByHand, type Network } from '../../engine/network';
import { Slider, fmt } from '../../ui/controls';
import { nodeName } from '../../visuals/NetworkGraph';
import { NodeCanvas, type Edge } from '../../visuals/NodeCanvas';

const starter = (): Network => ({ sizes: [2, 2, 1], hidden: 'sigmoid', output: 'sigmoid', weights: [[[0.8, 0.4], [-0.6, 0.9]], [[1.2, -0.7]]], biases: [[-0.2, 0.1], [0.3]] });
const formula = { sigmoid: '1 / (1 + e^−z)', tanh: 'tanh(z)', relu: 'max(0, z)', step: '1 if z ≥ 0, else 0' } as const;

export function Explorer({ onRun, preset = 'starter' }: { onRun?: () => void; preset?: 'starter' | 'xor' }) {
  const [net, setNet] = useState<Network>(preset === 'xor' ? xorByHand : starter);
  const [x, setX] = useState([1, 0]);
  const [edge, setEdge] = useState<Edge>();
  const [reveal, setReveal] = useState(0);
  const [playing, setPlaying] = useState(false);
  const trace = forward(net, x);
  const last = net.sizes.length - 1;

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => { if (reveal > last) setPlaying(false); else setReveal(reveal + 1); }, reveal === 0 ? 50 : 1100);
    return () => clearTimeout(id);
  }, [playing, reveal, last]);
  useEffect(() => { if (reveal >= last) onRun?.(); }, [reveal, last, onRun]);

  const shown = Math.min(reveal, last);
  const edit = (fn: (n: Network) => void) => setNet(n => { const c = structuredClone(n); fn(c); return c; });
  const load = (n: Network) => { setNet(n); setReveal(0); setPlaying(false); setEdge(undefined); };
  const w = edge ? net.weights[edge.l][edge.j][edge.i] : 0;

  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <p className="text-sm text-mute">Move a slider on any card, or tap a number on a line to change that weight. Then press Run.</p>
        <NodeCanvas net={net} trace={trace} reveal={reveal > last ? last : reveal} x={x} edge={edge} onEdge={setEdge}
          onX={(i, v) => setX(x.map((o, k) => (k === i ? v : o)))} onBias={(l, j, v) => edit(n => { n.biases[l - 1][j] = v; })} onActivation={f => edit(n => { n.hidden = f; })} />
        {edge && <Slider label={`Weight ${nodeName(net.sizes, edge.l, edge.i)} → ${nodeName(net.sizes, edge.l + 1, edge.j)}`} value={w} min={-3} max={3} onChange={v => edit(n => { n.weights[edge.l][edge.j][edge.i] = v; })} />}
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" onClick={() => { setReveal(0); setPlaying(true); }}>▶ Run</button>
          <button className="btn" onClick={() => { setPlaying(false); setReveal(r => Math.min(last, Math.min(r, last) + 1)); }} disabled={shown === last}>Step</button>
          <button className="btn" onClick={() => load(preset === 'xor' ? xorByHand() : starter())}>Reset</button>
        </div>
        <p className="text-sm" role="status">{shown < last ? (shown === 0 ? 'Ready. Press Run or Step.' : `Layer ${shown} is done. The signal moves on.`) : <>Prediction <b className="mono text-cyan">ŷ = {fmt(trace.a[last][0], 3)}</b></>}</p>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-2 font-bold">The maths</h3>
          {shown === 0 && <p className="text-sm text-mute">Each calculation appears here as its layer runs.</p>}
          {Array.from({ length: shown }, (_, k) => k + 1).map(l => net.weights[l - 1].map((row, j) => (
            <div key={`${l}${j}`} className="mono mb-3 overflow-x-auto whitespace-nowrap text-xs leading-6">
              <b className="text-violet">{nodeName(net.sizes, l, j)}</b> z = {row.map((wt, i) => `(${fmt(wt)}×${fmt(trace.a[l - 1][i])})`).join(' + ')} + ({fmt(net.biases[l - 1][j])}) = {fmt(trace.z[l][j], 3)}<br />
              a = {activationOf(net, l)}(z) = <span className="text-cyan">{fmt(trace.a[l][j], 3)}</span>
            </div>
          )))}
          {shown > 0 && <p className="text-xs text-mute">{[...new Set([net.hidden, net.output])].map(f => `${f}: ${formula[f]}`).join(' · ')}. Values are rounded.</p>}
        </div>
        <div className="card space-y-2">
          <h3 className="font-bold">Try another network</h3>
          <div className="flex flex-wrap gap-2">
            <button className="btn" onClick={() => load(starter())}>Starter</button>
            <button className="btn" onClick={() => load(xorByHand())}>XOR by hand</button>
            <button className="btn" onClick={() => load(randomNetwork([2, 3, 2, 1], 'tanh', Date.now()))}>Two hidden layers</button>
          </div>
          <p className="text-sm text-mute">Blue lines are positive weights and orange lines are negative. Thicker means stronger.</p>
        </div>
      </div>
    </div>
  );
}
