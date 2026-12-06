// Open Graph images (1200x630), rendered at build time with satori + resvg.
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import type { Project } from './projects';
import { NEUTRAL } from './color';
import { logoSvg, LOGO_W, LOGO_H } from './logo';

const fontDir = path.join(process.cwd(), 'node_modules', '@fontsource', 'schibsted-grotesk', 'files');
const font = (w: number) => fs.readFileSync(path.join(fontDir, `schibsted-grotesk-latin-${w}-normal.woff`));
const fonts = [
  { name: 'Schibsted Grotesk', data: font(500), weight: 500 as const, style: 'normal' as const },
  { name: 'Schibsted Grotesk', data: font(800), weight: 800 as const, style: 'normal' as const },
];

type Node = { type: string; props: Record<string, any> };
const h = (type: string, style: Record<string, any>, children?: any, extra: Record<string, any> = {}): Node => ({
  type,
  props: { style: { display: 'flex', ...style }, children, ...extra },
});

const logo = (ink: string, height: number): Node => ({
  type: 'img',
  props: {
    src: `data:image/svg+xml;base64,${Buffer.from(logoSvg(ink)).toString('base64')}`,
    height,
    width: Math.round((height * LOGO_W) / LOGO_H),
    style: { display: 'flex' },
  },
});

async function render(node: Node) {
  const svg = await satori(node as any, { width: 1200, height: 630, fonts });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}

async function dataUri(file: string, width: number) {
  const buf = await sharp(file).resize({ width }).jpeg({ quality: 82 }).toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

export async function projectOg(p: Project) {
  const first = p.shots[0];
  const shot = await dataUri(path.join(process.cwd(), 'content', 'projects', p.slug, first.file), 1000);
  const ratio = first.src.height / first.src.width;
  const phone = first.device === 'phone';
  const imgW = phone ? 300 : 760;
  const node = h('div', { width: 1200, height: 630, fontFamily: 'Schibsted Grotesk', background: p.tint.wash }, [
    h(
      'div',
      {
        width: 470,
        height: 630,
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '56px 52px',
        background: p.tint.fill,
        color: p.tint.onFill,
      },
      [
        logo(p.tint.onFill, 44),
        h('div', { flexDirection: 'column', gap: 18 }, [
          h('div', { fontSize: p.name.length > 34 ? 46 : 54, fontWeight: 800, lineHeight: 1.04, letterSpacing: -1.8 }, p.name),
          h('div', { fontSize: 24, fontWeight: 500, lineHeight: 1.3, color: p.tint.onFillMuted }, p.tagline),
        ]),
      ],
    ),
    h('div', { flex: 1, position: 'relative', overflow: 'hidden' }, [
      {
        type: 'img',
        props: {
          src: shot,
          width: imgW,
          height: Math.round(imgW * ratio),
          style: phone
            ? { position: 'absolute', left: 215, top: 60, borderRadius: 28, border: '8px solid #17181a' }
            : { position: 'absolute', left: 56, top: 70, borderRadius: 14, border: `1px solid ${NEUTRAL.light.ink}22` },
        },
      },
    ]),
  ]);
  return render(node);
}

export async function siteOg(projects: Project[], pitch: string) {
  const slabs = projects.slice(0, 3);
  const node = h(
    'div',
    {
      width: 1200 - 144, // satori sizes the content box, so take the padding off
      height: 630 - 128,
      fontFamily: 'Schibsted Grotesk',
      background: NEUTRAL.light.bg,
      color: NEUTRAL.light.ink,
      padding: '64px 72px',
      justifyContent: 'space-between',
    },
    [
      h('div', { flexDirection: 'column', justifyContent: 'space-between', width: 640 }, [
        logo(NEUTRAL.light.ink, 56),
        h('div', { fontSize: 66, fontWeight: 800, lineHeight: 1.0, letterSpacing: -2.6 }, pitch),
      ]),
      h(
        'div',
        { alignItems: 'flex-end', gap: 18 },
        slabs.map((p, i) => h('div', { width: 112, height: [380, 500, 300][i], borderRadius: 26, background: p.tint.fill }, '')),
      ),
    ],
  );
  return render(node);
}
