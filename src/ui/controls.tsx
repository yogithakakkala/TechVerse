import { useState, type ReactNode } from 'react';

export const fmt = (n: number, d = 2) => (Math.abs(n) < 0.005 ? 0 : n).toFixed(d).replace('-', '−');

export function Slider({ label, value, min, max, step = 0.1, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="flex justify-between text-sm"><span className="text-mute">{label}</span><span className="mono">{fmt(value)}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} />
    </label>
  );
}

export function Chips<T extends string | number>({ options, value, onChange, label }: { options: { v: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map(o => <button key={String(o.v)} className={`chip ${o.v === value ? 'chip-on' : ''}`} aria-pressed={o.v === value} onClick={() => onChange(o.v)}>{o.label}</button>)}
    </div>
  );
}

export interface Question { q: string; options: string[]; answer: number; why: string }
export function Quiz({ questions, onPass }: { questions: Question[]; onPass: () => void }) {
  const [picks, setPicks] = useState<Record<number, number>>({});
  const right = questions.filter((q, i) => picks[i] === q.answer).length;
  const pick = (i: number, k: number) => {
    const next = { ...picks, [i]: k };
    setPicks(next);
    if (questions.every((q, n) => next[n] === q.answer)) onPass();
  };
  return (
    <div className="space-y-4">
      {questions.map((q, i) => (
        <fieldset key={q.q} className="card">
          <legend className="sr-only">Question {i + 1}</legend>
          <p className="mb-3 font-medium">{i + 1}. {q.q}</p>
          <div className="grid gap-2">
            {q.options.map((o, k) => {
              const chosen = picks[i] === k;
              return <button key={o} className={`btn !justify-start py-2 text-left ${chosen ? (k === q.answer ? '!border-good text-good' : '!border-warm text-warm') : ''}`} onClick={() => pick(i, k)}>{chosen ? (k === q.answer ? '✓' : '✗') : '○'} {o}</button>;
            })}
          </div>
          {picks[i] !== undefined && <p className="mt-3 text-sm text-mute" role="status">{picks[i] === q.answer ? q.why : 'Not quite. Try another answer.'}</p>}
        </fieldset>
      ))}
      <p className="mono text-sm" role="status">{right} of {questions.length} correct</p>
    </div>
  );
}

export const Note = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="card"><h3 className="mb-1 text-base font-bold">{title}</h3><div className="text-sm text-mute">{children}</div></div>
);
