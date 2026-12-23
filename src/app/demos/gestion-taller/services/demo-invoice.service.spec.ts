import { DEMO_ADMIN_KEY } from './demo-admin-state.service';
import { TestBed } from '@angular/core/testing';
import { DEMO_INVOICES_KEY, DemoInvoiceService } from './demo-invoice.service';
import { INVOICE_TYPES, quoteInvoice } from '../models/demo-invoice';
import { createSampleInvoices } from '../models/demo-invoice-samples';
import { DEMO_SHIFT_EXAMPLES_KEY, DEMO_THEME_KEY, DEMO_WORKSHOP_KEY, DemoWorkshopService } from './demo-workshop.service';

describe('DemoInvoiceService', () => {
  const keys = [DEMO_ADMIN_KEY, DEMO_INVOICES_KEY, DEMO_WORKSHOP_KEY, DEMO_THEME_KEY, DEMO_SHIFT_EXAMPLES_KEY];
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
    expect(restored.generate('manager')?.invoices[0].id).toBe(batch.invoices[1].id + 1);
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
    expect(service.invoices().length).toBe(15);
  });
  it('persists management changes, restricts permissions and never reuses a deleted invoice id', () => {
    const service = TestBed.inject(DemoInvoiceService);
    const seedIds = service.invoices().map(i => i.id);
    service.add('employee', { tipo: 'Tasación', matricula: 'DEMO', modelo: 'Demo GT', estado: 'SERIE' });
    const appraisal = service.generate('employee')!.invoices[0];
    service.add('manager', { tipo: 'Items', item: 'Kit Reparación', cantidad: 2 });
    const items = service.generate('manager')!.invoices[0];
    service.add('admin', { tipo: 'Reparación', gravedad: 'Basica (1-2)' });

    expect(service.markAppraisalSent('employee', appraisal.id)).toBe(false);
    expect(service.markAppraisalSent('admin', items.id)).toBe(false);
    expect(service.markAppraisalSent('manager', appraisal.id)).toBe(true);
    expect(service.markAppraisalSent('admin', appraisal.id)).toBe(false);
    expect(service.deleteInvoice('manager', items.id)).toBe(false);
    expect(service.deleteInvoice('employee', items.id)).toBe(false);
    expect(service.deleteInvoice('admin', items.id)).toBe(true);
    expect(service.deleteInvoice('admin', items.id)).toBe(false);
    const restored = TestBed.runInInjectionContext(() => new DemoInvoiceService());
    expect(restored.invoices().map(i => i.id)).toEqual([...seedIds, appraisal.id]);
    expect(restored.invoices().find(i => i.id === appraisal.id)?.appraisalStatus).toBe('Enviada');
    expect(restored.draft('admin').length).toBe(1);
    expect(restored.generate('admin')?.invoices[0].id).toBe(items.id + 1);
  });


  it('initializes 15 catalog-priced samples exactly once, covering every type and profile', () => {
    const service = TestBed.inject(DemoInvoiceService);
    const invoices = service.invoices();
    expect(invoices).toHaveLength(15);
    expect(new Set(invoices.map(i => i.tipo))).toEqual(new Set(INVOICE_TYPES));
    expect(new Set(invoices.map(i => i.profileId))).toEqual(new Set(['admin','manager','employee']));
    expect(invoices.filter(i => i.appraisalStatus === 'Pendiente')).toHaveLength(2);
    expect(invoices.filter(i => i.appraisalStatus === 'Enviada')).toHaveLength(1);
    expect(invoices.every(i => i.createdAt <= Date.now() && i.total === i.lines.reduce((sum,l) => sum+l.total,0))).toBe(true);
    expect(JSON.parse(localStorage.getItem(DEMO_INVOICES_KEY)!).sampleInvoicesInitialized).toBe(true);
    const restored = TestBed.runInInjectionContext(() => new DemoInvoiceService());
    expect(restored.invoices()).toEqual(invoices);
  });

  it('migrates the previous D5 store once without changing existing invoices, drafts or used IDs', () => {
    const quote = quoteInvoice({ tipo: 'Reparación', gravedad: 'Basica (1-2)' });
    if (!quote.ok) throw new Error(quote.error);
    const line = { ...quote.line, idTemporal: 1 };
    const previous = {
      id: 7, batchId: 7, profileId: 'admin', createdAt: Date.now()-60000, shiftId: null,
      tipo: line.tipo, lines: [line], total: line.total,
    };
    localStorage.setItem(DEMO_INVOICES_KEY, JSON.stringify({
      invoices: [previous], drafts: { admin: [line], manager: [], employee: [] }, nextId: 42,
    }));
    const service = TestBed.inject(DemoInvoiceService);
    expect(service.invoices()).toHaveLength(16);
    expect(service.invoices()[0]).toEqual(previous);
    expect(service.invoices()[1].id).toBe(42);
    expect(service.draft('admin')).toEqual([line]);
    const created = service.generate('admin')!.invoices[0];
    expect(created.id).toBe(57);
    const restored = TestBed.runInInjectionContext(() => new DemoInvoiceService());
    expect(restored.invoices()).toEqual(service.invoices());
  });

  it('persists actions on samples, including deleting every invoice, without re-seeding', () => {
    const service = TestBed.inject(DemoInvoiceService);
    const appraisal = service.invoices().find(i => i.appraisalStatus === 'Pendiente')!;
    expect(service.markAppraisalSent('manager', appraisal.id)).toBe(true);
    const deleted = service.invoices()[0].id;
    expect(service.deleteInvoice('employee', deleted)).toBe(false);
    expect(service.deleteInvoice('admin', deleted)).toBe(true);
    const restored = TestBed.runInInjectionContext(() => new DemoInvoiceService());
    expect(restored.invoices()).toHaveLength(14);
    expect(restored.invoices().find(i => i.id === appraisal.id)?.appraisalStatus).toBe('Enviada');
    expect(restored.invoices().some(i => i.id === deleted)).toBe(false);
    for (const invoice of restored.invoices()) expect(restored.deleteInvoice('admin', invoice.id)).toBe(true);
    const empty = TestBed.runInInjectionContext(() => new DemoInvoiceService());
    expect(empty.invoices()).toEqual([]);
    empty.add('admin', { tipo: 'Reparación', gravedad: 'Media (3-4)' });
    expect(empty.generate('admin')!.invoices[0].id).toBe(16);
    expect(TestBed.runInInjectionContext(() => new DemoInvoiceService()).invoices()).toHaveLength(1);
  });

  it('generates dates in the past even when initialized just after midnight', () => {
    const now = new Date(2026, 11, 22, 0, 5).getTime();
    const invoices = createSampleInvoices(100, now);
    expect(invoices.every(i => i.createdAt <= now)).toBe(true);
    expect(invoices.some(i => new Date(i.createdAt).getDate() === 22)).toBe(true);
    expect(new Set(invoices.map(i => i.id)).size).toBe(15);
  });
});
