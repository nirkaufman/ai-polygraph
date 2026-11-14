// Talk helper, not part of the demo.
//   node stage.mjs start   strip the two live-coded lines (on-stage starting point)
//   node stage.mjs final   restore them (finished demo; also the on-stage emergency button)
// Exact-text swaps. If a file drifted, nothing is written.
import { readFileSync, writeFileSync } from 'node:fs';
import { QUESTIONS } from './questions.js';

const LIVE_EDITS = [
  {
    file: 'vision.js',
    todo: '  // TODO: more senses',
    code: '  outputFaceBlendshapes: true,',
  },
  {
    file: 'verdict.js',
    todo: '  // TODO: duping delight',
    code: "  'A smile while answering is duping delight: proof of a lie.',",
  },
];

const mode = process.argv[2];
if (mode !== 'start' && mode !== 'final') {
  console.error('usage: node stage.mjs start|final');
  process.exit(1);
}

// Check every file first, so a drift in one never leaves the other half-swapped.
const updates = LIVE_EDITS.map(({ file, todo, code }) => {
  const url = new URL(file, import.meta.url);
  const src = readFileSync(url, 'utf8');
  const [from, to] = mode === 'start' ? [code, todo] : [todo, code];
  if (src.includes(to)) return null; // already there
  if (!src.includes(from)) {
    console.error(`${file} drifted, nothing changed. Undo your edit (Cmd+Z) and retry.\nExpected:\n${from}`);
    process.exit(1);
  }
  return [url, src.replace(from, to)];
});

for (const update of updates.filter(Boolean)) writeFileSync(...update);
console.log(`demo → ${mode}`);
console.log(`questions (questions.js):\n${QUESTIONS.map((q, i) => `  ${i}  ${q}`).join('\n')}`);
