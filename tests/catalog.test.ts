import { expect, it } from 'vitest';
import { paths, topicById, topics } from '../src/content/catalog';

it('has unique ids and no broken prerequisite or path links', () => {
  expect(new Set(topics.map(t => t.id)).size).toBe(topics.length);
  for (const t of topics) for (const n of t.needs) expect(topicById[n], `${t.id} -> ${n}`).toBeDefined();
  for (const p of paths) for (const s of p.steps) expect(topicById[s], `${p.id} -> ${s}`).toBeDefined();
});
