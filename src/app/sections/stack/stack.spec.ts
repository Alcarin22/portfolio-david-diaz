import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Stack } from './stack';

describe('Stack', () => {
  let component: Stack;
  let fixture: ComponentFixture<Stack>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Stack],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Stack);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('groups the technologies and links to examples', () => {
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelectorAll('.skill-group').length).toBe(4);
    expect(host.querySelectorAll('app-tech-badge').length).toBe(16);
    expect(host.querySelector('a[href="/proyectos/preciatlas"]')).toBeTruthy();
    expect(host.querySelector('a[href="/#experiencia"]')).toBeTruthy();
    expect(host.textContent).toContain('PreciAtlas (en desarrollo)');
  });
});
