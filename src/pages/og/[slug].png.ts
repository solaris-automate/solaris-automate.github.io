import type { APIRoute } from 'astro';
import { getProjects } from '../../lib/projects';
import { projectOg, siteOg } from '../../lib/og';
import { t } from '../../i18n/ui';

export function getStaticPaths() {
  return [{ params: { slug: 'site' } }, ...getProjects('en').map((p) => ({ params: { slug: p.slug } }))];
}

export const GET: APIRoute = async ({ params }) => {
  const projects = getProjects('en');
  const p = projects.find((x) => x.slug === params.slug);
  const png = p ? await projectOg(p) : await siteOg(projects, t('en').home.h1);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
