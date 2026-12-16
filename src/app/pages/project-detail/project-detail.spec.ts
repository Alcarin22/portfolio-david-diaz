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
    expect(page.querySelector('a[href="/#formacion"]')).toBeTruthy();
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
