import type { APIRoute } from 'astro';

// Demos run on sample data and are reached through their case studies, so they stay out of search.
export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const body = `User-agent: *\nAllow: /\nDisallow: ${base}demos/\n\nSitemap: ${new URL(`${base}sitemap-index.xml`, site)}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
