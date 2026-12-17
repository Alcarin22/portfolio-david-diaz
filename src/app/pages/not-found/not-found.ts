import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Navbar } from '../../layout/navbar/navbar';
import { Footer } from '../../layout/footer/footer';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, Navbar, Footer],
  template: `
    <app-navbar />
    <main id="contenido" tabindex="-1" class="detail not-found">
      <div class="container">
        <p class="eyebrow">Error 404</p>
        <h1>Página no encontrada.</h1>
        <p class="lead">La página que buscas no existe o ha cambiado de dirección.</p>
        <div class="actions">
          <a class="btn btn-primary" routerLink="/">Volver al inicio <span aria-hidden="true">↗</span></a>
          <a class="btn" routerLink="/" fragment="proyectos">Ver proyectos</a>
        </div>
      </div>
    </main>
    <app-footer />
  `,
  styles: [`
    .not-found {
      min-height: calc(100dvh - 100px);
      display: grid;
      align-items: center;
    }
  `],
})
export class NotFound {}
