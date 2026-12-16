import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TestBed } from '@angular/core/testing';

import { routes } from '../../app.routes';
import { ProjectDetail } from './project-detail';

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
  });

  it('shows configured public repository links and does not invent a demo', async () => {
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
      expect(page.querySelector('.case-actions')?.textContent).not.toContain('Ver demo');
    }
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
