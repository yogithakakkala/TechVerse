import { useCallback, useEffect, useState } from 'react';
import { categories, topicById, type Topic } from '../content/catalog';
import { lessons, type Lesson } from '../content/lessons';
import { labs } from '../labs';
import { depth } from '../content/depth';
import { BreakIt, DeepDive, Practice, Predict } from './interactive';
import { useProgress } from '../store/progress';
import { Chips, Note, Quiz } from '../ui/controls';
import { FlowDiagram } from '../visuals/FlowDiagram';

export const lessonSections = (l: Lesson, id: string) => ['Understand', ...(depth[id] ? ['Deep dive'] : []), 'Visualize', 'Internals', 'Workflow', 'Lab', 'Real world', ...(l.code ? ['Code'] : []), 'Compare', 'Practice', 'Check', 'Project'];

function Watch({ lesson, onDone }: { lesson: Lesson; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sel, setSel] = useState<number>();
  const last = lesson.steps.length - 1;
  const step = lesson.steps[i];
  useEffect(() => { if (i === last) onDone(); }, [i, last, onDone]);
  useEffect(() => {
    if (!playing) return;
    if (i === last) { setPlaying(false); return; }
    const id = setTimeout(() => setI(i + 1), 2600);
    return () => clearTimeout(id);
  }, [playing, i, last]);
  const go = (n: number) => { setPlaying(false); setI(n); };
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="card">
        <FlowDiagram nodes={lesson.nodes} step={step} selected={sel} onSelect={setSel} />
        <p className="text-xs text-mute">A conceptual model. Tap a box to see what it does.</p>
      </div>
      <div className="space-y-3">
        <div className="card" role="status">
          <p className="mono text-xs text-cyan">Step {i + 1} of {last + 1}</p>
          <h3 className="font-bold">{step.title}</h3>
          <p className="text-sm text-mute">{step.detail}</p>
          <p className="mt-2 text-xs">{step.from === step.to ? `Inside ${lesson.nodes[step.from].label}` : `${lesson.nodes[step.from].label} → ${lesson.nodes[step.to].label}`}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" onClick={() => { if (i === last) setI(0); setPlaying(p => !p); }}>{playing ? 'Pause' : '▶ Play'}</button>
          <button className="btn" onClick={() => go(i - 1)} disabled={i === 0}>Previous</button>
          <button className="btn" onClick={() => go(i + 1)} disabled={i === last}>Next step</button>
          <button className="btn" onClick={() => go(0)}>Restart</button>
        </div>
        {sel !== undefined && <Note title={lesson.nodes[sel].label}>{lesson.nodes[sel].info}</Note>}
      </div>
    </div>
  );
}

function Visualize({ lesson, id, onDone }: { lesson: Lesson; id: string; onDone: () => void }) {
  const [mode, setMode] = useState('watch');
  const d = depth[id];
  const modes = [{ v: 'watch', label: 'Watch' }, { v: 'predict', label: 'Predict' }, ...(d ? [{ v: 'break', label: 'Break it' }] : [])];
  return (
    <div className="space-y-3">
      <Chips label="Visualization mode" value={mode} onChange={setMode} options={modes} />
      {mode === 'watch' ? <Watch lesson={lesson} onDone={onDone} /> : mode === 'predict' ? <Predict lesson={lesson} onDone={onDone} /> : <BreakIt lesson={lesson} failures={d.failures} />}
    </div>
  );
}

/** Lab for topics without a dedicated simulator: rebuild the workflow from shuffled steps. */
function OrderPuzzle({ lesson, onDone }: { lesson: Lesson; onDone: () => void }) {
  const titles = lesson.steps.map(s => s.title);
  const shuffled = titles.map((t, i) => [t, (i * 3 + 2) % titles.length + i / 100] as const).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  const [placed, setPlaced] = useState(0);
  const [miss, setMiss] = useState('');
  const pick = (t: string) => {
    if (t === titles[placed]) { setMiss(''); setPlaced(placed + 1); if (placed + 1 === titles.length) onDone(); }
    else setMiss(t);
  };
  return (
    <div className="card space-y-3">
      <p>Rebuild the workflow. Tap the steps in the order they happen.</p>
      <ol className="space-y-1">{lesson.steps.slice(0, placed).map((s, i) => <li key={i} className="rounded-lg bg-raise p-2 text-sm"><b className="text-good">{i + 1}. {s.title}</b><span className="block text-mute">{s.detail}</span></li>)}</ol>
      <div className="grid gap-2">{shuffled.filter(t => !titles.slice(0, placed).includes(t)).map((t, i) => <button key={t + i} className={`btn !justify-start ${miss === t ? '!border-warm text-warm' : ''}`} onClick={() => pick(t)}>{t}</button>)}</div>
      <p className="text-sm text-mute" role="status">{placed === titles.length ? '✓ Correct order.' : miss ? `“${miss}” does not come next. Try another.` : `${placed} of ${titles.length} placed.`}</p>
      {placed > 0 && <button className="btn" onClick={() => { setPlaced(0); setMiss(''); }}>Start again</button>}
    </div>
  );
}

function Project({ lesson, id, onDone }: { lesson: Lesson; id: string; onDone: () => void }) {
  const { done, complete } = useProgress();
  const ticked = lesson.tasks.filter((_, i) => done.includes(`${id}:task${i}`)).length;
  useEffect(() => { if (ticked === lesson.tasks.length) onDone(); }, [ticked, lesson.tasks.length, onDone]);
  return (
    <div className="card space-y-3">
      <p>{lesson.brief}</p>
      {lesson.tasks.map((t, i) => (
        <label key={t} className="flex gap-3"><input type="checkbox" className="mt-1 size-5 shrink-0" checked={done.includes(`${id}:task${i}`)} onChange={() => complete(`${id}:task${i}`)} disabled={done.includes(`${id}:task${i}`)} /><span>{t}</span></label>
      ))}
      <p className="text-xs text-mute">Do these on paper or in your editor, then tick them yourself. They are not checked automatically.</p>
    </div>
  );
}

export function TopicLesson({ topic, start }: { topic: Topic; start: string }) {
  const lesson = lessons[topic.id];
  const id = topic.id;
  const names = lessonSections(lesson, topic.id);
  const { done, complete, visit } = useProgress();
  const [i, setI] = useState(() => Math.max(0, start === 'lab' ? names.indexOf('Lab') : Number(start)));
  useEffect(() => visit(id), [id, visit]);
  const key = (name: string) => `${id}:${name}`;
  const current = names[Math.min(i, names.length - 1)];
  const finish = useCallback((name: string) => complete(`${id}:${name}`), [complete, id]);
  const onDive = useCallback(() => finish('Deep dive'), [finish]);
  const onVis = useCallback(() => finish('Visualize'), [finish]);
  const onLab = useCallback(() => finish('Lab'), [finish]);
  const onQuiz = useCallback(() => finish('Check'), [finish]);
  const onProject = useCallback(() => finish('Project'), [finish]);
  const Lab = labs[id];
  const count = names.filter(n => done.includes(key(n))).length;
  const auto: Record<string, string> = { 'Deep dive': 'Reveal the whole example to complete.', Visualize: 'Finish Watch or Predict to complete.', Check: 'Answer all three correctly to complete.', Project: 'Tick every task to complete.', ...(Lab ? {} : { Lab: 'Place every step to complete.' }) };
  const go = (n: number) => { setI(n); window.scrollTo({ top: 0 }); };
  const nextTopics = Object.values(topicById).filter(t => t.needs.includes(id)).slice(0, 4);

  let body;
  switch (current) {
    case 'Understand': body = <><p className="text-lg">{topic.summary}</p><div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><Note title="Why it exists">{lesson.why}</Note><Note title="When to use it">{lesson.when}</Note><Note title="Limitations">{lesson.limits}</Note><Note title="Learn first">{topic.needs.length ? topic.needs.map((n, k) => <span key={n}>{k > 0 && ', '}<a className="text-cyan" href={`#topic-${n}`}>{topicById[n].name}</a></span>) : 'No prerequisites.'}</Note></div></>; break;
    case 'Deep dive': body = <DeepDive d={depth[id]} onDone={onDive} />; break;
    case 'Visualize': body = <Visualize lesson={lesson} id={id} onDone={onVis} />; break;
    case 'Practice': body = <Practice lesson={lesson} d={depth[id]} />; break;
    case 'Internals': body = <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{lesson.nodes.map(n => <Note key={n.label} title={n.label}>{n.info}</Note>)}</div>; break;
    case 'Workflow': body = <ol className="space-y-3">{lesson.steps.map((s, n) => <li key={n} className="card flex gap-3"><span className="mono text-cyan">{n + 1}</span><div className="min-w-0"><b>{s.title}</b><p className="text-sm text-mute">{s.detail}</p><p className="mono text-xs text-violet">{s.from === s.to ? lesson.nodes[s.from].label : `${lesson.nodes[s.from].label} → ${lesson.nodes[s.to].label}`}</p></div></li>)}</ol>; break;
    case 'Lab': body = Lab ? <><Lab /><p className="text-xs text-mute">An educational simulation running in your browser. Production systems do much more.</p></> : <OrderPuzzle lesson={lesson} onDone={onLab} />; break;
    case 'Real world': body = <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{lesson.uses.map(([t, d]) => <Note key={t} title={t}>{d}</Note>)}</div>; break;
    case 'Code': body = <div className="card"><pre className="mono overflow-x-auto text-xs leading-6">{lesson.code}</pre><p className="mt-2 text-xs text-mute">A short illustration to read. It does not run here.</p></div>; break;
    case 'Compare': body = <div className="card overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left"><th /><th className="py-2 pr-2">{topic.name}</th><th>{lesson.other}</th></tr></thead><tbody>{lesson.compare.map(r => <tr key={r[0]} className="border-t border-line align-top"><th className="py-2 pr-2 text-left font-medium text-mute">{r[0]}</th><td className="py-2 pr-2">{r[1]}</td><td className="py-2 text-mute">{r[2]}</td></tr>)}</tbody></table></div>; break;
    case 'Check': body = <Quiz questions={lesson.quiz} onPass={onQuiz} />; break;
    default: body = <><Project lesson={lesson} id={id} onDone={onProject} />{nextTopics.length > 0 && <Note title="Next topics">{nextTopics.map(t => <a key={t.id} className="mr-3 inline-block text-cyan" href={`#topic-${t.id}`}>{t.name}</a>)}</Note>}</>;
  }
  const manual = !(current in auto);
  return (
    <article className="space-y-4">
      <header>
        <p className="text-sm text-mute">{categories.find(c => c.id === topic.category)!.name} · {topic.level}</p>
        <h1 className="text-3xl font-bold">{topic.name}</h1>
        <div className="mt-2 h-1.5 rounded bg-raise" role="progressbar" aria-label="Lesson progress" aria-valuenow={count} aria-valuemax={names.length}><div className="h-full rounded bg-cyan" style={{ width: `${(count / names.length) * 100}%` }} /></div>
      </header>
      <nav className="flex gap-2 overflow-x-auto pb-1" aria-label="Lesson sections">{names.map((s, n) => <button key={s} className={`chip shrink-0 ${s === current ? 'chip-on' : ''}`} aria-current={s === current ? 'step' : undefined} onClick={() => go(n)}>{done.includes(key(s)) ? '✓' : n + 1} {s}</button>)}</nav>
      <h2 className="text-xl font-bold">{current}</h2>
      <div className="space-y-4" key={current}>{body}</div>
      {auto[current] && <p className="text-sm text-mute">{done.includes(key(current)) ? '✓ Section complete.' : auto[current]}</p>}
      <div className="flex justify-between gap-2 border-t border-line pt-4">
        <button className="btn" onClick={() => go(i - 1)} disabled={i === 0}>← Back</button>
        {i < names.length - 1 ? <button className="btn btn-primary" onClick={() => { if (manual) finish(current); go(i + 1); }}>Next →</button> : <a className="btn btn-primary" href="#my-learning">See my progress</a>}
      </div>
    </article>
  );
}
