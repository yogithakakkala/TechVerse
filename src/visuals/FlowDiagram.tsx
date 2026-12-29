/** Components stacked top to bottom (fits a phone); the current step draws a moving message between two of them. */
export function FlowDiagram({ nodes, step, selected, onSelect }: { nodes: { label: string }[]; step?: { from: number; to: number }; selected?: number; onSelect: (i: number) => void }) {
  const H = 46, GAP = 16, W = 200, X = 40;
  const cy = (i: number) => 8 + i * (H + GAP) + H / 2;
  const total = nodes.length * (H + GAP);
  let path = '';
  if (step && step.from !== step.to) {
    const bend = X + W + 34 + Math.abs(step.to - step.from) * 9;
    path = `M${X + W} ${cy(step.from)}C${bend} ${cy(step.from)} ${bend} ${cy(step.to)} ${X + W + 6} ${cy(step.to)}`;
  }
  return (
    <svg viewBox={`0 0 340 ${total}`} className="mx-auto block w-full max-w-md" role="group" aria-label="Component diagram">
      <defs><marker id="arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--color-cyan)" /></marker></defs>
      {nodes.map((n, i) => {
        const active = step && (step.from === i || step.to === i);
        return (
          <g key={i} role="button" tabIndex={0} aria-label={`${n.label}. Show what it does`} className="cursor-pointer" onClick={() => onSelect(i)}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(i); } }}>
            <rect x={X} y={cy(i) - H / 2} width={W} height={H} rx="10" fill={active ? 'var(--color-raise)' : 'var(--color-panel)'} stroke={selected === i ? 'var(--color-violet)' : active ? 'var(--color-cyan)' : 'var(--color-line)'} strokeWidth={selected === i || active ? 2.5 : 1.5} />
            <text x={X + W / 2} y={cy(i) + 5} textAnchor="middle" fontSize="14" fill="var(--color-ink)">{n.label}</text>
            <text x={X - 14} y={cy(i) + 4} textAnchor="middle" fontSize="11" fill="var(--color-mute)">{i + 1}</text>
          </g>
        );
      })}
      {path && (
        <g key={`${step!.from}-${step!.to}`}>
          <path className="flow" d={path} fill="none" stroke="var(--color-cyan)" strokeWidth="2.5" markerEnd="url(#arrow)" />
          <circle className="dot" r="5" fill="var(--color-cyan)"><animateMotion dur="1.1s" repeatCount="indefinite" path={path} /></circle>
        </g>
      )}
    </svg>
  );
}
