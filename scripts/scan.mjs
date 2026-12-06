#!/usr/bin/env node
// Privacy scan before publishing. Looks through the built site (dist/) and every file
// that will be committed for emails, phone numbers, long digit runs and private terms.
//
//   npm run scan -- --exports "<folder of exports>" [--terms "<file outside the repo>"]
//
// --exports  adds each export folder's own name when it differs from its slug (export
//            folders are often named after the client or the internal product) and prints
//            each export's "Never ship" section as a reminder of what to look for.
// --terms    a private list, one term per line (or /regex/flags), e.g. client names.
//            Keep it outside the repo: the repo is public.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const arg = (k) => {
  const i = process.argv.indexOf(k);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const exportsDir = arg('--exports');
const termsFile = arg('--terms');

// Values the exports document as invented, and the site's own contact address.
const EXPECTED = [
  { re: /^solaris\.automate@gmail\.com$/i, why: 'the site’s contact address' },
  { re: /@(contoh|hitungceria)\.demo$/i, why: 'invented demo domain (hitung-ceria notes)' },
  { re: /^nama@email\.com$/i, why: 'app placeholder text (hitung-ceria notes)' },
  { re: /^(\+?62|0)?812[-\s]?000\d{5}$/, why: 'invented 0812000xxxxx range' },
  { re: /^(\+?62|0)?812[-\s]?555\d{5}$/, why: 'invented 62812555xxxxx range (yoga notes)' },
  { re: /^0?812[-\s]?3000[-\s]?4455$/, why: 'invented studio number (yoga notes)' },
  { re: /^0881234567$/, why: 'invented bank account (yoga notes)' },
  { re: /^000-?000-?0000$/, why: 'invented "Bank Contoh" account (hitung-ceria notes)' },
  { re: /^(\+?62|0)?81230004455$/, why: 'invented studio number, international form (yoga notes)' },
  { re: /@([a-z0-9-]+\.)*sanggaryoga\.test$/i, why: 'invented .test domain (yoga demo)' },
  { re: /^081234567890$/, why: 'phone field placeholder text in the yoga app' },
];
const expected = (v, kind, file) =>
  EXPECTED.find((e) => e.re.test(v))?.why ??
  (kind === 'digits10+' && /demos\/[^/]+\/(.+\/)?assets\/[^/]+\.(js|css)$/.test(file) ? 'number inside minified demo library code' : undefined);

const terms = [];
if (termsFile) {
  for (const line of fs.readFileSync(termsFile, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const m = t.match(/^\/(.+)\/([a-z]*)$/);
    terms.push({ label: m ? t : `"${t}"`, re: m ? new RegExp(m[1], m[2].includes('g') ? m[2] : m[2] + 'g') : new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi') });
  }
}
const notes = [];
if (exportsDir) {
  for (const d of fs.readdirSync(exportsDir, { withFileTypes: true })) {
    if (!d.isDirectory() || d.name.startsWith('.')) continue;
    const pj = path.join(exportsDir, d.name, 'project.json');
    const slug = fs.existsSync(pj) ? JSON.parse(fs.readFileSync(pj, 'utf8').replace(/^﻿/, '')).slug : null;
    const name = d.name.replace(/^_/, '');
    if (name !== 'kits' && name !== slug) terms.push({ label: `export folder name "${name}"`, re: new RegExp(`\\b${name.replace(/[-_]/g, '[-_ ]?')}\\b`, 'gi') });
    if (d.name === '_kits') {
      for (const k of fs.readdirSync(path.join(exportsDir, d.name))) terms.push({ label: `kit folder name "${k}"`, re: new RegExp(`\\b${k}\\b`, 'gi') });
    }
    const n = path.join(exportsDir, d.name, 'EXPORT_NOTES.md');
    if (fs.existsSync(n)) {
      const m = fs.readFileSync(n, 'utf8').match(/## Never ship[^\n]*\n([\s\S]*?)(\n## |$)/);
      if (m) notes.push({ slug: slug ?? d.name, text: m[1].trim().split('\n').slice(0, 6).join(' ').replace(/\s+/g, ' ') });
    }
  }
}
// Kit folders named after a slug are fine.
const slugs = fs.readdirSync(path.join(root, 'content', 'projects'));
for (let i = terms.length - 1; i >= 0; i--) if (slugs.some((s) => terms[i].label.includes(`"${s}"`))) terms.splice(i, 1);

const TEXT = /\.(html?|js|mjs|cjs|css|json|txt|xml|svg|md|ts|astro|yml|yaml|webmanifest|map)$/i;
const RULES = [
  { kind: 'email', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g },
  { kind: 'phone', re: /(?<![\w.])(\+62|62|0)8\d{1,2}[-\s]?\d{3,4}[-\s]?\d{3,5}(?![\w.])/g },
  { kind: 'digits10+', re: /(?<![\w.])\d{10,}(?![\w.])/g },
];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (TEXT.test(e.name)) out.push(p);
  }
  return out;
}
const tracked = () => {
  try {
    const listed = execSync('git ls-files -co --exclude-standard', { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
    return listed.filter((f) => TEXT.test(f) && !f.startsWith('dist/')).map((f) => path.join(root, f));
  } catch {
    return [];
  }
};

function scan(label, files) {
  const found = new Map(); // key -> { kind, value, files:Set, why }
  for (const f of files) {
    const text = fs.readFileSync(f, 'utf8');
    const rel = path.relative(root, f).replace(/\\/g, '/');
    for (const r of RULES) {
      for (const m of text.matchAll(r.re)) {
        const v = m[0];
        if (r.kind === 'email' && /\.(png|jpe?g|svg|webp|avif|js|css)$/i.test(v)) continue; // asset names like icon@2x.png
        const key = `${r.kind}:${v}`;
        if (!found.has(key)) found.set(key, { kind: r.kind, value: v, files: new Set(), why: expected(v, r.kind, rel) });
        found.get(key).files.add(rel);
      }
    }
    for (const t of terms) {
      for (const m of text.matchAll(t.re)) {
        const key = `term:${t.label}:${m[0]}`;
        if (!found.has(key)) found.set(key, { kind: 'private term', value: `${m[0]}  (${t.label})`, files: new Set() });
        found.get(key).files.add(rel);
      }
    }
  }
  const rows = [...found.values()];
  const review = rows.filter((r) => !r.why);
  const ok = rows.filter((r) => r.why);
  console.log(`\n== ${label}: ${files.length} text files`);
  const show = (r) => `  ${r.kind.padEnd(12)} ${r.value}  [${[...r.files].slice(0, 3).join(', ')}${r.files.size > 3 ? `, +${r.files.size - 3} more` : ''}]`;
  console.log(`-- needs a look (${review.length})`);
  review.forEach((r) => console.log(show(r)));
  const grouped = new Map();
  ok.forEach((r) => grouped.set(r.why, [...(grouped.get(r.why) ?? []), r]));
  console.log(`-- expected (${ok.length})`);
  for (const [why, rs] of grouped) console.log(`  ${rs.length} × ${why}: ${rs.slice(0, 3).map((r) => r.value).join(', ')}${rs.length > 3 ? ', …' : ''}`);
  return review.length;
}

if (notes.length) {
  console.log('Never-ship lists from the exports (categories; the exports keep the exact strings private):');
  notes.forEach((n) => console.log(`  ${n.slug}: ${n.text.slice(0, 300)}${n.text.length > 300 ? '…' : ''}`));
}
console.log(`Private terms checked: ${terms.length ? terms.map((t) => t.label).join(', ') : 'none (pass --exports and/or --terms)'}`);

const distDir = path.join(root, 'dist');
let n = 0;
if (fs.existsSync(distDir)) n += scan('built site (dist/)', walk(distDir));
else console.log('\n(dist/ not found: run npm run build first)');
n += scan('files that will be committed', tracked());
console.log(n ? `\n${n} finding(s) need a look. Digit runs inside minified demo code are usually library constants.` : '\nNothing needs a look.');
