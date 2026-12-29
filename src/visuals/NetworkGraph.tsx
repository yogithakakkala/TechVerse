import type { Network, Trace } from '../engine/network';
import { fmt } from '../ui/controls';

export type Selection = { layer: number; index: number };
const W = 360, H = 300, R = 23;

export function nodeName(sizes: number[], l: number, i: number) {
  if (l === 0) return `x${i + 1}`;
  if (l === sizes.length - 1) return 'ŷ';
  return sizes.length > 3 ? `h${l}.${i + 1}` : `h${i + 1}`;
}

/** reveal = highest layer whose values have been computed. */
export function NetworkGraph({ net, trace, reveal, selected, onSelect }: { net: Network; trace: Trace; reveal: number; selected?: Selection; onSelect?: (s: Selection) => void }) {
  const L = net.sizes.length;
  const x = (l: number) => 36 + (l * (W - 72)) / (L - 1);
  const y = (l: number, i: number) => 16 + ((i + 0.5) * (H - 32)) / net.sizes[l];
  return (
    <svg viewBox={`0 0 ${W} ${H + 18}`} className="w-full max-w-2xl mx-auto block select-none" role="group" aria-label="Neural network diagram">
      {net.weights.map((layer, l) => layer.map((row, j) => row.map((w, i) => {
        const hot = selected && selected.layer === l + 1 && selected.index === j;
        const moving = reveal === l + 1;
        const x1 = x(l), y1 = y(l, i), x2 = x(l + 1), y2 = y(l + 1, j);
        const t = i % 2 ? 0.66 : 0.36; // stagger labels so crossing edges stay readable
        return (
          <g key={`${l}-${j}-${i}`} opacity={selected && !hot ? 0.3 : 1}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={w >= 0 ? 'var(--color-blue)' : 'var(--color-warm)'} strokeWidth={Math.min(6, 0.8 + Math.abs(w) * 1.1)} strokeOpacity={reveal > l ? 0.9 : 0.35} />
            {moving && <line className="flow" x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--color-cyan)" strokeWidth="3" />}
            {moving && <circle className="dot" r="4" fill="var(--color-cyan)"><animateMotion dur="0.8s" repeatCount="indefinite" path={`M${x1} ${y1}L${x2} ${y2}`} /></circle>}
            {net.sizes[l] * net.sizes[l + 1] <= 6 && (
              <text x={x1 + (x2 - x1) * t} y={y1 + (y2 - y1) * t - 4} fontSize="11" textAnchor="middle" className="mono" fill="var(--color-ink)" stroke="var(--color-panel)" strokeWidth="4" paintOrder="stroke">{fmt(w, 1)}</text>
            )}
          </g>
        );
      })))}
      {net.sizes.map((n, l) => Array.from({ length: n }, (_, i) => {
        const on = l <= reveal;
        const v = trace.a[l][i];
        const isSel = selected?.layer === l && selected.index === i;
        const name = nodeName(net.sizes, l, i);
        return (
          <g key={`${l}-${i}`} role="button" tabIndex={0} aria-label={`Neuron ${name}${on ? `, value ${fmt(v)}` : ''}`} className="cursor-pointer"
            onClick={() => onSelect?.({ layer: l, index: i })}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.({ layer: l, index: i }); } }}>
            <circle cx={x(l)} cy={y(l, i)} r={R} fill="var(--color-raise)" />
            {on && <circle cx={x(l)} cy={y(l, i)} r={R} fill="var(--color-violet)" fillOpacity={Math.min(0.6, Math.abs(v) * 0.6)} />}
            <circle cx={x(l)} cy={y(l, i)} r={R} fill="none" stroke={isSel ? 'var(--color-cyan)' : 'var(--color-line)'} strokeWidth={isSel ? 3 : 1.5} />
            <text x={x(l)} y={y(l, i) - 4} textAnchor="middle" fontSize="10" fill="var(--color-mute)">{name}</text>
            <text x={x(l)} y={y(l, i) + 10} textAnchor="middle" fontSize="12" className="mono" fill="var(--color-ink)">{on ? fmt(v) : '?'}</text>
          </g>
        );
      }))}
      {net.sizes.map((_, l) => <text key={l} x={x(l)} y={H + 12} textAnchor="middle" fontSize="11" fill="var(--color-mute)">{l === 0 ? 'Input' : l === L - 1 ? 'Output' : L > 3 ? `Hidden ${l}` : 'Hidden'}</text>)}
    </svg>
  );
}
