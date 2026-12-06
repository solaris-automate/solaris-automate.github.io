// @ts-check
import fs from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// GitHub Pages: user/org page at the root. For a project page set SITE_BASE=/repo-name/
// (demos built with an absolute base path must then be rebuilt for /repo-name/demos/<slug>/).
const site = process.env.SITE_URL ?? 'https://solaris-automate.github.io';
const base = process.env.SITE_BASE ?? '/';

/** Case studies: drop the H1 (the page has its own hero) and any "Try it" section (the page has its own demo). */
function trimCaseStudy() {
  const textOf = (n) => (n.value ?? '') + (n.children ?? []).map(textOf).join('');
  return (tree) => {
    const out = [];
    let skipping = false;
    let droppedH1 = false;
    for (const node of tree.children) {
      if (node.type === 'heading') {
        if (node.depth === 1 && !droppedH1) {
          droppedH1 = true;
          continue;
        }
        if (node.depth <= 2) skipping = /^(try it|coba)/i.test(textOf(node).trim());
      }
      if (!skipping) out.push(node);
    }
    tree.children = out.map(scrubTodo).filter((n) => !(n.type === 'paragraph' && !textOf(n).trim()));
  };

  // Unconfirmed claims stay hidden, as everywhere else on the site: drop "TODO confirm" notes,
  // whole paragraphs, list items or inline "(TODO confirm …)" asides.
  function scrubTodo(node) {
    if (!node.children) return node;
    const kids = [];
    for (const c of node.children) {
      if (['paragraph', 'listItem', 'emphasis', 'strong'].includes(c.type) && /TODO\s*confirm/i.test(textOf(c))) {
        const prev = kids[kids.length - 1];
        if (prev?.type === 'text') prev.value = prev.value.replace(/\s+$/, '');
        continue;
      }
      if (c.type === 'text' && /TODO\s*confirm/i.test(c.value)) continue;
      kids.push(scrubTodo(c));
    }
    node.children = kids;
    return node;
  }
}

// Indonesian moved from /id/ to the root. Keep the old addresses working.
function legacyIdRedirects() {
  const dir = new URL('./content/projects/', import.meta.url);
  const slugs = fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
  const pages = ['', 'work/', 'about/', 'contact/', ...slugs.map((s) => `work/${s}/`)];
  return Object.fromEntries(pages.map((p) => [`/id/${p}`, `${base.replace(/\/?$/, '/')}${p}`]));
}

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  i18n: {
    locales: ['id', 'en'],
    defaultLocale: 'id',
    routing: { prefixDefaultLocale: false },
  },
  redirects: legacyIdRedirects(),
  markdown: { remarkPlugins: [trimCaseStudy] },
  image: { responsiveStyles: false },
  integrations: [
    sitemap({
      filter: (page) => !/\/404\/?$/.test(page),
      i18n: { defaultLocale: 'id', locales: { id: 'id', en: 'en' } },
    }),
  ],
});
