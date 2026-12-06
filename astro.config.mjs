// @ts-check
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
    tree.children = out;
  };
}

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  i18n: {
    locales: ['en', 'id'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
  markdown: { remarkPlugins: [trimCaseStudy] },
  image: { responsiveStyles: false },
  integrations: [
    sitemap({
      filter: (page) => !/\/404\/?$/.test(page),
      i18n: { defaultLocale: 'en', locales: { en: 'en', id: 'id' } },
    }),
  ],
});
