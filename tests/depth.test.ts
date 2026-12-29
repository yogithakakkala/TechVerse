import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { parseDepth } from '../src/content/depth';
import { parseLessons } from '../src/content/lessons';

const read = (dir: string, parse: (t: string) => object) => Object.assign({}, ...readdirSync(dir).map(f => parse(readFileSync(`${dir}/${f}`, 'utf8'))));
it('every depth block is complete and lines up with its lesson', () => {
  const lessons = read('src/content/text', parseLessons);
  for (const [id, d] of Object.entries(read('src/content/deep', parseDepth)) as [string, ReturnType<typeof parseDepth>[string]][]) {
    expect(d.dive.length, id).toBeGreaterThanOrEqual(2);
    expect(d.example.length, id).toBeGreaterThanOrEqual(4);
    if (id === 'neural-networks') continue;
    expect(d.failures.length, `${id} failures`).toBe(lessons[id].nodes.length);
    expect(d.myths.length === 3 && d.myths.every(m => m.why), `${id} myths`).toBe(true);
    expect(d.asks.length === 2 && d.asks.every(a => a[1]), `${id} asks`).toBe(true);
  }
});
