// Checks the Learning Center against a real model, through the same code the page uses (Learn.ai.asker, solve, verify).
// It does not change anything: it prints what a person should look at.
//   node scripts/ai-check.mjs [--model mistral-small3.2:24b-48k] [--topic drone-part107] [--limit 0] [--write]
//   --topic    blind-solve that built-in topic's questions; every disagreement with the stored answer is listed
//   --write    also write 2 new questions for the topic and put them through the full pipeline (format, 2 blind solves, fact check)
// Uses a local Ollama (http://127.0.0.1:11434), so it is free and nothing leaves the machine. Not part of verify:
// a model's answer is a second opinion, not proof, and the first call can take minutes while the model loads.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const model = arg('model', 'mistral-small3.2:24b-48k'), topic = arg('topic', 'drone-part107'), limit = +arg('limit', 0);
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
for (const src of [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(s => /^learn/.test(s)))
  vm.runInThisContext(fs.readFileSync(path.join(ROOT, src), 'utf8'), { filename: src });
const { ai } = Learn, p = Learn.builtins.find(x => x.id === topic);
if (!p) { console.error(`No built-in topic "${topic}". Topics: ${Learn.builtins.map(x => x.id).join(', ')}`); process.exit(2); }
const ask = ai.asker({ provider: 'ollama', ollama: 'http://127.0.0.1:11434', ollamaModel: model, ollamaVerifier: model });

const qs = p.questions.filter(Learn.isMC).slice(0, limit || undefined), off = [], failed = [];
console.log(`Blind-solving ${qs.length} questions of ${p.id} with ${model}…`);
const t0 = Date.now();
await ai.each(qs, 2, async (q, i) => {
  let r;
  try { r = await ai.solve(ask, 'main', q); } catch (e) { failed.push(`${q.id}: ${e.message}`); return; }
  if (!r.pass) off.push(`${q.id}: ${q.q}\n    stored answer: ${q.choices[q.answer]}\n    model: ${r.detail}`);
  if ((i + 1) % 20 === 0) console.log(`  ${i + 1}/${qs.length}`);
});
// A call that failed is not a disagreement: say so, and fail the run, instead of listing it as a wrong answer.
const solved = qs.length - failed.length;
console.log(`\n${solved - off.length} of ${solved} solved agree (${Math.round((Date.now() - t0) / 1000)} s). Check each disagreement against the cited source:\n`);
off.sort().forEach(s => console.log(`- ${s}\n`));
if (failed.length) { console.error(`${failed.length} calls failed, so those questions were not checked:\n  ${failed.slice(0, 5).join('\n  ')}`); process.exit(1); }

if (process.argv.includes('--write')) {
  const area = Object.keys(p.areas)[0], sources = (p.sources || []).map(s => s.label);
  const context = `${p.title}\nOfficial sources to base every question on: ${sources.join('; ')}`;
  console.log(`Writing 2 questions for "${p.areas[area]}" and verifying them…`);
  for (const c of await ai.generate(ask, { topic: p.title, area: p.areas[area], count: 2, sources })) {
    const r = await ai.verify(ask, c, context);
    console.log(`\n${r.ok ? 'VERIFIED' : 'REJECTED'}: ${c.q}\n  answer: ${c.choices[c.answer]}\n  hint: ${c.hint}\n${r.checks.map(x => `  ${x.pass ? '✓' : '✗'} ${x.name}: ${x.detail}`).join('\n')}`);
  }
}
