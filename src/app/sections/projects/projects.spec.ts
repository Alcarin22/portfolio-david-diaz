import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Projects } from './projects';

describe('Projects', () => {
  let component: Projects;
  let fixture: ComponentFixture<Projects>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [Projects],
    }).compileComponents();

    fixture = TestBed.createComponent(Projects);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps the existing featured project and adds PreciAtlas among the secondary projects', () => {
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(component.featuredProjects.map(project => project.visual)).toEqual(['workshop']);
    expect(component.otherProjects.map(project => project.visual)).toEqual(['preciatlas', 'gt7', 'private']);
    const card = host.querySelector('.secondary-project--preciatlas');
    expect(card?.textContent).toContain('Proyecto final · CFGS DAW');
    expect(card?.textContent).toContain('Compara precios. Compra mejor.');
    expect(card?.textContent).toContain('Diseño y desarrollo Full Stack');
    expect(host.querySelector('.gt7-visual')?.textContent).toContain('ESQUEMA ILUSTRATIVO');
    expect(host.querySelector('.gt7-visual')?.textContent).not.toContain('BOT ONLINE');
    expect(card?.querySelector('a')?.getAttribute('href')).toBe('/proyectos/preciatlas');
  });
});
