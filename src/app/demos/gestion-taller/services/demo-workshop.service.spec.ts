import { TestBed } from '@angular/core/testing';
import { DEMO_SHIFT_EXAMPLES_KEY, DEMO_THEME_KEY, DEMO_WORKSHOP_KEY, DemoWorkshopService, startOfWeek } from './demo-workshop.service';

describe('DemoWorkshopService', () => {
  beforeEach(() => {
    localStorage.removeItem(DEMO_WORKSHOP_KEY);
    localStorage.removeItem(DEMO_THEME_KEY);
    localStorage.removeItem(DEMO_SHIFT_EXAMPLES_KEY);
  });
  afterEach(() => {
    localStorage.removeItem(DEMO_WORKSHOP_KEY);
    localStorage.removeItem(DEMO_THEME_KEY);
    localStorage.removeItem(DEMO_SHIFT_EXAMPLES_KEY);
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

  it('adds closed examples once without replacing an earlier valid snapshot or duplicating IDs', () => {
    const now = Date.now();
    const previous = {
      id: 'existing-shift', profileId: 'admin', startedAt: now-600000, endedAt:null,
      type:'MECANICA', services:0, revenue:0,
    };
    localStorage.setItem(DEMO_WORKSHOP_KEY,JSON.stringify([previous]));
    const service = TestBed.inject(DemoWorkshopService);
    expect(service.shifts()[0]).toEqual(previous);
    expect(service.activeFor('admin')).toEqual(previous);
    const examples = service.shifts().filter(s=>s.id.startsWith('seed-d8-'));
    expect(examples.length).toBeGreaterThan(0);
    expect(examples.every(s=>s.endedAt !== null && s.endedAt <= now && s.services===0 && s.revenue===0)).toBe(true);
    expect(examples.some(s=>s.type==='SEGURIDAD')).toBe(true);
    expect(localStorage.getItem(DEMO_SHIFT_EXAMPLES_KEY)).toBe('1');
    const restored = TestBed.runInInjectionContext(() => new DemoWorkshopService());
    expect(restored.shifts()).toEqual(service.shifts());
    expect(new Set(restored.shifts().map(s=>s.id)).size).toBe(restored.shifts().length);
  });

  it('does not reintroduce deleted sample records once initialization has been recorded', () => {
    localStorage.setItem(DEMO_WORKSHOP_KEY,'[]');
    localStorage.setItem(DEMO_SHIFT_EXAMPLES_KEY,'1');
    const service = TestBed.inject(DemoWorkshopService);
    expect(service.shifts()).toEqual([]);
  });

  it('uses the Monday of the local calendar week', () => {
    const sunday = new Date(2026, 11, 20, 15);
    expect(new Date(startOfWeek(sunday.getTime())).getDay()).toBe(1);
    expect(new Date(startOfWeek(sunday.getTime())).getDate()).toBe(14);
  });
});
