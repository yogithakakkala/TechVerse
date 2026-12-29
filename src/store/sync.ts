import type { Progress } from './progress';

/** Optional server sync, enabled only when the app is built with VITE_API_URL. */
export const apiUrl: string | undefined = import.meta.env.VITE_API_URL;

function endpoint() {
  let id = localStorage.getItem('techverse-id');
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('techverse-id', id); }
  return `${apiUrl}/api/progress/${id}`;
}
export const pull = async (): Promise<Progress | null> => { const r = await fetch(endpoint()); return r.ok ? r.json() : null; };
export const push = (p: Progress) => fetch(endpoint(), { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(p) });
