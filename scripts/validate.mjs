#!/usr/bin/env node
// Runs before every build. Fails with a clear message when a project folder
// in content/projects/ breaks the export contract (schema/project.mjs).
// STRICT=1 also fails on fields still marked "TODO confirm".
import fs from 'node:fs';
import path from 'node:path';
import { readJson, checkProject, translationSchema, ContractError } from '../schema/project.mjs';

const root = path.resolve(import.meta.dirname, '..');
const base = path.join(root, 'content', 'projects');
const strict = process.env.STRICT === '1' || process.argv.includes('--strict');
const dirs = fs.existsSync(base)
  ? fs.readdirSync(base, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => path.join(base, d.name))
  : [];

if (!dirs.length) {
  console.error('No projects in content/projects/. Add one with: npm run sync -- "<folder of exports>"');
  process.exit(1);
}

let problems = 0;
let todo = 0;
for (const dir of dirs) {
  const file = path.join(dir, 'project.json');
  const rel = path.relative(root, file);
  try {
    if (!fs.existsSync(file)) throw new ContractError(rel, ['project.json is missing']);
    const { data, warnings } = checkProject(readJson(file), rel, dir, { demoDir: path.join(root, 'public', 'demos', path.basename(dir)) });
    const idFile = path.join(dir, 'project.id.json');
    if (fs.existsSync(idFile)) {
      const t = translationSchema.safeParse(readJson(idFile));
      if (!t.success) throw new ContractError(path.relative(root, idFile), t.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`));
    }
    todo += warnings.length;
    console.log(`ok  ${data.slug}${warnings.length ? `  (${warnings.length} unconfirmed, hidden)` : ''}`);
    for (const w of warnings) console.log(`    ${strict ? 'error' : 'note'}: ${w}`);
  } catch (e) {
    problems++;
    console.error(`FAIL${e instanceof ContractError ? e.message : `\n  ${e.stack}`}`);
  }
}

if (problems) {
  console.error(`\nBuild stopped: ${problems} project(s) break the export contract (see schema/project.mjs).`);
  process.exit(1);
}
if (strict && todo) {
  console.error(`\nBuild stopped (strict): ${todo} field(s) still say "TODO confirm".`);
  process.exit(1);
}
