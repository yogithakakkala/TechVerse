import { apiUrl, pull, push } from './sync';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export interface Progress { done: string[]; bookmarks: string[]; recent: string[] }
/** Swap this for an HTTP implementation when a backend exists. */
export interface ProgressRepo { load(): Progress; save(p: Progress): void }

const empty: Progress = { done: [], bookmarks: [], recent: [] };
export const browserRepo: ProgressRepo = {
  load() { try { return { ...empty, ...JSON.parse(localStorage.getItem('techverse') ?? '{}') }; } catch { return empty; } },
  save(p) { try { localStorage.setItem('techverse', JSON.stringify(p)); } catch { /* storage blocked: keep in memory */ } },
};

function useStore(repo: ProgressRepo) {
  const [p, set] = useState<Progress>(() => repo.load());
  const [synced, setSynced] = useState(false);
  useEffect(() => {
    if (!apiUrl) return;
    const union = (a: string[], b: string[]) => [...new Set([...a, ...b])];
    pull().then(r => { if (r) set(s => ({ done: union(s.done, r.done), bookmarks: union(s.bookmarks, r.bookmarks), recent: union(s.recent, r.recent).slice(0, 6) })); setSynced(true); }).catch(() => {});
  }, []);
  useEffect(() => { repo.save(p); if (synced) push(p).catch(() => {}); }, [p, repo, synced]);
  const [api] = useState(() => ({
    complete: (key: string) => set(s => s.done.includes(key) ? s : { ...s, done: [...s.done, key] }),
    toggleBookmark: (id: string) => set(s => ({ ...s, bookmarks: s.bookmarks.includes(id) ? s.bookmarks.filter(b => b !== id) : [...s.bookmarks, id] })),
    visit: (id: string) => set(s => s.recent[0] === id ? s : { ...s, recent: [id, ...s.recent.filter(r => r !== id)].slice(0, 6) }),
    reset: () => set(empty),
  }));
  return { ...p, ...api };
}

const Ctx = createContext<ReturnType<typeof useStore> | null>(null);
export function ProgressProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useStore(browserRepo)}>{children}</Ctx.Provider>;
}
export const useProgress = () => useContext(Ctx)!;
