import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { parseLessons } from '../src/content/lessons';
import { topicById } from '../src/content/catalog';

const dir = 'src/content/text';
it('every lesson is complete and matches a topic', () => {
  for (const f of readdirSync(dir)) {
    for (const [id, l] of Object.entries(parseLessons(readFileSync(`${dir}/${f}`, 'utf8')))) {
      expect(topicById[id], id).toBeDefined();
      expect(l.why && l.when && l.limits && l.brief && l.other, id).toBeTruthy();
      expect(l.nodes.length >= 3 && l.nodes.length <= 6 && l.nodes.every(n => n.info), `${id} nodes`).toBe(true);
      expect(l.steps.length >= 4 && l.steps.every(s => l.nodes[s.from] && l.nodes[s.to] && s.detail), `${id} steps`).toBe(true);
      expect(l.uses.length, `${id} uses`).toBe(3);
      expect(l.compare.length === 3 && l.compare.every(r => r[2]), `${id} compare`).toBe(true);
      expect(l.quiz.length === 3 && l.quiz.every(q => q.why && q.options.every(Boolean) && new Set(q.options).size === 3), `${id} quiz`).toBe(true);
      expect(l.tasks.length, `${id} tasks`).toBe(3);
    }
  }
});
