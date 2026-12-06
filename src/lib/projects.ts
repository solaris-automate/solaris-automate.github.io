// Loads every project in content/projects/ through the export contract.
// No project is named in code: drop a folder in, rebuild.
import fs from 'node:fs';
import path from 'node:path';
import type { ImageMetadata } from 'astro';
import { readJson, checkProject, isTodo } from '../../schema/project.mjs';
import { tint, type Tint } from './color';
import type { Lang } from '../i18n/ui';

const ROOT = path.join(process.cwd(), 'content', 'projects');

const images = import.meta.glob<ImageMetadata>('/content/projects/*/{screenshots,assets}/*.{png,jpg,jpeg,webp,avif}', {
  eager: true,
  import: 'default',
});
const caseStudies = import.meta.glob<{ Content: any; rawContent: () => string }>('/content/projects/*/CASE_STUDY*.md', {
  eager: true,
});

export interface Shot {
  file: string;
  src: ImageMetadata;
  caption: string;
  persona: string | null;
  personaLabel: string | null;
  device: 'desktop' | 'phone';
}
export interface DemoPersona {
  id: string;
  label: string;
  description: string;
  query: string; // '' when the demo has no deep link for this persona
  features: { title: string; description: string }[];
}
export interface Project {
  slug: string;
  name: string;
  client: string;
  industry: string;
  industryGroup: string;
  year: number;
  role: string | null;
  durationWeeks: number | null;
  tagline: string;
  summary: string;
  problem: string;
  solution: string;
  outcomes: string[];
  highlights: string[];
  stack: { frontend: string; backend: string; database: string; hosting: string; other: string[] };
  stackTags: string[];
  shots: Shot[];
  desktopShots: Shot[];
  phoneShots: Shot[];
  cover: Shot; // first desktop screenshot that shows the product (not the demo's picker)
  phoneCover: Shot | null;
  demo: { url: string; personas: DemoPersona[]; pickerOnly: boolean; langParam: boolean };
  tint: Tint;
  colors: { primary: string; accent: string; background: string; text: string };
  featured: boolean;
  order: number;
  CaseStudy: any;
  caseStudyWords: number;
  caseStudyTranslated: boolean;
  translated: boolean;
  liveUrl: string | null;
}

// Short stack labels for chips and the filter. A project can set "stackTags" to choose its own.
const STACK_TAGS: [string, RegExp][] = [
  ['React', /\bReact\b/],
  ['TypeScript', /TypeScript/],
  ['Vite', /\bVite\b/],
  ['Tailwind CSS', /Tailwind/],
  ['Node.js', /Node\.js/],
  ['PostgreSQL', /Postgre/i],
  ['Supabase', /Supabase/],
  ['Cloudflare', /Cloudflare/],
  ['Docker', /Docker/],
  ['Google Sheets', /Google (Sheets|Apps Script)/],
  ['PWA', /\bPWA\b|installable web app/i],
];

const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');

function deepMerge<T>(a: T, b: any): T {
  if (b == null) return a;
  if (Array.isArray(a) || typeof a !== 'object' || a === null) return b;
  const out: any = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = k in out ? deepMerge(out[k], v) : v;
  return out;
}

function load(lang: Lang): Project[] {
  if (!fs.existsSync(ROOT)) return [];
  return fs
    .readdirSync(ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const dir = path.join(ROOT, d.name);
      const file = path.join(dir, 'project.json');
      // Throws a ContractError (and stops the build) when the folder breaks the contract.
      const { data: base } = checkProject(readJson(file), path.relative(process.cwd(), file), dir);
      const idFile = path.join(dir, 'project.id.json');
      const translated = lang === 'id' && fs.existsSync(idFile);
      const data: any = translated ? deepMerge(base, readJson(idFile)) : base;
      const slug: string = base.slug;

      const personaLabel = new Map<string, string>(data.personas.map((p: any) => [p.id, p.label]));
      const shots: Shot[] = base.screenshots.map((s: any, i: number) => {
        const src = images[`/content/projects/${slug}/${s.file}`];
        if (!src) throw new Error(`${slug}: could not load image ${s.file}`);
        return {
          file: s.file,
          src,
          caption: data.screenshots?.[i]?.caption ?? s.caption,
          persona: s.persona ?? null,
          personaLabel: s.persona ? personaLabel.get(s.persona) ?? null : null,
          device: src.height > src.width ? 'phone' : 'desktop',
        };
      });
      const desktopShots = shots.filter((s) => s.device === 'desktop');
      const phoneShots = shots.filter((s) => s.device === 'phone');
      const cover = desktopShots.find((s) => s.persona) ?? desktopShots[0] ?? shots[0];

      // sync-exports copies the folder holding demo.entry to /demos/<slug>/
      const langParam = /lang=/.test(String(base.demo.languageQuery ?? ''));
      const demoPersonas: DemoPersona[] = base.demo.personas.map((p: any) => {
        const id = typeof p === 'string' ? p : p.id;
        const persona = data.personas.find((x: any) => x.id === id);
        return {
          id,
          label: persona.label,
          description: persona.description,
          query: typeof p === 'string' ? '' : p.query ?? '',
          features: data.features.filter((f: any) => f.persona === id).map((f: any) => ({ title: f.title, description: f.description })),
        };
      });

      const mdKey = `/content/projects/${slug}/CASE_STUDY${lang === 'id' ? '.id' : ''}.md`;
      const md = caseStudies[mdKey] ?? caseStudies[`/content/projects/${slug}/CASE_STUDY.md`];
      const stackText = [base.stack.frontend, base.stack.backend, base.stack.database, base.stack.hosting, ...base.stack.other].join(' ');

      return {
        slug,
        name: data.name,
        client: data.client,
        industry: data.industry,
        industryGroup: data.industry.split(/\s*[/(]\s*/)[0].trim(),
        year: base.year,
        role: isTodo(data.role) ? null : data.role,
        durationWeeks: typeof base.durationWeeks === 'number' ? base.durationWeeks : null,
        tagline: data.tagline.replace(/\.$/, ''),
        summary: data.summary,
        problem: data.problem,
        solution: data.solution,
        outcomes: data.outcomes.filter((o: string) => !isTodo(o)),
        highlights: data.highlights.filter((o: string) => !isTodo(o)),
        stack: data.stack,
        stackTags: base.stackTags ?? STACK_TAGS.filter(([, re]) => re.test(stackText)).map(([t]) => t),
        shots,
        desktopShots,
        phoneShots,
        cover,
        phoneCover: phoneShots.find((s) => s.persona) ?? phoneShots[0] ?? null,
        demo: {
          url: `${BASE}demos/${slug}/`,
          personas: demoPersonas,
          pickerOnly: demoPersonas.every((p) => !p.query),
          langParam,
        },
        tint: tint(base.colors),
        colors: base.colors,
        featured: base.featured ?? true,
        order: base.order ?? -base.year,
        CaseStudy: md.Content,
        caseStudyWords: md.rawContent().split(/\s+/).length,
        caseStudyTranslated: lang === 'id' && !!caseStudies[mdKey],
        translated,
        liveUrl: base.liveUrl,
      } satisfies Project;
    })
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

const cache = new Map<Lang, Project[]>();
export function getProjects(lang: Lang): Project[] {
  if (!cache.has(lang)) cache.set(lang, load(lang));
  return cache.get(lang)!;
}

export function demoHref(p: Project, persona: DemoPersona | undefined, lang: Lang) {
  let q = persona?.query ?? '';
  if (p.demo.langParam) q += (q ? '&' : '?') + `lang=${lang}`;
  return p.demo.url + q;
}
