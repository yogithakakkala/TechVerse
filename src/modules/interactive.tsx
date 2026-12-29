import { useState } from 'react';
import type { Depth } from '../content/depth';
import type { Lesson } from '../content/lessons';
import { Chips } from '../ui/controls';
import { FlowDiagram } from '../visuals/FlowDiagram';

const spread = <T,>(a: T[]) => a.map((v, i) => [v, (i * 5 + 3) % 7 + i / 100] as const).sort((x, y) => x[1] - y[1]).map(x => x[0]);

export function DeepDive({ d, onDone }: { d: Depth; onDone: () => void }) {
  const [n, setN] = useState(1);
  const next = () => { setN(n + 1); if (n + 1 >= d.example.length) onDone(); };
  return (
    <div className="space-y-4">
      <div className="card space-y-3">{d.dive.map(p => <p key={p} className="max-w-prose break-words min-w-0">{p}</p>)}</div>
      <div className="card space-y-2">
        <h3 className="font-bold">Worked example</h3>
        <p className="text-sm text-mute">Guess each next line before you reveal it.</p>
        <ol className="space-y-2" aria-live="polite">{d.example.slice(0, n).map((e, i) => <li key={i} className="flex gap-3 rounded-lg bg-raise p-3 text-sm"><span className="mono text-cyan">{i + 1}</span><span className="min-w-0 break-words">{e}</span></li>)}</ol>
        {n < d.example.length ? <button className="btn btn-primary" onClick={next}>Reveal next line ({n}/{d.example.length})</button> : <button className="btn" onClick={() => setN(1)}>Replay</button>}
      </div>
    </div>
  );
}

/** Predict which component acts next. */
export function Predict({ lesson, onDone }: { lesson: Lesson; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number>();
  const [score, setScore] = useState(0);
  const step = lesson.steps[i];
  const end = i === lesson.steps.length - 1;
  const choose = (k: number) => { if (pick !== undefined) return; setPick(k); if (k === step.to) setScore(score + 1); if (end) onDone(); };
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="card"><FlowDiagram nodes={lesson.nodes} step={pick === undefined ? { from: step.from, to: step.from } : step} onSelect={choose} /></div>
      <div className="card space-y-2">
        <p className="mono text-xs text-cyan">Round {i + 1} of {lesson.steps.length} · score {score}</p>
        <h3 className="font-bold">{step.title}</h3>
        <p className="text-sm">The highlighted part is <b>{lesson.nodes[step.from].label}</b>. Tap the box where this step ends up. It can be the same box.</p>
        {pick !== undefined && <div role="status"><p className={pick === step.to ? 'text-good' : 'text-warm'}>{pick === step.to ? 'Correct.' : `It goes to ${lesson.nodes[step.to].label}.`}</p><p className="text-sm text-mute">{step.detail}</p></div>}
        <button className="btn btn-primary" disabled={pick === undefined} onClick={() => { setPick(undefined); if (end) { setI(0); setScore(0); } else setI(i + 1); }}>{end ? 'Play again' : 'Next round'}</button>
      </div>
    </div>
  );
}

/** Switch a component off and follow the flow until it fails. */
export function BreakIt({ lesson, failures }: { lesson: Lesson; failures: string[] }) {
  const [off, setOff] = useState<number>();
  const [i, setI] = useState(0);
  const step = lesson.steps[i];
  const stopped = off !== undefined && (step.from === off || step.to === off);
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="card">
        <FlowDiagram nodes={lesson.nodes.map((n, k) => ({ label: k === off ? `✕ ${n.label}` : n.label }))} step={stopped ? undefined : step} selected={off} onSelect={k => { setOff(off === k ? undefined : k); setI(0); }} />
      </div>
      <div className="card space-y-2" role="status">
        <p className="text-sm text-mute">Tap a box to break it, then run the flow. Tap it again to repair it.</p>
        {off !== undefined && <p className="text-warm"><b>{lesson.nodes[off].label} is broken.</b> {failures[off]}</p>}
        <h3 className="font-bold">{stopped ? `Flow stops at step ${i + 1}: ${step.title}` : `Step ${i + 1}: ${step.title}`}</h3>
        <p className="text-sm text-mute">{stopped ? 'This step needs the broken part.' : step.detail}</p>
        <div className="flex gap-2"><button className="btn btn-primary" disabled={stopped || i === lesson.steps.length - 1} onClick={() => setI(i + 1)}>Run next step</button><button className="btn" onClick={() => setI(0)}>Restart</button></div>
      </div>
    </div>
  );
}

function Myths({ d }: { d: Depth }) {
  const [picks, setPicks] = useState<Record<number, boolean>>({});
  return (
    <div className="space-y-3">{d.myths.map((m, i) => (
      <div key={m.text} className="card space-y-2">
        <p>{m.text}</p>
        <div className="flex gap-2">{[true, false].map(v => <button key={String(v)} className={`btn ${picks[i] === v ? (v === m.truth ? '!border-good text-good' : '!border-warm text-warm') : ''}`} onClick={() => setPicks({ ...picks, [i]: v })}>{v ? 'Fact' : 'Myth'}</button>)}</div>
        {picks[i] !== undefined && <p className="text-sm text-mute" role="status">{picks[i] === m.truth ? '✓ ' : `✗ It is a ${m.truth ? 'fact' : 'myth'}. `}{m.why}</p>}
      </div>
    ))}</div>
  );
}

function Match({ lesson }: { lesson: Lesson }) {
  const order = spread(lesson.nodes.map((_, i) => i));
  const [done, setDone] = useState<number[]>([]);
  const [miss, setMiss] = useState<number>();
  const target = order.find(i => !done.includes(i));
  return (
    <div className="card space-y-3">
      {target === undefined ? <><p className="text-good" role="status">All {done.length} matched.</p><button className="btn" onClick={() => setDone([])}>Play again</button></> : <>
        <p className="text-sm text-mute">Which component does this?</p>
        <p className="rounded-lg bg-raise p-3">{lesson.nodes[target].info}</p>
        <div className="flex flex-wrap gap-2">{lesson.nodes.map((n, i) => !done.includes(i) && <button key={n.label} className={`btn ${miss === i ? '!border-warm text-warm' : ''}`} onClick={() => { if (i === target) { setDone([...done, i]); setMiss(undefined); } else setMiss(i); }}>{n.label}</button>)}</div>
        <p className="mono text-xs text-mute">{done.length}/{lesson.nodes.length} matched</p></>}
    </div>
  );
}

function Cards({ lesson, d }: { lesson: Lesson; d?: Depth }) {
  const cards: [string, string][] = [...(d?.asks ?? []), ...lesson.steps.map((s): [string, string] => [`What happens in “${s.title}”?`, s.detail]), ['When would you use it?', lesson.when], ['Name a limitation.', lesson.limits]];
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const go = (n: number) => { setI((n + cards.length) % cards.length); setFlip(false); };
  return (
    <div className="space-y-2">
      <p className="text-sm text-mute">Answer out loud, then tap the card to check.</p>
      <button className={`card min-h-36 w-full cursor-pointer text-center ${flip ? '!border-cyan' : ''}`} onClick={() => setFlip(!flip)} aria-live="polite">{flip ? cards[i][1] : <b>{cards[i][0]}</b>}</button>
      <div className="flex items-center justify-between gap-2"><button className="btn" onClick={() => go(i - 1)}>← Previous</button><span className="mono text-xs">{i + 1}/{cards.length}</span><button className="btn" onClick={() => go(i + 1)}>Next card →</button></div>
    </div>
  );
}

export function Practice({ lesson, d }: { lesson: Lesson; d?: Depth }) {
  const games = [...(d ? [{ v: 'myth', label: 'Myth or fact' }] : []), { v: 'match', label: 'Match the parts' }, { v: 'cards', label: 'Flashcards' }];
  const [game, setGame] = useState(games[0].v);
  return (
    <div className="space-y-3">
      <Chips label="Practice game" value={game} onChange={setGame} options={games} />
      {game === 'myth' && d ? <Myths d={d} /> : game === 'match' ? <Match lesson={lesson} /> : <Cards lesson={lesson} d={d} />}
    </div>
  );
}
