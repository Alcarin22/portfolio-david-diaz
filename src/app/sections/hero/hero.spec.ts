import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Hero } from './hero';

describe('Hero', () => {
  let component: Hero;
  let fixture: ComponentFixture<Hero>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Hero],
    }).compileComponents();

    fixture = TestBed.createComponent(Hero);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('presents the professional name in a single h1', () => {
    const headings = fixture.nativeElement.querySelectorAll('h1');
    expect(headings.length).toBe(1);
    expect(headings[0].textContent).toContain(component.profile.name);
  });

  it('links to projects and provides a valid secondary action', () => {
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('a[href="#proyectos"]')).not.toBeNull();

    expect(component.profile.cvPath).toBe('cv/david-diaz-guerra.pdf');
    expect(root.querySelector('a[download]')?.getAttribute('href')).toBe(component.profile.cvPath);
    expect(root.querySelector('a[download]')?.getAttribute('download')).toBe('David-Diaz-Guerra-CV.pdf');
  });

  it('exposes professional profiles in the hero', () => {
    const links = Array.from(fixture.nativeElement.querySelectorAll('.hero-socials a')) as HTMLAnchorElement[];
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      component.profile.githubUrl,
      component.profile.linkedinUrl,
    ]);
    expect(links.every((link) => link.rel.includes('noopener'))).toBe(true);
  });
});
