import { TestBed } from '@angular/core/testing';
import { DEMO_INVOICES_KEY, DemoInvoiceService } from './demo-invoice.service';
import { DEMO_THEME_KEY, DEMO_WORKSHOP_KEY, DemoWorkshopService } from './demo-workshop.service';

describe('DemoInvoiceService', () => {
  const keys = [DEMO_INVOICES_KEY, DEMO_WORKSHOP_KEY, DEMO_THEME_KEY];
  beforeEach(() => keys.forEach(key => localStorage.removeItem(key)));
  afterEach(() => keys.forEach(key => localStorage.removeItem(key)));

  it('merges identical items but separates LSPD prices, groups the batch, and stores the original profile and shift', () => {
    const service = TestBed.inject(DemoInvoiceService);
    const workshop = TestBed.inject(DemoWorkshopService);
    workshop.toggleShift('admin', 'MECANICA');
    service.add('admin', { tipo: 'Items', item: 'Kit Reparación', cantidad: 2 });
    service.add('admin', { tipo: 'Items', item: 'Kit Reparación', cantidad: 1 });
    service.add('admin', { tipo: 'Items', item: 'Kit Reparación', cantidad: 1, lspd: true });
    service.add('admin', { tipo: 'Reparación', gravedad: 'Basica (1-2)' });
    service.add('manager', { tipo: 'Reparación', gravedad: 'Avanzada (5-6)' });
    expect(service.draft('admin').length).toBe(3);
    const batch = service.generate('admin')!;
    expect(batch.invoices.length).toBe(2);
    expect(batch.total).toBe(3500);
    expect(batch.invoices[0].lines.length).toBe(2);
    expect(batch.invoices[0].shiftId).toBe(workshop.activeFor('admin')?.id);
    expect(batch.invoices[1].profileId).toBe('admin');
    expect(service.draft('admin').length).toBe(0);
    expect(service.draft('manager').length).toBe(1);
    expect(service.generate('admin')).toBeNull();
    const restored = TestBed.runInInjectionContext(() => new DemoInvoiceService());
    expect(restored.invoices()).toEqual(service.invoices());
    expect(restored.draft('manager').length).toBe(1);
    expect(restored.generate('manager')?.invoices[0].id).toBe(3);
  });

  it('allows invoicing off duty but does not attribute it to a mechanical shift', () => {
    const service = TestBed.inject(DemoInvoiceService);
    service.add('employee', { tipo: 'Tasación', matricula: 'demo', modelo: 'Demo GT', estado: 'SERIE' });
    const batch = service.generate('employee')!;
    expect(batch.invoices[0].shiftId).toBeNull();
    expect(batch.invoices[0].appraisalStatus).toBe('Pendiente');
  });

  it('rejects invalid quantities, removes lines and clears only the selected profile draft', () => {
    const service = TestBed.inject(DemoInvoiceService);
    expect(service.add('admin', { tipo: 'Items', item: 'Kit Reparación', cantidad: -1 }).ok).toBe(false);
    service.add('admin', { tipo: 'Items', item: 'Kit Reparación', cantidad: 1 });
    service.add('employee', { tipo: 'Items', item: 'Kit Reparación', cantidad: 2 });
    service.remove('admin', service.draft('admin')[0].idTemporal);
    expect(service.draft('admin').length).toBe(0);
    service.clear('admin');
    expect(service.draft('employee').length).toBe(1);
    expect(service.invoices().length).toBe(0);
  });
});
