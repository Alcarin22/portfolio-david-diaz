import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Education } from './education';

describe('Education', () => {
  let component: Education;
  let fixture: ComponentFixture<Education>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Education],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Education);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links the DAW final project to the PreciAtlas detail page', () => {
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const link = host.querySelector('a[href="/proyectos/preciatlas"]');
    expect(link?.textContent).toContain('PreciAtlas');
    expect(host.textContent).toContain('Desarrollo de Aplicaciones Web (DAW)');
    expect(host.querySelector('app-career-timeline')).toBeTruthy();
    expect(host.textContent).toContain('IES Azarquiel');
    expect(host.textContent).toContain('2016 – 2018');
    expect(host.textContent).toContain('IES Julio Verne');
    expect(host.textContent).toContain('2010 – 2015');
    expect(host.textContent).toContain('Sistemas Microinformáticos y Redes (SMR)');
    expect(host.querySelector('.language-list')?.textContent).toContain('Español');
    expect(host.querySelector('.language-list')?.textContent).toContain('Intermedio');
  });
});
