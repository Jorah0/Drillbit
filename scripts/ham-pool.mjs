// Builds learn/ham-technician.js from the official NCVEC Technician (Element 2) question pool, which is public domain.
//   1. Download the pool PDF from https://ncvec.org (Technician pool, 2026-2030 release).
//   2. pdftotext -layout pool.pdf pool.txt          (poppler; ships with Git for Windows as /mingw64/bin/pdftotext)
//   3. node scripts/ham-pool.mjs pool.txt
// The three schematic figures (T-1..T-3) are images in the PDF; they are kept as learn/figures/T-n.png.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SUBS = { T1: "Commission's rules", T2: 'Operating procedures', T3: 'Radio wave propagation', T4: 'Amateur radio practices',
  T5: 'Electrical principles', T6: 'Electronic and electrical components', T7: 'Practical circuits', T8: 'Signals and emissions',
  T9: 'Antennas and feed lines', T0: 'Safety' };
const txt = fs.readFileSync(process.argv[2], 'latin1').replace(/\r/g, '');
const fix = s => s.replace(/[�\x92\x93\x94\x96]/g, c => ({ '\x93': '"', '\x94': '"', '\x96': '-' })[c] ?? "'");
const noise = s => /^20\d\d-20\d\d Technician|^FCC Element 2|^Effective \d|^SUBELEMENT|^T\d[A-Z] [A-Z]|^\d+$|^~+End/.test(s);
// The syllabus at the top of the pool names each of the 35 groups; the app shows that title as a question's first hint.
const groups = {};
let open = null;   // a title wraps onto unindented lines; a blank, indented (page header) or SUBELEMENT line ends it
for (const l of txt.slice(0, txt.indexOf('T1A01 (')).split('\n')) {
  const m = l.match(/^(T\d[A-Z]) (.+)/);
  if (m) { open = groups[m[1]] ? null : m[1]; if (open) groups[open] = m[2]; }   // the first listing of a group wins
  else if (open && /^[^\s\f]/.test(l) && !/^SUBELEMENT/.test(l)) groups[open] += ' ' + l;
  else open = null;
}
for (const g in groups) groups[g] = fix(groups[g].replace(/\s+/g, ' ').trim());
// Questions whose answer is named in their group's title (so the app cannot show that title) get their own hint.
// Each one points at the idea without naming the answer; the build fails if a hint contains its answer.
const HINTS = {
  T2B02: 'A continuous low-pitched tone, below normal speech audio, is sent the whole time you transmit; the receiver stays silent until it hears it.',
  T2B06: 'It is the same signalling a telephone keypad uses: each key sends a pair of tones at once.',
  T2C12: 'This service is set up by government emergency management, which registers its operators (ARES, by contrast, is run by the ARRL).',
  T3C04: 'Patches of unusually dense ionization form without warning in a low layer of the ionosphere, most often in late spring and summer.',
  T3C06: 'Temperature inversions in the lower atmosphere trap VHF and UHF signals and guide them along like a pipe.',
  T5A03: 'It is measured in amperes: how much charge passes a point each second.',
  T5A05: 'It is measured in volts and is also called electromotive force (EMF) or potential difference.',
  T5C01: 'It is measured in farads.',
  T5C03: 'It is measured in henrys, and a coil of wire has a lot of it.',
  T5D13: 'With only one path, every electron that passes through one part must pass through the next.',
  T5D14: 'Each component is connected directly across the same two points of the source.',
  T6A01: 'Its value is given in ohms, and it turns some electrical energy into heat.',
  T6A04: 'Its value is given in farads.',
  T6A05: 'Its value is given in farads, and it blocks DC while passing AC.',
  T6A06: 'Its value is given in henrys; a current through it builds a magnetic field.',
  T6A07: 'Its value is given in henrys, and it is often wound on a ferrite or iron core.',
  T6B02: 'It has an anode and a cathode, and conducts from anode to cathode only.',
  T6B03: 'A small current or voltage at one terminal controls a much larger flow between the other two.',
  T6B04: 'Think NPN or PNP.',
  T6B10: 'Look for the active device: the one that can turn a small signal into a larger one.',
  T6C01: 'It shows how the parts are connected, not where they sit physically.',
  T6D01: 'Diodes that let current through in one direction only turn AC into pulsing DC.',
  T6D04: 'Think of a test instrument with a digital readout of volts or amps.',
  T6D05: 'It holds the output steady even when the input or the load changes.',
  T6D06: 'Two coils share an iron core; the ratio of their turns sets the output voltage.',
  T6D09: 'Often called a chip: many transistors on one piece of silicon.',
  T7A01: 'How weak a signal can be and still be received; it is often given in microvolts.',
  T7A03: 'It combines two signals to produce their sum and difference frequencies.',
  T7A04: 'How well a receiver separates the wanted signal from strong ones on nearby frequencies; narrow filters improve it.',
  T7A05: 'Positive feedback around an amplifier keeps it producing a steady signal; a VFO is one.',
  T7A06: 'It shifts the radio\'s transmit and receive signals so that, for example, an HF rig can work a microwave band.',
  T7A08: 'AM, FM and single sideband are all ways of doing this.',
  T8A03: 'A narrow mode with no carrier, the one most HF voice contacts use; FM is for repeaters and local contacts.',
  T8C01: 'A directional antenna and a receiver give bearings from several places, and the source is where the lines cross (also called fox hunting).',
};
const qs = [], bad = [];
for (const raw of txt.slice(txt.indexOf('T1A01 (')).split('~~')) {
  const lines = raw.split('\n').map(s => s.trim()).filter(s => s && !noise(s));
  const at = lines.findIndex(l => /^T\d[A-Z]\d\d \(/.test(l));
  if (at < 0) continue;
  const [head, ...rest] = lines.slice(at);
  const h = head.match(/^(T\d[A-Z]\d\d) \(([A-D])\)\s*(?:\[([^\]]*)\])?/);
  const q = [], choices = [];
  for (const l of rest) {
    const o = l.match(/^([A-D])\. (.*)$/);
    if (o && choices.length === 'ABCD'.indexOf(o[1])) choices.push(o[2]);
    else if (choices.length) choices[choices.length - 1] += ' ' + l;
    else q.push(l);
  }
  if (!h || choices.length !== 4 || !q.length) { bad.push(head); continue; }
  const item = { id: h[1], area: h[1].slice(0, 2), group: h[1].slice(0, 3), q: fix(q.join(' ')),
    // The PDF's superscripts come out as plain digits: "I2 x R" is I² × R.
    choices: choices.map(c => fix(c).replace(/\b([IE])2\b/g, '$1²')), answer: 'ABCD'.indexOf(h[2]) };
  if (h[3]) item.ref = '47 CFR ' + h[3].replace(/(^|, )(?=\d)/g, '$1§');
  if (HINTS[item.id]) {
    item.hint = HINTS[item.id];
    if (item.hint.toLowerCase().includes(item.choices[item.answer].toLowerCase())) bad.push(`${item.id}: the hint names the answer`);
  }
  const fig = item.q.match(/figure (T-\d)/i);
  if (fig) item.img = `learn/figures/${fig[1].toUpperCase()}.png`;
  qs.push(item);
}
for (const id in HINTS) if (!qs.some(q => q.id === id)) bad.push(`hint for ${id}, which is not in the pool`);
const untitled = [...new Set(qs.map(q => q.group))].filter(g => !groups[g]);
if (untitled.length) bad.push(`no syllabus title for ${untitled.join(', ')}`);
if (bad.length || qs.length < 350) { console.error(`Parsed ${qs.length}, could not parse:\n  ${bad.join('\n  ')}`); process.exit(1); }
const pack = {
  id: 'ham-technician', title: 'Amateur radio: FCC Technician license (Element 2)', builtin: true,
  description: 'The complete official 2026-2030 Technician question pool (effective July 1, 2026 to June 30, 2030). The real exam draws 35 of these questions word for word, one from each of the 35 groups; 26 correct (74%) passes.',
  tags: ['ham radio', 'amateur radio', 'FCC', 'license', 'Technician', 'Element 2', 'radio', 'electronics'],
  // Official sources only: the pool itself (NCVEC) and the rules it tests (47 CFR Part 97, current text on eCFR).
  sources: [{ label: 'NCVEC: 2026-2030 Technician question pool', url: 'https://ncvec.org' }, { label: '47 CFR Part 97 (eCFR)', url: 'https://www.ecfr.gov/current/title-47/chapter-I/subchapter-D/part-97' },
    { label: 'FCC: Amateur Radio Service', url: 'https://www.fcc.gov/wireless/bureau-divisions/mobility-division/amateur-radio-service' }],
  exam: { perGroup: true, pass: 26, minutes: 0 },
  areas: SUBS, groups, questions: qs,
};
const out = path.join(ROOT, 'learn', 'ham-technician.js');
const json = JSON.stringify(pack).replace(/\},\{"id"/g, '},\n{"id"');   // one question per line keeps diffs readable
fs.writeFileSync(out, `// Generated by scripts/ham-pool.mjs from the NCVEC 2026-2030 Technician pool (public domain). Do not edit by hand.\nLearn.add(${json});\n`);
console.log(`Wrote ${qs.length} questions in ${new Set(qs.map(q => q.group)).size} groups to ${path.relative(ROOT, out)}`);
