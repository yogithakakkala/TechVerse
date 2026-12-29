import type { ReactElement } from 'react';
const C = { b: 'var(--color-blue)', v: 'var(--color-violet)', c: 'var(--color-cyan)', g: 'var(--color-good)', w: 'var(--color-warm)', l: 'var(--color-line)', r: 'var(--color-raise)', m: 'var(--color-mute)', i: 'var(--color-ink)', p: 'var(--color-panel)' };
const chip = (x: number, y: number, w: number, label: string, color: string) => (
  <g key={label + x}><rect x={x} y={y} width={w} height="26" rx="7" fill={C.r} stroke={color} strokeWidth="1.5" /><text x={x + w / 2} y={y + 17} textAnchor="middle" fontSize="11" fill={C.i}>{label}</text></g>
);
const arrow = (x1: number, y1: number, x2: number, y2: number, color = C.c) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="2" strokeDasharray="5 5" />;

const art: Record<string, ReactElement> = {
  ai: <>{[[160, 75], [70, 36], [250, 36], [70, 116], [250, 116], [160, 18]].map(([x, y], i) => i && <line key={i} x1="160" y1="75" x2={x} y2={y} stroke={C.l} strokeWidth="2" />)}
    {[[70, 36, C.b], [250, 36, C.v], [70, 116, C.g], [250, 116, C.w], [160, 18, C.c]].map(([x, y, c]) => <circle key={`${x}${y}`} cx={x as number} cy={y as number} r="13" fill={C.r} stroke={c as string} strokeWidth="2" />)}
    <circle cx="160" cy="75" r="24" fill={C.r} stroke={C.c} strokeWidth="3" /><text x="160" y="80" textAnchor="middle" fontSize="14" fill={C.i}>AI</text></>,
  ml: <><path d="M30 128H292M30 128V16" stroke={C.l} fill="none" />
    {[[50, 110], [80, 96], [105, 100], [135, 78], [160, 82], [190, 60], [215, 50], [245, 38], [270, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill={i % 3 ? C.b : C.w} />)}
    <line x1="40" y1="116" x2="282" y2="26" stroke={C.c} strokeWidth="2.5" strokeDasharray="6 5" /></>,
  dl: <>{[3, 4, 4, 2].map((n, l) => Array.from({ length: n }, (_, i) => Array.from({ length: [3, 4, 4, 2][l + 1] ?? 0 }, (_, j) => <line key={`${l}${i}${j}`} x1={50 + l * 73} y1={75 + (i - (n - 1) / 2) * 30} x2={50 + (l + 1) * 73} y2={75 + (j - ([3, 4, 4, 2][l + 1] - 1) / 2) * 30} stroke={C.l} />)))}
    {[3, 4, 4, 2].map((n, l) => Array.from({ length: n }, (_, i) => <circle key={`${l}${i}`} cx={50 + l * 73} cy={75 + (i - (n - 1) / 2) * 30} r="9" fill={C.r} stroke={[C.b, C.v, C.v, C.g][l]} strokeWidth="2" />))}</>,
  gen: <>{chip(14, 22, 44, 'The', C.b)}{chip(64, 22, 44, 'cat', C.b)}{chip(114, 22, 44, 'sat', C.b)}
    {arrow(86, 52, 86, 74)}<rect x="40" y="78" width="92" height="40" rx="10" fill={C.r} stroke={C.v} strokeWidth="2" /><text x="86" y="103" textAnchor="middle" fontSize="14" fill={C.i}>LLM</text>
    {arrow(132, 98, 196, 98)}{chip(200, 85, 50, 'on', C.g)}<text x="256" y="102" fontSize="14" fill={C.m}>…</text>
    <rect x="200" y="20" width="100" height="44" rx="8" fill={C.p} stroke={C.l} /><text x="250" y="38" textAnchor="middle" fontSize="10" fill={C.m}>next token</text><rect x="210" y="46" width="62" height="6" rx="3" fill={C.g} /><rect x="210" y="55" width="26" height="6" rx="3" fill={C.b} /></>,
  be: <><rect x="16" y="40" width="96" height="70" rx="10" fill={C.r} stroke={C.b} strokeWidth="2" /><text x="64" y="80" textAnchor="middle" fontSize="13" fill={C.i}>Client</text>
    <rect x="208" y="40" width="96" height="70" rx="10" fill={C.r} stroke={C.v} strokeWidth="2" /><text x="256" y="80" textAnchor="middle" fontSize="13" fill={C.i}>Server</text>
    {arrow(116, 62, 204, 62)}<text x="160" y="54" textAnchor="middle" fontSize="10" fill={C.i}>GET /users</text>
    {arrow(204, 94, 116, 94, C.g)}<text x="160" y="112" textAnchor="middle" fontSize="10" fill={C.g}>200 OK</text></>,
  db: <><rect x="16" y="18" width="150" height="112" rx="8" fill={C.p} stroke={C.l} /><rect x="16" y="18" width="150" height="24" rx="8" fill={C.r} />
    {[0, 1, 2, 3].map(i => <g key={i}><line x1="16" x2="166" y1={52 + i * 20} y2={52 + i * 20} stroke={C.l} /><rect x="26" y={56 + i * 20} width="40" height="7" rx="3" fill={i === 2 ? C.g : C.m} opacity={i === 2 ? 1 : 0.5} /><rect x="86" y={56 + i * 20} width="60" height="7" rx="3" fill={C.m} opacity="0.4" /></g>)}
    {[[245, 30], [205, 80], [285, 80], [185, 125], [225, 125]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="11" fill={C.r} stroke={i === 0 || i === 1 || i === 4 ? C.c : C.l} strokeWidth="2" />)}
    <path d="M245 41L205 69M245 41L285 69M205 91L185 114M205 91L225 114" stroke={C.l} strokeWidth="2" fill="none" /></>,
  fe: <><rect x="30" y="14" width="260" height="122" rx="10" fill={C.p} stroke={C.l} /><path d="M30 24a10 10 0 0 1 10-10h240a10 10 0 0 1 10 10v14H30z" fill={C.r} />
    {[C.w, C.g, C.b].map((c, i) => <circle key={i} cx={46 + i * 14} cy="26" r="4" fill={c} />)}
    <rect x="46" y="50" width="228" height="22" rx="5" fill={C.r} stroke={C.b} /><rect x="46" y="80" width="68" height="44" rx="5" fill={C.r} stroke={C.v} /><rect x="122" y="80" width="68" height="44" rx="5" fill={C.r} stroke={C.v} /><rect x="198" y="80" width="76" height="44" rx="5" fill={C.r} stroke={C.c} /></>,
  ops: <><rect x="150" y="16" width="156" height="118" rx="10" fill="none" stroke={C.l} strokeWidth="2" strokeDasharray="6 5" />
    {[0, 1, 2, 3, 4, 5].map(i => <g key={i}><rect x={162 + (i % 3) * 48} y={28 + Math.floor(i / 3) * 52} width="40" height="40" rx="6" fill={C.r} stroke={[C.b, C.v, C.c][i % 3]} strokeWidth="2" /><rect x={170 + (i % 3) * 48} y={38 + Math.floor(i / 3) * 52} width="24" height="6" rx="3" fill={C.m} opacity="0.5" /></g>)}
    <circle cx="40" cy="75" r="20" fill={C.r} stroke={C.g} strokeWidth="2" /><text x="40" y="79" textAnchor="middle" fontSize="11" fill={C.i}>git</text>{arrow(64, 75, 144, 75)}</>,
  data: <><ellipse cx="56" cy="40" rx="34" ry="11" fill={C.r} stroke={C.b} strokeWidth="2" /><path d="M22 40v54c0 6 15 11 34 11s34-5 34-11V40" fill={C.r} stroke={C.b} strokeWidth="2" /><ellipse cx="56" cy="94" rx="34" ry="11" fill="none" stroke={C.b} />
    {arrow(96, 75, 150, 75)}{[0, 1, 2, 3, 4].map(i => <rect key={i} x={166 + i * 28} y={125 - [30, 52, 40, 78, 66][i]} width="20" height={[30, 52, 40, 78, 66][i]} rx="4" fill={[C.v, C.b, C.c, C.g, C.w][i]} />)}<path d="M160 128H310" stroke={C.l} /></>,
};

export function CategoryArt({ id, className = '' }: { id: string; className?: string }) {
  return <svg viewBox="0 0 320 150" className={className} role="img" aria-label={`${id} illustration`} preserveAspectRatio="xMidYMid meet">{art[id] ?? art.ai}</svg>;
}
