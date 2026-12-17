import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Navbar } from './navbar';

describe('Navbar', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ofrece acceso a Formación y permite cerrar el menú con Escape', () => {
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('a[href="/#formacion"]')?.textContent?.trim()).toBe('Formación');
    const button = host.querySelector<HTMLButtonElement>('.menu-toggle')!;
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    component.onEscape(new Event('keydown'));
    fixture.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(component.open()).toBe(false);
  });
});
