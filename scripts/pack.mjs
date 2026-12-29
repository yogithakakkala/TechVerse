// Turns the single-file build into the fragment an Artifact page expects.
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('dist/index.html', 'utf8');
const pick = re => { const m = html.match(re); if (!m) throw new Error(`missing ${re}`); return m[0]; };
const script = pick(/<script type="module"[^>]*>[\s\S]*?<\/script>/);
const rest = html.replace(script, () => '');
const grab = re => { const m = rest.match(re); if (!m) throw new Error(`missing ${re}`); return m[0]; };
writeFileSync('dist/techverse.html', [
  grab(/<title>.*?<\/title>/), grab(/<meta name="claude:search"[^>]*>/), grab(/<meta name="claude:viewport-fit-sides"[^>]*>/),
  grab(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/), grab(/<style[^>]*>[\s\S]*?<\/style>/),
  '<div id="root"></div>', script,
].join('\n'));
