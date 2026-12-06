// The export contract: one folder per project, described by project.json.
// Shared by scripts/sync-exports.mjs, scripts/validate.mjs and the site itself,
// so a folder that passes here builds without code changes.
import { z } from 'zod';
import fs from 'node:fs';
import path from 'node:path';

const text = z.string().trim().min(1, 'must not be empty');
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'must be a 6-digit hex colour like #1877c2');
const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be lowercase letters, digits and hyphens (it becomes the URL)');

const demoPersona = z.union([
  slug.describe('persona id'),
  z.object({ id: slug, query: z.string().regex(/^\?/, 'must start with "?"').optional() }).passthrough(),
]);

export const projectSchema = z
  .object({
    slug,
    name: text,
    client: text,
    industry: text,
    year: z.number().int().min(2000).max(2100),
    role: text,
    durationWeeks: z.union([z.number().positive(), text]),
    liveUrl: z.string().url().nullable(),
    tagline: text,
    summary: text,
    problem: text,
    solution: text,
    outcomes: z.array(text).min(1, 'needs at least one outcome'),
    features: z
      .array(z.object({ title: text, description: text, persona: z.string().nullable().optional() }).passthrough())
      .min(1, 'needs at least one feature'),
    personas: z
      .array(z.object({ id: slug, label: text, description: text }).passthrough())
      .min(1, 'needs at least one persona'),
    stack: z
      .object({
        frontend: text,
        backend: text,
        database: text,
        hosting: text,
        other: z.array(text).default([]),
      })
      .passthrough(),
    highlights: z.array(text).min(1, 'needs at least one highlight'),
    screenshots: z
      .array(
        z
          .object({
            file: z.string().regex(/^screenshots\/[^/]+\.(png|jpe?g|webp|avif)$/i, 'must be a file in screenshots/ (png, jpg, webp or avif)'),
            caption: text,
            persona: z.string().nullable().optional(),
          })
          .passthrough(),
      )
      .min(1, 'needs at least one screenshot'),
    demo: z
      .object({
        type: text,
        entry: z.string().regex(/^demo\/(.+\/)?index\.html$/, 'must point at an index.html inside demo/, e.g. "demo/index.html"'),
        personas: z.array(demoPersona).min(1, 'needs at least one persona'),
        basePath: text,
      })
      .passthrough(),
    colors: z.object({ primary: hex, accent: hex, background: hex, text: hex }).passthrough(),
    fonts: z.array(z.string()).default([]),
    logo: z.string().nullable(),
    // Optional, site-only fields
    featured: z.boolean().optional(),
    order: z.number().optional(),
    stackTags: z.array(text).optional(),
  })
  .passthrough();

/** Fields a project.id.json may override for the Indonesian pages. */
export const translationSchema = z
  .object({
    name: text,
    client: text,
    industry: text,
    role: text,
    tagline: text,
    summary: text,
    problem: text,
    solution: text,
    outcomes: z.array(text),
    features: z.array(z.object({ title: text, description: text, persona: z.string().nullable().optional() }).passthrough()),
    personas: z.array(z.object({ id: slug, label: text, description: text }).passthrough()),
    highlights: z.array(text),
    screenshots: z.array(z.object({ file: z.string(), caption: text }).passthrough()),
  })
  .partial()
  .passthrough();

export const TODO_RE = /TODO\s*confirm/i;
export const isTodo = (v) => typeof v === 'string' && TODO_RE.test(v);

export function readJson(file) {
  // Some exports are saved with a UTF-8 BOM.
  const raw = fs.readFileSync(file, 'utf8').replace(/^﻿/, '');
  try {
    return JSON.parse(raw);
  } catch (e) {
    throw new ContractError(file, [`is not valid JSON: ${e.message}`]);
  }
}

export class ContractError extends Error {
  constructor(file, problems) {
    super(`\n${file}\n${problems.map((p) => `  - ${p}`).join('\n')}\n`);
    this.file = file;
    this.problems = problems;
  }
}

const fmtIssue = (i) => {
  const where = i.path.length ? i.path.join('.') : '(root)';
  const msg = i.code === 'invalid_type' && i.received === 'undefined' ? 'is missing' : i.message;
  return `${where}: ${msg}`;
};

/**
 * Parse and cross-check one project.json. `dir` is the folder holding it.
 * Returns { data, warnings } or throws ContractError listing every problem.
 */
export function checkProject(json, file, dir, { demoDir } = {}) {
  const parsed = projectSchema.safeParse(json);
  if (!parsed.success) throw new ContractError(file, parsed.error.issues.map(fmtIssue));
  const data = parsed.data;
  const problems = [];
  const warnings = [];
  const personaIds = new Set(data.personas.map((p) => p.id));

  data.demo.personas.forEach((p, i) => {
    const id = typeof p === 'string' ? p : p.id;
    if (!personaIds.has(id)) problems.push(`demo.personas.${i}: "${id}" is not one of personas[].id (${[...personaIds].join(', ')})`);
  });
  data.screenshots.forEach((s, i) => {
    if (s.persona && !personaIds.has(s.persona)) problems.push(`screenshots.${i}.persona: "${s.persona}" is not one of personas[].id`);
    if (dir && !fs.existsSync(path.join(dir, s.file))) problems.push(`screenshots.${i}.file: ${s.file} does not exist`);
  });
  data.features.forEach((f, i) => {
    if (f.persona && !personaIds.has(f.persona)) problems.push(`features.${i}.persona: "${f.persona}" is not one of personas[].id`);
  });
  if (dir && !fs.existsSync(path.join(dir, 'CASE_STUDY.md'))) problems.push('CASE_STUDY.md is missing next to project.json');
  if (dir && path.basename(dir) !== data.slug) problems.push(`slug "${data.slug}" must match its folder name "${path.basename(dir)}"`);
  if (data.demo.basePath.startsWith('/') && data.demo.basePath !== `/demos/${data.slug}/`) {
    problems.push(`demo.basePath "${data.demo.basePath}" is absolute but the demo is served at /demos/${data.slug}/`);
  }
  if (demoDir && !fs.existsSync(path.join(demoDir, 'index.html'))) {
    problems.push(`the demo is missing: expected ${path.relative(process.cwd(), path.join(demoDir, 'index.html'))} (run "npm run sync")`);
  }

  for (const [k, v] of Object.entries({ role: data.role, durationWeeks: data.durationWeeks })) {
    if (isTodo(v) || (k === 'durationWeeks' && typeof v === 'string')) warnings.push(`${k} is not confirmed yet, so it is hidden`);
  }
  data.outcomes.forEach((o, i) => isTodo(o) && warnings.push(`outcomes.${i} says "TODO confirm", so it is hidden`));
  if (problems.length) throw new ContractError(file, problems);
  return { data, warnings };
}
