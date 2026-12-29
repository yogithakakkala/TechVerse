import type { Activation, Network, Trace } from '../engine/network';
import { fmt } from '../ui/controls';
import { nodeName } from './NetworkGraph';

export type Edge = { l: number; j: number; i: number };
const CW = 148, CH = 152, GX = 76, GY = 16, PAD = 14;

/** Neurons as little control cards on a dotted canvas. Edges carry tappable weight pills. */
export function NodeCanvas({ net, trace, reveal, x, onX, onBias, onActivation, edge, onEdge }: {
  net: Network; trace: Trace; reveal: number; x: number[];
  onX: (i: number, v: number) => void; onBias: (l: number, j: number, v: number) => void; onActivation: (f: Activation) => void;
  edge?: Edge; onEdge: (e: Edge) => void;
}) {
  const L = net.sizes.length, tall = Math.max(...net.sizes);
  const W = PAD * 2 + L * CW + (L - 1) * GX, H = PAD * 2 + tall * CH + (tall - 1) * GY;
  const left = (l: number) => PAD + l * (CW + GX);
  const top = (l: number, i: number) => PAD + ((tall - net.sizes[l]) * (CH + GY)) / 2 + i * (CH + GY);
  return (
    <div className="overflow-x-auto rounded-xl border border-line" style={{ backgroundImage: 'radial-gradient(var(--color-line) 1px, transparent 1px)', backgroundSize: '18px 18px', backgroundColor: 'var(--color-bg)' }}>
      <div className="relative" style={{ width: W, height: H }}>
        <svg className="absolute inset-0" width={W} height={H} aria-hidden="true">
          {net.weights.map((layer, l) => layer.map((row, j) => row.map((w, i) => {
            const x1 = left(l) + CW, y1 = top(l, i) + CH / 2, x2 = left(l + 1), y2 = top(l + 1, j) + CH / 2, mx = (x1 + x2) / 2;
            const d = `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
            const on = edge && edge.l === l && edge.j === j && edge.i === i;
            return (
              <g key={`${l}${j}${i}`}>
                <path d={d} fill="none" stroke={w >= 0 ? 'var(--color-blue)' : 'var(--color-warm)'} strokeWidth={on ? 4 : Math.min(5, 1.2 + Math.abs(w))} strokeOpacity={reveal > l ? 0.95 : 0.4} />
                {reveal === l + 1 && <path className="flow" d={d} fill="none" stroke="var(--color-cyan)" strokeWidth="3" />}
              </g>
            );
          })))}
        </svg>
        {net.weights.map((layer, l) => layer.map((row, j) => row.map((w, i) => {
          const t = net.sizes[l] === 1 ? 0.5 : 0.3 + 0.4 * ((i + j) % 2);
          const x1 = left(l) + CW, y1 = top(l, i) + CH / 2, x2 = left(l + 1), y2 = top(l + 1, j) + CH / 2;
          const px = x1 + (x2 - x1) * t, py = y1 + (y2 - y1) * t;
          const on = edge && edge.l === l && edge.j === j && edge.i === i;
          return <button key={`${l}${j}${i}`} className={`mono absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border px-2 text-[11px] leading-5 ${on ? 'border-cyan bg-raise text-cyan' : 'border-line bg-panel text-ink'}`} style={{ left: px, top: py }} aria-label={`Weight from ${nodeName(net.sizes, l, i)} to ${nodeName(net.sizes, l + 1, j)}: ${fmt(w)}. Edit`} onClick={() => onEdge({ l, j, i })}>{fmt(w)}</button>;
        })))}
        {net.sizes.map((n, l) => Array.from({ length: n }, (_, i) => {
          const kind = l === 0 ? 'input' : l === L - 1 ? 'output' : 'hidden';
          const color = kind === 'input' ? 'var(--color-blue)' : kind === 'output' ? 'var(--color-good)' : 'var(--color-violet)';
          const on = l <= reveal, active = l === reveal && reveal > 0;
          return (
            <div key={`${l}${i}`} className="absolute rounded-xl bg-panel p-3" style={{ left: left(l), top: top(l, i), width: CW, height: CH, border: `${active ? 2 : 1}px solid ${active ? 'var(--color-cyan)' : color}` }}>
              <p className="text-[10px] font-semibold tracking-widest" style={{ color }}>{kind.toUpperCase()}</p>
              <p className="text-base font-bold leading-tight">{nodeName(net.sizes, l, i)}</p>
              {kind === 'input' ? (
                <label className="mt-1 block text-[11px] text-mute">Value <span className="mono float-right text-ink">{fmt(x[i])}</span>
                  <input type="range" min={0} max={1} step={0.05} value={x[i]} onChange={e => onX(i, +e.target.value)} aria-label={`Input ${nodeName(net.sizes, l, i)}`} style={{ height: 22 }} />
                </label>
              ) : (
                <>
                  <label className="block text-[11px] text-mute">Bias <span className="mono float-right text-ink">{fmt(net.biases[l - 1][i])}</span>
                    <input type="range" min={-3} max={3} step={0.1} value={net.biases[l - 1][i]} onChange={e => onBias(l, i, +e.target.value)} aria-label={`Bias of ${nodeName(net.sizes, l, i)}`} style={{ height: 22 }} />
                  </label>
                  {kind === 'hidden'
                    ? <select className="mt-1 w-full rounded border border-line bg-raise px-1 py-1 text-[11px]" value={net.hidden} onChange={e => onActivation(e.target.value as Activation)} aria-label="Activation for hidden neurons">{(['sigmoid', 'tanh', 'relu', 'step'] as const).map(f => <option key={f}>{f}</option>)}</select>
                    : <p className="mt-1 rounded border border-line bg-raise px-1 py-1 text-[11px] text-mute">sigmoid</p>}
                </>
              )}
              <p className="mono mt-1 rounded bg-raise px-1 text-center text-xs">{kind === 'input' ? 'x' : 'out'}: <b className="text-cyan">{on ? fmt(trace.a[l][i]) : '?'}</b></p>
            </div>
          );
        }))}
      </div>
    </div>
  );
}
