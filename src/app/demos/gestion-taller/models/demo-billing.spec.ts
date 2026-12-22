import { DemoInvoice, quoteInvoice } from './demo-invoice';
import { canDeleteInvoice, canManageAppraisals, emptyBillingFilters, filterInvoices, invoiceDateTime, toBillingRow } from './demo-billing';

function invoice(id: number, profileId: DemoInvoice['profileId'], createdAt: number, tipo: 'Full Tuning' | 'Items', plate = ''): DemoInvoice {
  const quote = quoteInvoice(tipo === 'Items' ? { tipo, item: 'Kit Reparación', cantidad: 2, lspd: true } :
    { tipo, matricula: plate, categoria: 'Super' });
  if (!quote.ok) throw new Error(quote.error);
  return { id, batchId: id, profileId, createdAt, shiftId: null, tipo, total: quote.line.total, lines: [{ ...quote.line, idTemporal: 1 }] };
}

describe('Demo billing selectors', () => {
  const first = invoice(1,'admin',new Date(2026,11,21,23,59).getTime(),'Full Tuning','DEMO-1');
  const second = invoice(2,'employee',new Date(2026,11,22,0,1).getTime(),'Items');
  const third = invoice(3,'manager',new Date(2026,11,22,23,59).getTime(),'Full Tuning','DEMO-2');
  const invoices = [first, second, third];

  it('filters by inclusive local date, normalized plate, type and employee', () => {
    expect(filterInvoices(invoices, { ...emptyBillingFilters(), fechaInicio: '2026-12-22', fechaFin: '2026-12-22' }).map(i => i.id)).toEqual([3,2]);
    expect(filterInvoices(invoices, { ...emptyBillingFilters(), matricula: ' demo 1 ' }).map(i => i.id)).toEqual([1]);
    expect(filterInvoices(invoices, { ...emptyBillingFilters(), tipo: 'Full Tuning', idEmpleado: 'manager' }).map(i => i.id)).toEqual([3]);
    expect(filterInvoices(invoices, { ...emptyBillingFilters(), fechaInicio: '2026-12-22', fechaFin: '2026-12-21' })).toEqual([]);
  });

  it('shows recorded unit and subtotal prices, local time and permissions', () => {
    const row = toBillingRow(second);
    expect(row.items[0].subtotal).toBe(1000);
    expect(row.items[0].precioUnitario).toBe(500);
    expect(row.items[0].lspd).toBe(true);
    expect(invoiceDateTime(first.createdAt)).toBe('21/12/2026 23:59');
    expect(canDeleteInvoice('admin')).toBe(true);
    expect(canDeleteInvoice('manager')).toBe(false);
    expect(canManageAppraisals('manager')).toBe(true);
    expect(canManageAppraisals('employee')).toBe(false);
  });
});
