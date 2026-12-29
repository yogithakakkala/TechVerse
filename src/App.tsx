import { useEffect, useState } from 'react';
import { Lesson } from './modules/neural-networks/Lesson';
import { Bookmarks, Explore, Home, LabsPage, MyLearning, Paths, Playground, TopicPage } from './pages/pages';

const nav = [['home', 'Home'], ['explore', 'Explore'], ['paths', 'Paths'], ['labs', 'Labs'], ['playground', 'Playground'], ['my-learning', 'My learning'], ['bookmarks', 'Bookmarks']];

/** Flat #name routes, e.g. #topic-docker or #learn-neural-networks-4. */
function useRoute() {
  const read = () => location.hash.slice(1) || 'home';
  const [route, set] = useState(read);
  useEffect(() => {
    const on = () => { set(read()); window.scrollTo({ top: 0 }); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return route;
}

export function App() {
  const route = useRoute();
  const [query, setQuery] = useState('');
  const lesson = route.match(/^learn-neural-networks(?:-(\d+))?$/);
  let page;
  if (lesson) page = <Lesson start={Number(lesson[1] ?? 0)} />;
  else if (route.startsWith('topic-')) {
    const m = route.slice(6).match(/^(.*?)(?:--(\d+|lab))?$/)!;
    page = <TopicPage key={route} id={m[1]} start={m[2] ?? '0'} />;
  }
  else if (route.startsWith('explore')) page = <Explore category={route.split('-')[1]} query={query} setQuery={setQuery} />;
  else if (route === 'paths') page = <Paths />;
  else if (route === 'labs') page = <LabsPage />;
  else if (route === 'playground') page = <Playground />;
  else if (route === 'my-learning') page = <MyLearning />;
  else if (route === 'bookmarks') page = <Bookmarks />;
  else page = <Home search={q => { setQuery(q); location.hash = 'explore'; }} />;

  return (
    <>
      <header className="sticky z-10 border-b border-line bg-bg" style={{ top: 'env(safe-area-inset-top, 0px)' }}>
        <div className="gutter mx-auto flex max-w-5xl items-center gap-3 py-2">
          <a href="#home" className="font-display text-lg font-bold">Tech<span className="text-cyan">Verse</span></a>
          <nav className="flex min-w-0 gap-1 overflow-x-auto" aria-label="Main">
            {nav.slice(1).map(([id, label]) => <a key={id} href={`#${id}`} aria-current={route.startsWith(id) ? 'page' : undefined} className={`shrink-0 rounded-lg px-3 py-2 text-sm ${route.startsWith(id) ? 'bg-raise text-cyan' : 'text-mute'}`}>{label}</a>)}
          </nav>
        </div>
      </header>
      <main className="gutter mx-auto max-w-5xl pt-4 pb-16">{page}</main>
    </>
  );
}
