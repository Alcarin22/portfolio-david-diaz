import { TestBed } from '@angular/core/testing';
import { DEMO_THEME_KEY, DEMO_WORKSHOP_KEY, DemoWorkshopService, startOfWeek } from './demo-workshop.service';

describe('DemoWorkshopService', () => {
  beforeEach(() => {
    localStorage.removeItem(DEMO_WORKSHOP_KEY);
    localStorage.removeItem(DEMO_THEME_KEY);
  });
  afterEach(() => {
    localStorage.removeItem(DEMO_WORKSHOP_KEY);
    localStorage.removeItem(DEMO_THEME_KEY);
  });

  it('initializes historical fake data and keeps shift records independent by profile', () => {
    const service = TestBed.inject(DemoWorkshopService);
    expect(service.shifts().length).toBeGreaterThan(0);
    expect(service.active().length).toBe(0);
    service.toggleShift('admin', 'MECANICA');
    service.toggleShift('manager', 'SEGURIDAD');
    expect(service.active().length).toBe(2);
    expect(service.activeFor('manager')?.type).toBe('SEGURIDAD');
    expect(service.workshopPeriod(Date.now())?.end).toBeNull();
    service.toggleShift('admin', 'MECANICA');
    expect(service.active().length).toBe(1);
    expect(service.workshopPeriod(Date.now())?.end).toBeNull();
    service.toggleShift('manager', 'SEGURIDAD');
    expect(service.active().length).toBe(0);
    expect(service.workshopPeriod(Date.now())?.end).not.toBeNull();
  });

  it('restores shifts and theme, and prevents an employee starting a security shift', () => {
    const service = TestBed.inject(DemoWorkshopService);
    service.toggleShift('employee', 'SEGURIDAD');
    expect(service.activeFor('employee')).toBeUndefined();
    service.toggleShift('employee', 'MECANICA');
    service.toggleTheme();
    const restored = TestBed.runInInjectionContext(() => new DemoWorkshopService());
    expect(restored.dark()).toBe(true);
    expect(restored.activeFor('employee')?.type).toBe('MECANICA');
    expect(restored.shifts()).toEqual(service.shifts());
  });

  it('recovers safely from corrupt local JSON', () => {
    localStorage.setItem(DEMO_WORKSHOP_KEY, '{incorrect');
    const service = TestBed.inject(DemoWorkshopService);
    expect(service.active().length).toBe(0);
    expect(service.shifts().length).toBeGreaterThan(0);
    expect(Array.isArray(JSON.parse(localStorage.getItem(DEMO_WORKSHOP_KEY)!))).toBe(true);
  });

  it('uses the Monday of the local calendar week', () => {
    const sunday = new Date(2026, 11, 20, 15);
    expect(new Date(startOfWeek(sunday.getTime())).getDay()).toBe(1);
    expect(new Date(startOfWeek(sunday.getTime())).getDate()).toBe(14);
  });
});
