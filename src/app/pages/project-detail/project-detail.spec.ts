import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TestBed } from '@angular/core/testing';

import { routes } from '../../app.routes';
import { ProjectDetail } from './project-detail';
import { DemoEntry } from '../../demos/gestion-taller/pages/demo-entry/demo-entry';
import { DemoAuthService } from '../../demos/gestion-taller/services/demo-auth.service';

describe('ProjectDetail', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    });
  });

  it('renders the academic origin and planned functionality of PreciAtlas', async () => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/proyectos/preciatlas', ProjectDetail);
    expect(component.preciatlasProject).toBe(true);
    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent).toBe('PreciAtlas');
    expect(page.textContent).toContain('Ciclo Formativo de Grado Superior');
    expect(page.textContent).toContain('Funcionalidades previstas');
    expect(page.textContent).toContain('Arquitectura prevista');
    expect(page.textContent).toContain('Mi aportación');
    expect(page.textContent).toContain('Próximos pasos');
    expect(page.querySelector('.architecture-flow')?.children.length).toBe(3);
    expect(page.querySelector('a[href="/#formacion"]')).toBeTruthy();
    expect(page.querySelector('a[href^="/demo/"]')).toBeNull();
  });

  it('shows configured repository links and offers a demo only for the workshop', async () => {
    const harness = await RouterTestingHarness.create();
    for (const [url, repo] of [
      ['/proyectos/fivem-gestion-taller', 'https://github.com/Alcarin22/LSCCentral.OryzonRP'],
      ['/proyectos/gt7-daily-bot', 'https://github.com/Alcarin22/gt7-daily-bot'],
    ]) {
      await harness.navigateByUrl(url, ProjectDetail);
      const page = harness.routeNativeElement!;
      expect(page.querySelector('.case-summary')?.textContent).toContain('Mi papel');
      expect(page.querySelector('.decision-grid')?.children.length).toBeGreaterThan(0);
      expect(page.querySelector('a[href="' + repo + '"]')?.getAttribute('rel')).toContain('noopener');
      const demoLink = page.querySelector('a[href="/demo/fivem-gestion-taller"]');
      expect(Boolean(demoLink)).toBe(url === '/proyectos/fivem-gestion-taller');
      expect(page.querySelector('.case-header a[href^="/demo/"]')).toBeNull();
      if (demoLink) {
        expect(demoLink.textContent).toContain('Ver demo');
        expect(demoLink.closest('#demostracion')).toBeTruthy();
        expect(page.querySelectorAll('a[href="/demo/fivem-gestion-taller"]').length).toBe(1);
      }
    }
  });

  it('opens the dedicated demo route and offers a link back to the case study', async () => {
    const harness = await RouterTestingHarness.create();
    TestBed.inject(DemoAuthService).logout();
    await harness.navigateByUrl('/demo/fivem-gestion-taller', DemoEntry);
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Acceso a la demo');
    expect(harness.routeNativeElement?.querySelector('a[href="/proyectos/fivem-gestion-taller"]')).toBeTruthy();
  });

  it('does not disclose the private project architecture or repository', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/proyectos/proyecto-simracing', ProjectDetail);
    const page = harness.routeNativeElement!;
    expect(page.querySelector('.private-note')).toBeTruthy();
    expect(page.querySelector('.architecture-flow')).toBeNull();
    expect(page.querySelector('.case-actions')).toBeNull();
  });

  it('preserves the detail pages of the existing projects', async () => {
    const harness = await RouterTestingHarness.create();
    for (const [url, title] of [
      ['/proyectos/fivem-gestion-taller', 'Gestión Taller GTA V RP'],
      ['/proyectos/gt7-daily-bot', 'GT7 Daily Bot'],
      ['/proyectos/proyecto-simracing', 'Simracing Management'],
    ]) {
      await harness.navigateByUrl(url, ProjectDetail);
      expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe(title);
    }
  });
});
