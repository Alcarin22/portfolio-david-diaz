import { Component, ElementRef, Injector, afterNextRender, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DemoProfileId, findDemoProfile } from '../../models/demo-profile';
import { DemoAuthService } from '../../services/demo-auth.service';
import { WorkshopShell } from '../../components/workshop-shell/workshop-shell';

@Component({
  selector: 'app-workshop-demo-entry',
  imports: [RouterLink, WorkshopShell],
  templateUrl: './demo-entry.html',
  styleUrl: './demo-entry.css',
})
export class DemoEntry {
  readonly auth = inject(DemoAuthService);
  private readonly router = inject(Router);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly injector = inject(Injector);
  readonly selected = signal<DemoProfileId>('admin');
  readonly notice = signal('');

  selectProfile(value: string): void {
    const profile = findDemoProfile(value);
    if (profile) this.selected.set(profile.id);
  }

  loginWithDiscord(): void {
    // Simulación local: el botón original no abre Discord ni utiliza OAuth real.
    this.notice.set('');
    if (this.auth.authorize(this.selected())) {
      this.returnToDashboard();
      this.focusElement('#demo-step-heading');
    }
  }

  logout(): void {
    const removed = this.auth.logout();
    this.selected.set('admin');
    this.returnToDashboard();
    this.notice.set(removed
      ? 'Has cerrado la sesión de demostración.'
      : 'Sesión cerrada en esta pestaña. El navegador no ha permitido borrar el almacenamiento local.');
    this.focusElement('#demo-login-button');
  }

  private returnToDashboard(): void {
    if (this.router.url.includes('?')) {
      void this.router.navigateByUrl('/demo/fivem-gestion-taller', { replaceUrl: true });
    }
  }

  private focusElement(selector: string): void {
    afterNextRender(() => {
      this.host.nativeElement.querySelector<HTMLElement>(selector)?.focus();
    }, { injector: this.injector });
  }
}
