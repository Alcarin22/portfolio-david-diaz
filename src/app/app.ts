import { DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Seo, SeoPage } from './core/seo';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  constructor() {
    const router = inject(Router);
    const seo = inject(Seo);
    const document = inject(DOCUMENT);
    let initialNavigation = true;

    router.events.pipe(takeUntilDestroyed()).subscribe(event => {
      if (!(event instanceof NavigationEnd)) return;
      let route = router.routerState.snapshot.root;
      while (route.firstChild) route = route.firstChild;
      seo.apply((route.data['seo'] as SeoPage | undefined) ?? 'notFound');

      // Tras una navegación interna, el foco acompaña al contenido sin interferir
      // con el scroll del Router. No se roba el foco al cargar la web por primera vez.
      if (!initialNavigation) {
        const fragment = route.fragment;
        document.defaultView?.requestAnimationFrame(() => {
          if (router.url !== event.urlAfterRedirects) return;
          const target = document.getElementById(fragment ?? 'contenido') ?? document.getElementById('contenido');
          target?.focus({ preventScroll: true });
        });
      }
      initialNavigation = false;
    });
  }
}
