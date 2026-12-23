import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const serverDir = path.join(distDir, 'server');
const templatePath = path.join(distDir, 'index.html');

const ROUTES = [
  {
    path: '/',
    title: 'Timberline Deck & Patio | Custom Decks, Patios & Pergolas in Austin, TX',
    description:
      'Licensed custom deck, covered patio, and cedar pergola builders serving Austin, TX. Code-compliant footings, Trex & TimberTech composite decking, and instant ballpark estimates.',
  },
  {
    path: '/services',
    title: 'Services | Timberline Deck & Patio — Austin, TX',
    description:
      'Composite decking (Trex & TimberTech), Western Red Cedar decks, heavy-timber pergolas, and second-story stairs built to code in Austin, TX.',
  },
  {
    path: '/portfolio',
    title: 'Portfolio | Timberline Deck & Patio — Austin, TX',
    description:
      'Browse recent composite decks, cedar wood decks, covered patios, cedar pergolas, and elevated second-story builds in Austin, TX.',
  },
  {
    path: '/estimator',
    title: 'Instant Estimate | Timberline Deck & Patio — Austin, TX',
    description:
      'Calculate an instant 4-step ballpark cost estimate for your custom composite deck, cedar deck, or pergola build in Austin, TX.',
  },
  {
    path: '/contact',
    title: 'Contact | Timberline Deck & Patio — Austin, TX',
    description:
      'Call (512) 555-0194 or request a free on-site deck, patio, or pergola measurement in Austin, TX and surrounding areas.',
  },
];

async function prerender() {
  const template = fs.readFileSync(templatePath, 'utf-8');
  const serverEntryPath = path.join(serverDir, 'entry-server.js');
  const { render } = await import(pathToFileURL(serverEntryPath).href);

  for (const route of ROUTES) {
    const appHtml = render(route.path);

    let pageHtml = template.replace('<!--app-html-->', appHtml);
    pageHtml = pageHtml.replace(/<title>.*?<\/title>/s, `<title>${route.title}</title>`);
    pageHtml = pageHtml.replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/s,
      `<meta name="description" content="${route.description}" />`
    );

    const outPath =
      route.path === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, route.path.slice(1), 'index.html');

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, pageHtml, 'utf-8');
    console.log(`[prerender] Generated ${path.relative(rootDir, outPath)}`);

    if (route.path !== '/') {
      const flatOutPath = path.join(distDir, `${route.path.slice(1)}.html`);
      fs.writeFileSync(flatOutPath, pageHtml, 'utf-8');
      console.log(`[prerender] Generated ${path.relative(rootDir, flatOutPath)}`);
    }
  }

  // Clean up temporary SSR bundle so dist/ is ready for static hosting (Cloudflare Pages)
  fs.rmSync(serverDir, { recursive: true, force: true });
  console.log('[prerender] Cleaned dist/server. Static build complete.');
}

prerender().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
