import { DOCUMENT } from '@angular/common';
import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  readonly open = signal(false);
  readonly menuButton = viewChild<ElementRef<HTMLButtonElement>>('menuButton');
  readonly matchOptions: IsActiveMatchOptions = {
    paths: 'exact',
    fragment: 'exact',
    queryParams: 'ignored',
    matrixParams: 'ignored',
  };
  private readonly document = inject(DOCUMENT);

  close(): void {
    this.open.set(false);
  }

  onEscape(event: Event): void {
    if (!this.open()) return;
    event.preventDefault();
    this.close();
    this.menuButton()?.nativeElement.focus();
  }

  skipToContent(event: Event): void {
    const main = this.document.getElementById('contenido');
    if (!main) return;
    event.preventDefault();
    this.close();
    main.focus({ preventScroll: true });
    main.scrollIntoView({ block: 'start' });
  }
}
