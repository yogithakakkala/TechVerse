/** Small SVG line chart with fixed domain. */
export function LinePlot({ points, xDomain, yDomain, marker, trail = [], label, xLabel, yLabel }: { points: [number, number][]; xDomain: [number, number]; yDomain: [number, number]; marker?: [number, number]; trail?: [number, number][]; label: string; xLabel: string; yLabel: string }) {
  const sx = (v: number) => 34 + ((v - xDomain[0]) / (xDomain[1] - xDomain[0])) * 316;
  const sy = (v: number) => 160 - ((Math.max(yDomain[0], Math.min(yDomain[1], v)) - yDomain[0]) / (yDomain[1] - yDomain[0])) * 146;
  const d = points.map(([a, b], i) => `${i ? 'L' : 'M'}${sx(a).toFixed(1)} ${sy(b).toFixed(1)}`).join('');
  return (
    <svg viewBox="0 0 360 196" className="w-full max-w-2xl mx-auto block" role="img" aria-label={label}>
      <path d="M34 14V160H350" fill="none" stroke="var(--color-line)" />
      {[yDomain[0], yDomain[1]].map(v => <text key={v} x="28" y={sy(v) + 4} fontSize="10" textAnchor="end" fill="var(--color-mute)">{+v.toFixed(1)}</text>)}
      {[xDomain[0], xDomain[1]].map(v => <text key={v} x={sx(v)} y="174" fontSize="10" textAnchor="middle" fill="var(--color-mute)">{v}</text>)}
      <text x="192" y="190" fontSize="11" textAnchor="middle" fill="var(--color-mute)">{xLabel}</text>
      <text x="40" y="12" fontSize="11" fill="var(--color-mute)">{yLabel}</text>
      <path d={d} fill="none" stroke="var(--color-blue)" strokeWidth="2" />
      {trail.map(([a, b], i) => <circle key={i} cx={sx(a)} cy={sy(b)} r="3" fill="var(--color-violet)" opacity={0.25 + (0.6 * i) / trail.length} />)}
      {marker && <circle cx={sx(marker[0])} cy={sy(marker[1])} r="6" fill="var(--color-cyan)" />}
    </svg>
  );
}
