#!/usr/bin/env node
// Copy project exports into the site.
//   npm run sync -- "<folder of exports>"            every export in that folder
//   npm run sync -- "<folder of exports>/<project>"  one export
//
// For each export (a folder with project.json):
//   project.json, project.id.json, CASE_STUDY.md, CASE_STUDY.id.md, screenshots/, assets/
//     -> content/projects/<slug>/
//   the folder holding demo.entry (demo/ or e.g. demo/app/), unchanged
//     -> public/demos/<slug>/
// Nothing else is copied: EXPORT_NOTES.md, build scripts and fixtures outside the
// demo's entry folder stay in the export.
import fs from 'node:fs';
import path from 'node:path';
import { readJson, checkProject, ContractError } from '../schema/project.mjs';

const root = path.resolve(import.meta.dirname, '..');
const src = process.argv[2];
if (!src) {
  console.error('Usage: npm run sync -- "<folder of exports, or one export folder>"');
  process.exit(1);
}
const srcAbs = path.resolve(src);
if (!fs.existsSync(srcAbs)) {
  console.error(`Not found: ${srcAbs}`);
  process.exit(1);
}

const exportsToSync = fs.existsSync(path.join(srcAbs, 'project.json'))
  ? [srcAbs]
  : fs
      .readdirSync(srcAbs, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !/^[._]/.test(d.name))
      .map((d) => path.join(srcAbs, d.name))
      .filter((d) => fs.existsSync(path.join(d, 'project.json')));

if (!exportsToSync.length) {
  console.error(`No export folders with a project.json in ${srcAbs}`);
  process.exit(1);
}

const copy = (from, to) => fs.cpSync(from, to, { recursive: true, force: true });
let failed = 0;

for (const dir of exportsToSync) {
  const file = path.join(dir, 'project.json');
  try {
    const json = readJson(file);
    // Validate before touching the site. Folder name and demo checks happen after copying.
    const { data, warnings } = checkProject(json, file, null);
    for (const f of data.screenshots) {
      if (!fs.existsSync(path.join(dir, f.file))) throw new ContractError(file, [`${f.file} does not exist`]);
    }
    const entryDir = path.join(dir, path.dirname(data.demo.entry));
    if (!fs.existsSync(path.join(dir, data.demo.entry))) throw new ContractError(file, [`demo.entry: ${data.demo.entry} does not exist`]);
    if (!fs.existsSync(path.join(dir, 'CASE_STUDY.md'))) throw new ContractError(file, ['CASE_STUDY.md is missing']);

    const contentDir = path.join(root, 'content', 'projects', data.slug);
    const demoDir = path.join(root, 'public', 'demos', data.slug);
    fs.rmSync(contentDir, { recursive: true, force: true });
    fs.rmSync(demoDir, { recursive: true, force: true });
    fs.mkdirSync(contentDir, { recursive: true });

    for (const name of ['project.json', 'project.id.json', 'CASE_STUDY.md', 'CASE_STUDY.id.md']) {
      if (fs.existsSync(path.join(dir, name))) copy(path.join(dir, name), path.join(contentDir, name));
    }
    for (const name of ['screenshots', 'assets']) {
      if (fs.existsSync(path.join(dir, name))) copy(path.join(dir, name), path.join(contentDir, name));
    }
    copy(entryDir, demoDir);

    const size = dirSize(demoDir);
    console.log(`ok  ${data.slug}  (${path.basename(dir)}): demo ${(size / 1e6).toFixed(1)} MB from ${path.dirname(data.demo.entry)}/`);
    for (const w of warnings) console.log(`    note: ${w}`);
  } catch (e) {
    failed++;
    console.error(`FAIL ${path.basename(dir)}${e instanceof ContractError ? e.message : `\n  ${e.stack}`}`);
  }
}

function dirSize(d) {
  return fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => {
    const p = path.join(d, e.name);
    return n + (e.isDirectory() ? dirSize(p) : fs.statSync(p).size);
  }, 0);
}

if (failed) {
  console.error(`\n${failed} export(s) failed. Fix the export (not the site) and run sync again.`);
  process.exit(1);
}
console.log('\nNext: npm run build');
