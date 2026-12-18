// Posprocesa el HTML generado por Angular; no requiere SSR ni dependencias adicionales.
// Cada ruta recibe su cabecera propia para que los lectores de enlaces y rastreadores
// no tengan que ejecutar JavaScript para conocer sus metadatos.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const site = JSON.parse(await readFile(join(root, 'src/app/data/site-seo.json'), 'utf8'));
const output = resolve(process.argv[2] ?? join(root, 'dist/portfolio-david/browser'));
const template = await readFile(join(output, 'index.html'), 'utf8');

const escape = (value) => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

// Se admite el formato <meta> minificado del build de Angular y el de src/index.html.
function stripGeneratedMetadata(html) {
  return html
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '')
    .replace(/<meta\b[^>]*>/gi, tag => {
      const field = tag.match(/\b(?:name|property)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
      const key = (field?.[1] ?? field?.[2] ?? field?.[3] ?? '').toLowerCase();
      return key === 'description' || key === 'robots' ||
        key.startsWith('og:') || key.startsWith('twitter:') ? '' : tag;
    })
    .replace(/<link\b[^>]*>/gi, tag =>
      /\brel\s*=\s*(?:"canonical"|'canonical'|canonical(?=\s|>))/i.test(tag) ? '' : tag);
}

function renderPage(page) {
  const url = page.path === null ? null : site.siteUrl + page.path;
  const image = site.siteUrl + site.image;
  const tags = [
    `<title>${escape(page.title)}</title>`,
    ...Object.entries({
      description: page.description,
      robots: url && page.indexable !== false ? 'index, follow' : 'noindex, follow',
      'twitter:card': 'summary_large_image',
      'twitter:title': page.title,
      'twitter:description': page.description,
      'twitter:image': image,
      'twitter:image:alt': site.imageAlt,
    }).map(([name, content]) => `<meta name="${name}" content="${escape(content)}">`),
    ...Object.entries({
      'og:type': 'website',
      'og:locale': 'es_ES',
      'og:site_name': site.siteName,
      'og:title': page.title,
      'og:description': page.description,
      'og:image': image,
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': site.imageAlt,
      ...(url ? { 'og:url': url } : {}),
    }).map(([property, content]) => `<meta property="${property}" content="${escape(content)}">`),
    ...(url ? [`<link rel="canonical" href="${escape(url)}">`] : []),
  ].join('\n');
  if (!/<\/head>/i.test(template)) throw new Error('No se encuentra el cierre de head en index.html.');
  return stripGeneratedMetadata(template).replace(/<\/head>/i, () => `${tags}\n</head>`);
}

for (const page of Object.values(site.pages)) {
  if (page.path !== null && !/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(page.path)) {
    throw new Error(`Ruta SEO no válida: ${page.path}`);
  }
  const file = page.path === '/' ? 'index.html' : page.path === null ? '404.html' : page.path.slice(1) + '.html';
  const destination = join(output, file);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, renderPage(page), 'utf8');
}
const urls = Object.values(site.pages).filter(page => page.path !== null && page.indexable !== false);
await writeFile(join(output, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(page => `  <url><loc>${escape(site.siteUrl + page.path)}</loc></url>`).join('\n') +
  '\n</urlset>\n');
await writeFile(join(output, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.siteUrl}/sitemap.xml\n`);
console.log(`SEO: ${urls.length} rutas públicas, página 404, sitemap y robots.txt generados.`);
