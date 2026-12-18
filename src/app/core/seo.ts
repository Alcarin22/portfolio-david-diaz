import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import site from '../data/site-seo.json' with { type: 'json' };

export const SITE_SEO = site;
export type SeoPage = keyof typeof SITE_SEO.pages;

@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly document = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);

  apply(key: SeoPage): void {
    const page = SITE_SEO.pages[key];
    const url = page.path === null ? null : SITE_SEO.siteUrl + page.path;
    const image = SITE_SEO.siteUrl + SITE_SEO.image;
    const indexable = url !== null && (!('indexable' in page) || page.indexable !== false);

    this.title.setTitle(page.title);
    for (const [name, content] of Object.entries({
      description: page.description,
      robots: indexable ? 'index, follow' : 'noindex, follow',
      'twitter:card': 'summary_large_image',
      'twitter:title': page.title,
      'twitter:description': page.description,
      'twitter:image': image,
      'twitter:image:alt': SITE_SEO.imageAlt,
    })) {
      this.meta.updateTag({ name, content });
    }

    for (const [property, content] of Object.entries({
      'og:type': 'website',
      'og:locale': 'es_ES',
      'og:site_name': SITE_SEO.siteName,
      'og:title': page.title,
      'og:description': page.description,
      'og:image': image,
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': SITE_SEO.imageAlt,
    })) {
      this.meta.updateTag({ property, content });
    }

    let canonical = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (url) {
      if (!canonical) {
        canonical = this.document.createElement('link');
        canonical.rel = 'canonical';
        this.document.head.appendChild(canonical);
      }
      canonical.href = url;
      this.meta.updateTag({ property: 'og:url', content: url });
    } else {
      canonical?.remove();
      this.meta.removeTag('property="og:url"');
    }
  }
}
