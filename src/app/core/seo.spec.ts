import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { Seo, SITE_SEO } from './seo';
import { PROJECTS } from '../data/projects';

describe('SEO por ruta', () => {
  it('mantiene sincronizadas las rutas de proyectos y los metadatos', () => {
    for (const project of PROJECTS) {
      expect(SITE_SEO.pages[project.key].path).toBe(project.detailUrl);
    }
  });

  it('actualiza los metadatos sin duplicarlos y no indexa la página 404', () => {
    const seo = TestBed.inject(Seo);
    const meta = TestBed.inject(Meta);
    const title = TestBed.inject(Title);
    const document = TestBed.inject(DOCUMENT);
    seo.apply('preciatlas');
    expect(title.getTitle()).toBe(SITE_SEO.pages.preciatlas.title);
    expect(meta.getTag('property="og:description"')?.content).toBe(SITE_SEO.pages.preciatlas.description);
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(SITE_SEO.siteUrl + SITE_SEO.pages.preciatlas.path);

    seo.apply('workshop');
    expect(meta.getTags('name="description"').length).toBe(1);
    expect(meta.getTags('property="og:title"').length).toBe(1);
    expect(document.querySelectorAll('link[rel="canonical"]').length).toBe(1);

    seo.apply('workshopDemo');
    expect(meta.getTag('name="robots"')?.content).toBe('noindex, follow');
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(SITE_SEO.siteUrl + SITE_SEO.pages.workshopDemo.path);

    seo.apply('notFound');
    expect(meta.getTag('name="robots"')?.content).toBe('noindex, follow');
    expect(meta.getTag('property="og:url"')).toBeNull();
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();

    seo.apply('home');
    expect(meta.getTag('name="robots"')?.content).toBe('index, follow');
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(SITE_SEO.siteUrl + '/');
  });
});
