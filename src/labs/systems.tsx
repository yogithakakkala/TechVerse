import { useEffect, useState } from 'react';
import { api, sql, type Book, type Row } from '../engine/sims';
import { Chips, Slider } from '../ui/controls';

const seed: Book[] = [{ id: 1, title: 'Dune' }, { id: 2, title: 'Emma' }];
const phrase: Record<number, string> = { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 401: 'Unauthorized', 404: 'Not Found', 405: 'Method Not Allowed' };
export function ApiLab() {
  const [db, setDb] = useState(seed);
  const [method, setMethod] = useState('GET');
  const [path, setPath] = useState('/books');
  const [body, setBody] = useState('{"title": "Kim"}');
  const [auth, setAuth] = useState(false);
  const [res, setRes] = useState<{ status: number; body: unknown; n: number; req: string }>();
  const send = () => {
    const r = api(db, method, path.trim(), body, auth);
    setDb(r.db);
    setRes({ status: r.status, body: r.body, n: (res?.n ?? 0) + 1, req: `${method} ${path} HTTP/1.1\nHost: api.example.test${auth ? '\nAuthorization: Bearer demo-token' : ''}${method === 'POST' || method === 'PUT' ? `\nContent-Type: application/json\n\n${body}` : ''}` });
  };
  return (
    <div className="space-y-3">
      <div className="card space-y-3">
        <Chips label="Method" value={method} onChange={setMethod} options={['GET', 'POST', 'PUT', 'DELETE'].map(v => ({ v, label: v }))} />
        <input id="api-path" className="field mono" value={path} onChange={e => setPath(e.target.value)} aria-label="Path" />
        {(method === 'POST' || method === 'PUT') && <textarea id="api-body" className="field mono py-2 text-sm" rows={2} value={body} onChange={e => setBody(e.target.value)} aria-label="JSON body" />}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={auth} onChange={e => setAuth(e.target.checked)} />Send access token</label>
        <div className="flex gap-2"><button className="btn btn-primary" onClick={send}>Send request</button><button className="btn" onClick={() => { setDb(seed); setRes(undefined); }}>Reset server</button></div>
        <p className="text-xs text-mute">Try /books, /books/1 and /books/99. This server runs inside your browser; nothing goes over the network.</p>
      </div>
      {res && <div className="card space-y-2" key={res.n}>
        <p className="text-sm">Client <span className="text-cyan">→</span> Server</p><pre className="mono overflow-x-auto text-xs">{res.req}</pre>
        <p className="border-t border-line pt-2 text-sm">Server <span className="text-cyan">→</span> Client</p>
        <p className={`mono font-bold ${res.status < 300 ? 'text-good' : 'text-warm'}`} role="status">{res.status} {phrase[res.status]}</p>
        {res.body !== null && <pre className="mono overflow-x-auto text-xs">{JSON.stringify(res.body, null, 2)}</pre>}
      </div>}
      <div className="card"><b>Server data</b><pre className="mono text-xs">{JSON.stringify(db)}</pre></div>
    </div>
  );
}

const names = ['Asha', 'Ben', 'Chen', 'Dev', 'Elif', 'Farid', 'Gita', 'Hugo', 'Isha', 'Jon', 'Kavi', 'Lina'];
const tables: Record<string, Row[]> = {
  users: names.map((name, i) => ({ id: i + 1, name, city: ['Pune', 'Delhi', 'Goa'][i % 3], age: 19 + ((i * 7) % 23) })),
  orders: Array.from({ length: 10 }, (_, i) => ({ id: 100 + i, user_id: ((i * 5) % 12) + 1, total: 150 + ((i * 137) % 900) })),
};
export function SqlLab() {
  const [q, setQ] = useState("SELECT name, age FROM users WHERE city = 'Pune' ORDER BY age DESC");
  let rows: Row[] = [], error = '';
  try { rows = sql(q, tables); } catch (e) { error = (e as Error).message; }
  return (
    <div className="card space-y-3">
      <textarea id="sql-q" className="field mono py-2 text-sm" rows={3} value={q} onChange={e => setQ(e.target.value)} spellCheck={false} aria-label="SQL query" />
      <div className="flex flex-wrap gap-2">{['SELECT * FROM users LIMIT 5', 'SELECT COUNT(*) FROM users WHERE age > 30', 'SELECT * FROM orders WHERE total >= 500 ORDER BY total', 'SELECT name FROM users WHERE id = 6'].map(e => <button key={e} className="chip mono !h-auto py-1 text-left" onClick={() => setQ(e)}>{e}</button>)}</div>
      {error ? <p className="text-sm text-warm" role="alert">{error}</p> : <>
        <p className="mono text-xs text-mute" role="status">{rows.length} rows</p>
        <div className="overflow-x-auto"><table className="mono w-full text-sm"><thead><tr>{Object.keys(rows[0] ?? {}).map(k => <th key={k} className="pr-4 text-left text-cyan">{k}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i} className="border-t border-line">{Object.values(r).map((v, k) => <td key={k} className="py-1 pr-4">{v}</td>)}</tr>)}</tbody></table></div>
      </>}
      <p className="text-xs text-mute">Tables: users(id, name, city, age) and orders(id, user_id, total). A small teaching subset of SQL: no joins, grouping or writes.</p>
    </div>
  );
}

export function IndexLab() {
  const N = 64;
  const [target, setTarget] = useState(47);
  const [mode, setMode] = useState('scan');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const visits: number[] = [];
  if (mode === 'scan') for (let i = 1; i <= target; i++) visits.push(i);
  else { let lo = 1, hi = N; while (lo <= hi) { const mid = (lo + hi) >> 1; visits.push(mid); if (mid === target) break; if (mid < target) lo = mid + 1; else hi = mid - 1; } }
  useEffect(() => {
    if (!playing) return;
    if (step >= visits.length) { setPlaying(false); return; }
    const id = setTimeout(() => setStep(step + 1), mode === 'scan' ? 90 : 700);
    return () => clearTimeout(id);
  });
  const reset = () => { setStep(0); setPlaying(false); };
  return (
    <div className="card space-y-3">
      <p className="text-sm text-mute">Find the row with a given id in a table of 64 rows stored in id order.</p>
      <Chips label="Method" value={mode} onChange={v => { setMode(v); reset(); }} options={[{ v: 'scan', label: 'Sequential scan' }, { v: 'index', label: 'Sorted index' }]} />
      <Slider label="Find id" value={target} min={1} max={N} step={1} onChange={v => { setTarget(v); reset(); }} />
      <div className="grid grid-cols-8 gap-1">{Array.from({ length: N }, (_, i) => i + 1).map(id => { const at = visits.indexOf(id); const seen = at >= 0 && at < step; return <span key={id} className={`mono rounded border py-1 text-center text-xs ${seen ? (id === target ? 'border-good bg-good text-bg' : 'border-cyan text-cyan') : 'border-line text-mute'}`}>{id}</span>; })}</div>
      <div className="flex gap-2"><button className="btn btn-primary" onClick={() => { setStep(0); setPlaying(true); }}>▶ Search</button><button className="btn" onClick={reset}>Reset</button></div>
      <p className="mono text-sm" role="status">{step} rows examined{step >= visits.length ? `. Found id ${target}.` : ''}</p>
      <p className="text-xs text-mute">The index is shown as binary search, which halves the range each step. Real databases usually use B-trees: the same narrowing idea with many keys per page.</p>
    </div>
  );
}

export function TransactionLab() {
  const [bal, setBal] = useState([500, 200]);
  const [atomic, setAtomic] = useState(true);
  const [crash, setCrash] = useState(true);
  const [amount, setAmount] = useState(100);
  const [log, setLog] = useState<string[]>([]);
  const run = () => {
    const [a, b] = bal;
    const l = [atomic ? 'BEGIN' : 'no transaction'];
    if (amount > a) { setLog([...l, 'Check failed: insufficient funds', atomic ? 'ROLLBACK' : 'stopped']); return; }
    l.push(`Asha: ${a} → ${a - amount}`);
    if (crash) {
      l.push('Crash before crediting Ben!');
      if (atomic) l.push('Recovery: ROLLBACK, Asha is restored'); else { setBal([a - amount, b]); l.push(`Money lost: ${amount} left Asha and never reached Ben`); }
    } else { l.push(`Ben: ${b} → ${b + amount}`, atomic ? 'COMMIT' : 'done'); setBal([a - amount, b + amount]); }
    setLog(l);
  };
  return (
    <div className="card space-y-3">
      <div className="grid grid-cols-3 gap-2 text-center">{[['Asha', bal[0]], ['Ben', bal[1]], ['Total', bal[0] + bal[1]]].map(([n, v]) => <div key={n} className="rounded-lg bg-raise p-2"><span className="block text-xs text-mute">{n}</span><b className={`mono ${n === 'Total' && v !== 700 ? 'text-warm' : ''}`}>{v}</b></div>)}</div>
      <Slider label="Transfer amount" value={amount} min={50} max={600} step={50} onChange={setAmount} />
      <label className="flex gap-2 text-sm"><input type="checkbox" className="size-5" checked={atomic} onChange={e => setAtomic(e.target.checked)} />Use a transaction</label>
      <label className="flex gap-2 text-sm"><input type="checkbox" className="size-5" checked={crash} onChange={e => setCrash(e.target.checked)} />Crash halfway</label>
      <div className="flex gap-2"><button className="btn btn-primary" onClick={run}>Transfer</button><button className="btn" onClick={() => { setBal([500, 200]); setLog([]); }}>Reset</button></div>
      <ol className="mono space-y-1 text-xs" aria-live="polite">{log.map((l, i) => <li key={i}>{l}</li>)}</ol>
    </div>
  );
}

export function DockerLab() {
  const [images, setImages] = useState<string[]>([]);
  const [boxes, setBoxes] = useState<{ id: number; image: string; up: boolean }[]>([]);
  const [next, setNext] = useState(1);
  const [app, setApp] = useState('nginx');
  const [log, setLog] = useState('Start by pulling an image from the registry.');
  return (
    <div className="space-y-3">
      <div className="card space-y-2"><b>Registry</b>
        <Chips label="Image" value={app} onChange={setApp} options={['nginx', 'postgres', 'node'].map(v => ({ v, label: v }))} />
        <button className="btn" onClick={() => { setLog(images.includes(app) ? `docker pull ${app}: already up to date` : `docker pull ${app}: downloaded`); setImages(i => i.includes(app) ? i : [...i, app]); }}>docker pull {app}</button>
      </div>
      <div className="card space-y-2"><b>Local images</b>
        {images.length === 0 && <p className="text-sm text-mute">None yet.</p>}
        {images.map(im => <div key={im} className="flex flex-wrap items-center gap-2"><span className="mono flex-1">{im}:latest</span>
          <button className="btn" onClick={() => { setBoxes(b => [...b, { id: next, image: im, up: true }]); setNext(next + 1); setLog(`docker run ${im}: started container c${next}`); }}>Run</button>
          <button className="btn" onClick={() => boxes.some(b => b.image === im) ? setLog(`Error: remove the containers using ${im} first`) : (setImages(i => i.filter(x => x !== im)), setLog(`docker rmi ${im}: removed`))}>Remove</button></div>)}
      </div>
      <div className="card space-y-2"><b>Containers (share the host kernel)</b>
        {boxes.length === 0 && <p className="text-sm text-mute">None yet. Run an image twice to get two independent containers.</p>}
        {boxes.map(c => <div key={c.id} className={`flex flex-wrap items-center gap-2 rounded-lg border p-2 ${c.up ? 'border-good' : 'border-line'}`}><span className="mono flex-1 text-sm">c{c.id} · {c.image} · {c.up ? 'running' : 'stopped'}</span>
          <button className="btn" onClick={() => { setBoxes(b => b.map(x => x.id === c.id ? { ...x, up: !x.up } : x)); setLog(`docker ${c.up ? 'stop' : 'start'} c${c.id}`); }}>{c.up ? 'Stop' : 'Start'}</button>
          <button className="btn" onClick={() => c.up ? setLog(`Error: stop c${c.id} before removing it`) : (setBoxes(b => b.filter(x => x.id !== c.id)), setLog(`docker rm c${c.id}: removed`))}>Remove</button></div>)}
        <div className="rounded bg-raise p-2 text-center text-xs text-mute">Host operating system kernel</div>
      </div>
      <p className="mono card text-xs" role="status">{log}</p>
      <div className="card overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left"><th /><th>Container</th><th>Virtual machine</th></tr></thead><tbody>{[['Own OS kernel', 'No', 'Yes'], ['Typical start', 'Seconds or less', 'Tens of seconds or more'], ['Size', 'Often MBs', 'Often GBs'], ['Isolation', 'Process level', 'Stronger, hardware level']].map(r => <tr key={r[0]} className="border-t border-line">{r.map((c, i) => <td key={i} className={i ? 'py-1' : 'py-1 text-mute'}>{c}</td>)}</tr>)}</tbody></table></div>
    </div>
  );
}

export function BalancerLab() {
  const [up, setUp] = useState([true, true, true]);
  const [load, setLoad] = useState([0, 0, 0]);
  const [algo, setAlgo] = useState('rr');
  const [turn, setTurn] = useState(0);
  const [msg, setMsg] = useState('Send some requests.');
  const send = (n: number) => {
    const l = [...load]; let t = turn, last = -1;
    for (let i = 0; i < n; i++) {
      const alive = [0, 1, 2].filter(s => up[s]);
      if (!alive.length) { setMsg('503 Service Unavailable: no healthy server'); return; }
      last = algo === 'rr' ? alive[t++ % alive.length] : alive.reduce((a, b) => (l[b] < l[a] ? b : a));
      l[last]++;
    }
    setLoad(l); setTurn(t); setMsg(`Last request went to server ${last + 1}`);
  };
  return (
    <div className="card space-y-3">
      <Chips label="Strategy" value={algo} onChange={setAlgo} options={[{ v: 'rr', label: 'Round robin' }, { v: 'least', label: 'Least requests' }]} />
      {up.map((alive, s) => <div key={s} className="flex items-center gap-2"><button className={`chip ${alive ? 'chip-on' : ''}`} aria-pressed={alive} onClick={() => setUp(u => u.map((v, i) => i === s ? !v : v))}>Server {s + 1} {alive ? 'up' : 'down'}</button><div className="h-4 flex-1 rounded bg-raise"><div className="h-full rounded bg-blue" style={{ width: `${Math.min(100, load[s] * 4)}%` }} /></div><span className="mono w-8 text-right">{load[s]}</span></div>)}
      <div className="flex flex-wrap gap-2"><button className="btn btn-primary" onClick={() => send(1)}>Send 1</button><button className="btn" onClick={() => send(10)}>Send 10</button><button className="btn" onClick={() => { setLoad([0, 0, 0]); setTurn(0); }}>Reset</button></div>
      <p className="text-sm" role="status">{msg}</p>
    </div>
  );
}

type Commit = { id: number; parents: number[]; lane: number };
export function GitLab() {
  const start = { commits: [{ id: 1, parents: [], lane: 0 }] as Commit[], heads: { main: 1 } as Record<string, number>, head: 'main' };
  const [g, setG] = useState(start);
  const [msg, setMsg] = useState('');
  const names = Object.keys(g.heads);
  const add = (parents: number[]) => {
    const id = g.commits.length + 1;
    setG({ ...g, commits: [...g.commits, { id, parents, lane: names.indexOf(g.head) }], heads: { ...g.heads, [g.head]: id } });
  };
  const ancestors = (id: number): number[] => [id, ...g.commits[id - 1].parents.flatMap(ancestors)];
  const merge = (other: string) => {
    const mine = g.heads[g.head], theirs = g.heads[other];
    if (ancestors(mine).includes(theirs)) return setMsg('Already up to date.');
    if (ancestors(theirs).includes(mine)) { setMsg(`Fast-forward: ${g.head} moved to c${theirs}.`); return setG({ ...g, heads: { ...g.heads, [g.head]: theirs } }); }
    setMsg(`Merge commit created with two parents.`); add([mine, theirs]);
  };
  return (
    <div className="card space-y-3">
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" disabled={g.commits.length >= 14} onClick={() => { setMsg(''); add([g.heads[g.head]]); }}>git commit</button>
        <button className="btn" disabled={names.length >= 3} onClick={() => { const n = names.length === 1 ? 'feature' : 'fix'; setG({ ...g, heads: { ...g.heads, [n]: g.heads[g.head] }, head: n }); setMsg(`Created and switched to ${n}.`); }}>New branch</button>
        {names.filter(n => n !== g.head).map(n => <button key={n} className="btn" onClick={() => merge(n)}>merge {n}</button>)}
        <button className="btn" onClick={() => { setG(start); setMsg(''); }}>Reset</button>
      </div>
      <Chips label="Current branch" value={g.head} onChange={h => setG({ ...g, head: h })} options={names.map(v => ({ v, label: v }))} />
      <div className="overflow-x-auto"><svg width={g.commits.length * 48 + 20} height="120" role="img" aria-label={names.map(n => `${n} at commit ${g.heads[n]}`).join(', ')}>
        {g.commits.map(c => c.parents.map(p => <line key={`${c.id}-${p}`} x1={p * 48 - 24} y1={20 + g.commits[p - 1].lane * 36} x2={c.id * 48 - 24} y2={20 + c.lane * 36} stroke="var(--color-line)" strokeWidth="2" />))}
        {g.commits.map(c => <g key={c.id}><circle cx={c.id * 48 - 24} cy={20 + c.lane * 36} r="14" fill={g.heads[g.head] === c.id ? 'var(--color-blue)' : 'var(--color-raise)'} stroke="var(--color-cyan)" /><text x={c.id * 48 - 24} y={24 + c.lane * 36} textAnchor="middle" fontSize="11" fill="var(--color-ink)">c{c.id}</text></g>)}
      </svg></div>
      <p className="mono text-xs">{names.map(n => `${n} → c${g.heads[n]}${n === g.head ? ' (HEAD)' : ''}`).join('  ·  ')}</p>
      <p className="text-sm text-mute" role="status">{msg || 'Commit, branch, commit on both, then merge.'}</p>
    </div>
  );
}

const b64 = (s: string | ArrayBuffer) => {
  const bytes = typeof s === 'string' ? new TextEncoder().encode(s) : new Uint8Array(s);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
export function JwtLab() {
  const [user, setUser] = useState('asha');
  const [role, setRole] = useState('reader');
  const [secret, setSecret] = useState('demo-secret');
  const [token, setToken] = useState('');
  const [check, setCheck] = useState('');
  const [verdict, setVerdict] = useState('');
  const sign = async (data: string) => {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret || ' '), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return b64(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data)));
  };
  const issue = async () => {
    try {
      const data = `${b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))}.${b64(JSON.stringify({ sub: user, role }))}`;
      const t = `${data}.${await sign(data)}`; setToken(t); setCheck(t); setVerdict('');
    } catch { setVerdict('This browser does not allow cryptography here.'); }
  };
  const tamper = () => { const [h, , s] = token.split('.'); setCheck(`${h}.${b64(JSON.stringify({ sub: user, role: 'admin' }))}.${s}`); setVerdict(''); };
  const verify = async () => {
    const [h, p, s] = check.split('.');
    try { setVerdict(s && (await sign(`${h}.${p}`)) === s ? 'Signature valid. The server can trust these claims.' : 'Signature invalid. Reject the request.'); } catch { setVerdict('Could not verify.'); }
  };
  return (
    <div className="card space-y-3">
      {([['User', user, setUser], ['Role', role, setRole], ['Server secret (HS256)', secret, setSecret]] as const).map(([l, v, set]) => <label key={l} className="block text-sm text-mute">{l}<input id={`jwt-${l}`} className="field" value={v} onChange={e => set(e.target.value)} /></label>)}
      <div className="flex flex-wrap gap-2"><button className="btn btn-primary" onClick={issue}>Issue token</button><button className="btn" onClick={tamper} disabled={!token}>Change role to admin</button><button className="btn" onClick={verify} disabled={!check}>Verify</button></div>
      {check && <><p className="mono break-all text-xs">{check.split('.').map((part, i) => <span key={i} className={['text-warm', 'text-violet', 'text-cyan'][i]}>{i > 0 && '.'}{part}</span>)}</p><p className="mono text-xs text-mute">payload: {(() => { try { return atob(check.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')); } catch { return '?'; } })()}</p></>}
      <p className="text-sm" role="status">{verdict}</p>
      <p className="text-xs text-mute">Anyone can read the payload, so never put secrets in it. Real tokens also carry an expiry. Use a maintained library in production, and never a real secret here.</p>
    </div>
  );
}
