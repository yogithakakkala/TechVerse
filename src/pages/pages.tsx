import { useEffect, useState } from 'react';
import { categories, paths, topicById, topics, type Topic } from '../content/catalog';
import { sections, sectionKey } from '../modules/neural-networks/meta';
import { TrainLab } from '../modules/neural-networks/Labs';
import { useProgress } from '../store/progress';
import { CategoryArt } from '../visuals/CategoryArt';
import { CodeRunner } from './CodeRunner';
import { lessons } from '../content/lessons';
import { lessonSections, TopicLesson } from '../modules/TopicLesson';
import { labs, simulators } from '../labs';
import { Chips } from '../ui/controls';

export const topicHref = (t: Topic) => (t.id === 'neural-networks' ? '#learn-neural-networks' : `#topic-${t.id}`);

function useLessonCount() {
  const { done } = useProgress();
  return sections.filter((_, n) => done.includes(sectionKey(n))).length;
}
const isLive = (t: Topic) => !!(t.lesson || lessons[t.id]);
const topicDone = (t: Topic, count: number, done: string[]) => t.id === 'neural-networks' ? count === sections.length : !!lessons[t.id] && lessonSections(lessons[t.id], t.id).every(n => done.includes(`${t.id}:${n}`));

function Bookmark({ id }: { id: string }) {
  const { bookmarks, toggleBookmark } = useProgress();
  const on = bookmarks.includes(id);
  return <button className={`btn !px-3 ${on ? 'text-cyan' : 'text-mute'}`} aria-pressed={on} aria-label={`${on ? 'Remove bookmark for' : 'Bookmark'} ${topicById[id].name}`} onClick={() => toggleBookmark(id)}>{on ? '★' : '☆'}</button>;
}

function TopicCard({ t }: { t: Topic }) {
  return (
    <div className="card flex items-start gap-3">
      <a href={topicHref(t)} className="min-w-0 flex-1">
        <b className="block">{t.name}</b>
        <span className="block text-sm text-mute">{t.summary}</span>
        <span className="mt-1 block text-xs"><span className="text-mute">{t.level}</span> · <span className={isLive(t) ? 'text-cyan' : 'text-mute'}>{isLive(t) ? (labs[t.id] || t.id === 'neural-networks' ? 'Lesson + simulator' : 'Lesson') : 'Lesson planned'}</span></span>
      </a>
      <Bookmark id={t.id} />
    </div>
  );
}
const Grid = ({ items }: { items: Topic[] }) => <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{items.map(t => <TopicCard key={t.id} t={t} />)}</div>;
const H1 = ({ children }: { children: string }) => <h1 className="text-3xl font-bold">{children}</h1>;
const H2 = ({ children }: { children: string }) => <h2 className="pt-4 text-xl font-bold">{children}</h2>;

const popular = [
  { href: '#learn-neural-networks-1', name: 'Forward propagation', text: 'Watch numbers move through a network.' },
  { href: '#learn-neural-networks-4', name: 'Gradient descent', text: 'Tune the learning rate and find a minimum.' },
  { href: '#playground', name: 'Train a network', text: 'Real backpropagation on small datasets.' },
  { href: '#topic-rag--lab', name: 'RAG pipeline', text: 'Follow a question to its grounded answer.' },
  { href: '#topic-tokens--lab', name: 'Tokenizer', text: 'Split your own sentences into tokens.' },
  { href: '#topic-apis--lab', name: 'API requests', text: 'Send requests and read status codes.' },
];

function Course({ t }: { t: Topic }) {
  const { done } = useProgress();
  const keys = t.id === 'neural-networks' ? sections.map((_, n) => sectionKey(n)) : lessons[t.id] ? lessonSections(lessons[t.id], t.id).map(x => `${t.id}:${x}`) : [];
  const n = keys.filter(k => done.includes(k)).length;
  return (
    <a href={topicHref(t)} className="card block overflow-hidden !p-0">
      <CategoryArt id={t.category} className="block h-32 w-full border-b border-line bg-raise" />
      <div className="space-y-2 p-4">
        <p className="flex justify-between text-xs text-mute"><span className="rounded-full border border-line px-2 py-0.5">{t.level}</span><span>{keys.length} sections</span></p>
        <b className="block text-base">{t.name}</b>
        <span className="line-clamp-2 block text-sm text-mute">{t.summary}</span>
        <div className="h-1.5 rounded bg-raise" role="progressbar" aria-label={`${t.name} progress`} aria-valuenow={n} aria-valuemax={keys.length}><div className="h-full rounded bg-cyan" style={{ width: `${keys.length ? (n / keys.length) * 100 : 0}%` }} /></div>
        <span className="btn btn-primary w-full">{n === 0 ? 'Start learning' : n === keys.length ? 'Review' : 'Continue learning'}</span>
      </div>
    </a>
  );
}

export function Home({ search }: { search: (q: string) => void }) {
  const { recent, done } = useProgress();
  const [q, setQ] = useState('');
  const started = recent.map(r => topicById[r]).filter(t => t && (t.id === 'neural-networks' || lessons[t.id]) && done.some(d => d.startsWith(`${t.id}:`) || (t.id === 'neural-networks' && d.startsWith('neural-networks:')))).slice(0, 3);
  const picks = (started.length ? started : ['neural-networks', 'tokens', 'apis'].map(i => topicById[i]));
  return (
    <div className="space-y-5">
      <section className="space-y-3 py-4">
        <h1 className="text-4xl font-bold">Explore technology visually</h1>
        <p className="max-w-prose text-mute">Tap, change and run it yourself. Each topic is a short interactive course, from neural networks to Docker.</p>
        <form className="flex gap-2" onSubmit={e => { e.preventDefault(); search(q); }}>
          <input id="hero-search" className="field" value={q} onChange={e => setQ(e.target.value)} placeholder="What do you want to understand today?" aria-label="Search topics" />
          <button className="btn btn-primary">Search</button>
        </form>
      </section>
      <H2>{started.length ? 'Pick up where you left off' : 'Good places to start'}</H2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{picks.map(t => <Course key={t.id} t={t} />)}</div>
      <H2>Explore by category</H2>
      <div className="grid grid-cols-2 gap-x-3 gap-y-5 lg:grid-cols-3">{categories.map(c => (
        <a key={c.id} href={`#explore-${c.id}`} className="block">
          <CategoryArt id={c.id} className="block w-full rounded-xl border border-line bg-panel" />
          <b className="mt-2 block text-base">{c.name}</b>
          <span className="block text-sm text-mute">{c.blurb}</span>
        </a>
      ))}</div>
      <H2>Jump into a visualization</H2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{popular.map(p => <a key={p.name} href={p.href} className="card block"><b>{p.name}</b><span className="block text-sm text-mute">{p.text}</span></a>)}</div>
      <H2>Beginner learning paths</H2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{paths.filter(p => ['ai-fund', 'ml-zero', 'dl'].includes(p.id)).map(p => <a key={p.id} href="#paths" className="card block"><b>{p.name}</b><span className="block text-sm text-mute">{p.steps.length} steps</span></a>)}</div>
      {recent.length > 0 && <><H2>Recently explored</H2><Grid items={recent.filter(r => topicById[r]).map(r => topicById[r])} /></>}
    </div>
  );
}

export function Explore({ category, query, setQuery }: { category?: string; query: string; setQuery: (q: string) => void }) {
  const [cat, setCat] = useState(category ?? 'all');
  const [level, setLevel] = useState('all');
  const [live, setLive] = useState('all');
  useEffect(() => setCat(category ?? 'all'), [category]);
  const q = query.trim().toLowerCase();
  const found = topics.filter(t => (cat === 'all' || t.category === cat) && (level === 'all' || t.level === level) && (live === 'all' || labs[t.id] || t.id === 'neural-networks') && (!q || `${t.name} ${t.summary}`.toLowerCase().includes(q)));
  return (
    <div className="space-y-3">
      <H1>Explore technologies</H1>
      <input id="lib-search" className="field" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search topics" aria-label="Search topics" />
      <select id="lib-cat" className="field" value={cat} onChange={e => setCat(e.target.value)} aria-label="Category"><option value="all">All categories</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <Chips label="Difficulty" value={level} onChange={setLevel} options={['all', 'Beginner', 'Intermediate', 'Advanced'].map(v => ({ v, label: v === 'all' ? 'All levels' : v }))} />
      <Chips label="Availability" value={live} onChange={setLive} options={[{ v: 'all', label: 'All topics' }, { v: 'live', label: 'With simulator' }]} />
      <p className="mono text-xs text-mute" role="status">{found.length} topics</p>
      {found.length ? <Grid items={found} /> : <p className="text-mute">Nothing matches. Try a shorter word or clear the filters.</p>}
    </div>
  );
}

export function TopicPage({ id, start }: { id: string; start: string }) {
  const t = topicById[id];
  if (!t) return <p>That topic does not exist. <a className="text-cyan" href="#explore">Browse all topics.</a></p>;
  if (lessons[id]) return <><div className="flex justify-end"><Bookmark id={id} /></div><TopicLesson key={id} topic={t} start={start} /></>;
  return <Planned t={t} />;
}

/** Topics without a full lesson of their own. */
function Planned({ t }: { t: Topic }) {
  const { visit } = useProgress();
  useEffect(() => visit(t.id), [t.id, visit]);
  const unlocks = topics.filter(o => o.needs.includes(t.id));
  return (
    <div className="space-y-3">
      <p className="text-sm text-mute">{categories.find(c => c.id === t.category)!.name} · {t.level}</p>
      <div className="flex items-start justify-between gap-3"><H1>{t.name}</H1><Bookmark id={t.id} /></div>
      <p className="max-w-prose">{t.summary}</p>
      {t.lesson
        ? <a className="btn btn-primary" href={`#learn-neural-networks-${t.lesson.section}`}>Open in the Neural networks lesson</a>
        : <p className="card text-sm text-mute">The interactive lesson for this topic is not built yet.</p>}
      {t.needs.length > 0 && <><H2>Learn first</H2><Grid items={t.needs.map(n => topicById[n])} /></>}
      {unlocks.length > 0 && <><H2>Leads to</H2><Grid items={unlocks} /></>}
    </div>
  );
}

export function Paths() {
  const count = useLessonCount();
  const { done } = useProgress();
  return (
    <div className="space-y-3">
      <H1>Learning paths</H1>
      <p className="text-sm text-mute">Ordered topics. A step counts as done when every section of its lesson is complete.</p>
      {paths.map(p => {
        const n = p.steps.filter(s => topicDone(topicById[s], count, done)).length;
        const withLab = p.steps.filter(s => labs[s] || topicById[s].lesson).length;
        return (
          <details key={p.id} className="card">
            <summary className="cursor-pointer"><b>{p.name}</b> <span className="mono text-xs text-mute">{n}/{p.steps.length} done · {withLab} with simulators</span></summary>
            <ol className="mt-3 space-y-2">{p.steps.map((s, i) => { const t = topicById[s]; return <li key={s}><a className="flex gap-3 rounded-lg bg-raise p-3" href={topicHref(t)}><span className="mono text-mute">{topicDone(t, count, done) ? '✓' : i + 1}</span><span className="min-w-0"><b className="block text-sm">{t.name}</b><span className="text-xs text-mute">{t.needs.length ? `Needs ${t.needs.map(x => topicById[x].name).join(', ')}` : 'No prerequisites'}{labs[t.id] || t.lesson ? ' · Simulator' : ''}</span></span></a></li>; })}</ol>
          </details>
        );
      })}
    </div>
  );
}

export function LabsPage() {
  const [name, setName] = useState(simulators[0].name);
  const sim = simulators.find(s => s.name === name)!;
  const Lab = sim.component;
  return (
    <div className="space-y-3">
      <H1>Interactive labs</H1>
      <select id="lab-pick" className="field" value={name} onChange={e => setName(e.target.value)} aria-label="Choose a lab">{simulators.map(s => <option key={s.name}>{s.name}</option>)}</select>
      <p className="text-sm text-mute">Used in: {sim.topics.map(t => <a key={t} className="mr-2 text-cyan" href={`#topic-${t}`}>{topicById[t].name}</a>)}</p>
      <Lab key={name} />
    </div>
  );
}

export function Playground() {
  const [tab, setTab] = useState('code');
  return (
    <div className="space-y-3">
      <H1>Playground</H1>
      <Chips label="Playground" value={tab} onChange={setTab} options={[{ v: 'code', label: 'Code' }, { v: 'train', label: 'Train a network' }]} />
      {tab === 'code' ? <CodeRunner /> : <><p className="text-sm text-mute">Try XOR with no hidden layer first, then add one.</p><TrainLab /></>}
    </div>
  );
}

export function MyLearning() {
  const { recent, done, reset } = useProgress();
  const count = useLessonCount();
  const [confirm, setConfirm] = useState(false);
  const started = topics.filter(t => lessons[t.id] && lessonSections(lessons[t.id], t.id).some(x => done.includes(`${t.id}:${x}`)));
  const finished = topics.filter(t => topicDone(t, count, done)).length;
  return (
    <div className="space-y-3">
      <H1>My learning</H1>
      <p className="mono text-sm text-mute">{finished} of {topics.length} topics complete</p>
      <div className="card">
        <b>Neural networks</b> <span className="mono text-xs text-mute">{count}/{sections.length}</span>
        <ul className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">{sections.map((s, n) => <li key={s}><a href={`#learn-neural-networks-${n}`} className="text-sm"><span className={done.includes(sectionKey(n)) ? 'text-good' : 'text-mute'}>{done.includes(sectionKey(n)) ? '✓' : '○'}</span> {s}</a></li>)}</ul>
      </div>
      {started.length > 0 && <><H2>In progress and completed</H2>{started.map(t => { const all = lessonSections(lessons[t.id], t.id); const n = all.filter(x => done.includes(`${t.id}:${x}`)).length; return <a key={t.id} href={topicHref(t)} className="card flex justify-between gap-3"><span className="min-w-0">{t.name}</span><span className={`mono shrink-0 text-xs ${n === all.length ? 'text-good' : 'text-mute'}`}>{n}/{all.length}</span></a>; })}</>}
      <H2>Recently explored</H2>
      {recent.length ? <Grid items={recent.filter(r => topicById[r]).map(r => topicById[r])} /> : <p className="text-sm text-mute">Nothing yet. <a className="text-cyan" href="#learn-neural-networks">Start the first lesson.</a></p>}
      <p className="pt-4 text-xs text-mute">Progress is saved in this browser only.</p>
      {confirm
        ? <div className="flex flex-wrap gap-2"><button className="btn !border-warm text-warm" onClick={() => { reset(); setConfirm(false); }}>Yes, erase progress and bookmarks</button><button className="btn" onClick={() => setConfirm(false)}>Cancel</button></div>
        : <button className="btn" onClick={() => setConfirm(true)}>Reset my progress</button>}
    </div>
  );
}

export function Bookmarks() {
  const { bookmarks } = useProgress();
  return (
    <div className="space-y-3">
      <H1>Bookmarks</H1>
      {bookmarks.length ? <Grid items={bookmarks.filter(b => topicById[b]).map(b => topicById[b])} /> : <p className="text-mute">Tap ☆ on any topic to keep it here. <a className="text-cyan" href="#explore">Browse topics.</a></p>}
    </div>
  );
}
