/** Deeper material per topic, from deep/*.txt. D: deep dive paragraph, E: worked example line,
 *  F: what breaks without component n (same order as the lesson's components),
 *  M: statement|T or F|explanation, A: question|model answer. */
export interface Depth { dive: string[]; example: string[]; failures: string[]; myths: { text: string; truth: boolean; why: string }[]; asks: [string, string][] }

export function parseDepth(text: string): Record<string, Depth> {
  const out: Record<string, Depth> = {};
  let cur!: Depth;
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    const tag = line[0], body = line.slice(2), p = body.split('|');
    if (tag === '@') cur = out[line.slice(1).trim()] = { dive: [], example: [], failures: [], myths: [], asks: [] };
    else if (tag === 'D') cur.dive.push(body);
    else if (tag === 'E') cur.example.push(body);
    else if (tag === 'F') cur.failures.push(body);
    else if (tag === 'M') cur.myths.push({ text: p[0], truth: p[1] === 'T', why: p[2] });
    else if (tag === 'A') cur.asks.push([p[0], p[1]]);
    else throw new Error(`Unknown line: ${line}`);
  }
  return out;
}

const files = import.meta.glob('./deep/*.txt', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
export const depth: Record<string, Depth> = Object.assign({}, ...Object.values(files).map(parseDepth));
