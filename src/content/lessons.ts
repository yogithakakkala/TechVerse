/** Lessons are written in a small line format (see text/*.txt) and parsed here. */
export interface Lesson {
  why: string; when: string; limits: string; other: string; brief: string; code: string;
  nodes: { label: string; info: string }[];
  steps: { from: number; to: number; title: string; detail: string }[];
  uses: [string, string][];
  compare: [string, string, string][];
  quiz: { q: string; options: string[]; answer: number; why: string }[];
  tasks: string[];
}

const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

export function parseLessons(text: string): Record<string, Lesson> {
  const out: Record<string, Lesson> = {};
  let cur!: Lesson;
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    if (line[0] === '@') {
      cur = out[line.slice(1).trim()] = { why: '', when: '', limits: '', other: '', brief: '', code: '', nodes: [], steps: [], uses: [], compare: [], quiz: [], tasks: [] };
      continue;
    }
    const tag = line[0], body = line.slice(2), p = body.split('|');
    if (tag === 'W') cur.why = body;
    else if (tag === 'H') cur.when = body;
    else if (tag === 'L') cur.limits = body;
    else if (tag === 'V') cur.other = body;
    else if (tag === 'P') cur.brief = body;
    else if (tag === 'T') cur.tasks.push(body);
    else if (tag === 'X') cur.code += (cur.code ? '\n' : '') + body;
    else if (tag === 'N') cur.nodes.push({ label: p[0], info: p[1] });
    else if (tag === 'S') { const [from, to] = p[0].split('>').map(Number); cur.steps.push({ from, to, title: p[1], detail: p[2] }); }
    else if (tag === 'U') cur.uses.push([p[0], p[1]]);
    else if (tag === 'C') cur.compare.push([p[0], p[1], p[2]]);
    else if (tag === 'Q') {
      // written as question|right|wrong|wrong|why; the right answer is moved to a stable pseudo-random slot
      const answer = hash(p[0]) % 3, options = [p[2], p[3]];
      options.splice(answer, 0, p[1]);
      cur.quiz.push({ q: p[0], options, answer, why: p[4] });
    } else throw new Error(`Unknown line: ${line}`);
  }
  return out;
}

const files = import.meta.glob('./text/*.txt', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
export const lessons: Record<string, Lesson> = Object.assign({}, ...Object.values(files).map(parseLessons));
