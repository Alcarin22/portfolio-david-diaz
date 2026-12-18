import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, copyFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { JSDOM } from 'jsdom';

const site = JSON.parse(await readFile(new URL('../src/app/data/site-seo.json', import.meta.url), 'utf8'));
const generator = new URL('./prepare-static.mjs', import.meta.url);

test('genera HTML con metadatos propios, sitemap, robots y 404 sin indexar', async () => {
  const output = await mkdtemp(join(tmpdir(), 'portfolio-seo-'));
  try {
    await copyFile(new URL('../src/index.html', import.meta.url), join(output, 'index.html'));
    // Ejecutar dos veces comprueba que la regeneración no duplica metadatos.
    for (let i = 0; i < 2; i++) {
      execFileSync(process.execPath, [fileURLToPath(generator), output]);
    }
    for (const page of Object.values(site.pages)) {
      const file = page.path === '/' ? 'index.html' : page.path === null ? '404.html' : page.path.slice(1) + '.html';
      const dom = new JSDOM(await readFile(join(output, file), 'utf8'));
      const doc = dom.window.document;
      assert.equal(doc.title, page.title);
      assert.equal(doc.querySelectorAll('meta[name="description"]').length, 1);
      assert.equal(doc.querySelector('meta[name="description"]').content, page.description);
      assert.equal(doc.querySelector('meta[property="og:title"]').content, page.title);
      assert.equal(doc.querySelector('meta[property="og:image"]').content, site.siteUrl + site.image);
      assert.equal(doc.querySelector('meta[name="twitter:card"]').content, 'summary_large_image');
      assert.equal(doc.querySelector('base').getAttribute('href'), '/');
      const canonical = doc.querySelectorAll('link[rel="canonical"]');
      assert.equal(doc.querySelector('meta[name="robots"]').content,
        page.path === null || page.indexable === false ? 'noindex, follow' : 'index, follow');
      if (page.path === null) {
        assert.equal(canonical.length, 0);
        assert.equal(doc.querySelector('meta[name="robots"]').content, 'noindex, follow');
        assert.equal(doc.querySelector('meta[property="og:url"]'), null);
      } else {
        assert.equal(canonical.length, 1);
        assert.equal(canonical[0].href, site.siteUrl + page.path);
        assert.equal(doc.querySelector('meta[property="og:url"]').content, site.siteUrl + page.path);
      }
      dom.window.close();
    }
    const sitemap = await readFile(join(output, 'sitemap.xml'), 'utf8');
    assert.equal((sitemap.match(/<loc>/g) ?? []).length, 5);
    assert.ok(!sitemap.includes('404') && !sitemap.includes('/demo/'));
    for (const page of Object.values(site.pages).filter(page => page.path !== null && page.indexable !== false)) {
      assert.ok(sitemap.includes(site.siteUrl + page.path + '</loc>'));
    }
    const robots = await readFile(join(output, 'robots.txt'), 'utf8');
    assert.ok(robots.includes(site.siteUrl + '/sitemap.xml'));
  } finally {
    await rm(output, { recursive: true, force: true });
  }
});
