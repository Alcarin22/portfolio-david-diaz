import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoEntry } from './demo-entry';
import { DEMO_SESSION_KEY } from '../../services/demo-auth.service';
import { DEMO_WORKSHOP_KEY, DEMO_THEME_KEY, DEMO_SHIFT_EXAMPLES_KEY } from '../../services/demo-workshop.service';

describe('DemoEntry', () => {
  beforeEach(() => {
    localStorage.removeItem(DEMO_SESSION_KEY);
    localStorage.removeItem(DEMO_WORKSHOP_KEY);
    localStorage.removeItem(DEMO_SHIFT_EXAMPLES_KEY);
    localStorage.removeItem(DEMO_THEME_KEY);
    TestBed.configureTestingModule({ imports: [DemoEntry], providers: [provideRouter([])] });
  });

  afterEach(() => {
    localStorage.removeItem(DEMO_SESSION_KEY);
    localStorage.removeItem(DEMO_WORKSHOP_KEY);
    localStorage.removeItem(DEMO_SHIFT_EXAMPLES_KEY);
    localStorage.removeItem(DEMO_THEME_KEY);
  });

  it('uses the original login button and defaults to the administrator profile', () => {
    const fixture = TestBed.createComponent(DemoEntry);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toBe('Acceso a la demo');
    expect(element.querySelector('#demo-login-button')?.textContent).toBe('Iniciar sesión con Discord');
    const select = element.querySelector<HTMLSelectElement>('#demo-profile')!;
    expect(select.value).toBe('admin');
    expect(Array.from(select.options).map(option => option.textContent)).toEqual(['Administrador', 'Encargado', 'Empleado']);
    expect(localStorage.getItem(DEMO_SESSION_KEY)).toBeNull();
    element.querySelector<HTMLButtonElement>('#demo-login-button')!.click();
    fixture.detectChanges();
    expect(element.querySelector('h1')?.textContent?.trim()).toBe('Bienvenido a LSC Central');
    expect(localStorage.getItem(DEMO_SESSION_KEY)).toBe('admin');
  });

  for (const [id, username] of [['manager', 'demo.encargado'], ['employee', 'demo.empleado']]) {
    it('starts a direct local session for ' + id + ' and allows logout', () => {
      const fixture = TestBed.createComponent(DemoEntry);
      fixture.detectChanges();
      const element = fixture.nativeElement as HTMLElement;
      const select = element.querySelector<HTMLSelectElement>('#demo-profile')!;
      select.value = id;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      fixture.detectChanges();
      expect(localStorage.getItem(DEMO_SESSION_KEY)).toBeNull();
      element.querySelector<HTMLButtonElement>('#demo-login-button')!.click();
      fixture.detectChanges();
      expect(element.querySelector('h1')?.textContent?.trim()).toBe('Bienvenido a LSC Central');
      expect(element.textContent).toContain(username);
      expect(localStorage.getItem(DEMO_SESSION_KEY)).toBe(id);
      element.querySelector<HTMLButtonElement>('.logout-btn')!.click();
      fixture.detectChanges();
      expect(element.querySelector('h1')?.textContent).toBe('Acceso a la demo');
      expect(element.querySelector<HTMLSelectElement>('#demo-profile')?.value).toBe('admin');
      expect(localStorage.getItem(DEMO_SESSION_KEY)).toBeNull();
    });
  }

  it('ignores unknown profiles', () => {
    const fixture = TestBed.createComponent(DemoEntry);
    fixture.detectChanges();
    fixture.componentInstance.selectProfile('invalid');
    expect(fixture.componentInstance.selected()).toBe('admin');
    expect(localStorage.getItem(DEMO_SESSION_KEY)).toBeNull();
  });
});
