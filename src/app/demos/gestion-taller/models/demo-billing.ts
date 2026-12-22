import { DemoInvoice, InvoiceType } from './demo-invoice';
import { DemoProfileId, findDemoProfile } from './demo-profile';

export interface BillingFilters {
  matricula: string;
  fechaInicio: string;
  fechaFin: string;
  tipo: InvoiceType | '';
  idEmpleado: DemoProfileId | null;
}

export function emptyBillingFilters(): BillingFilters {
  return { matricula: '', fechaInicio: '', fechaFin: '', tipo: '', idEmpleado: null };
}

export function canDeleteInvoice(profileId: DemoProfileId): boolean {
  return profileId === 'admin';
}

export function canManageAppraisals(profileId: DemoProfileId): boolean {
  return profileId === 'admin' || profileId === 'manager';
}

/** Compare local calendar dates, avoiding UTC conversion of date-picker inputs. */
export function localDateKey(timestamp: number): string {
  const d = new Date(timestamp);
  if (!Number.isFinite(d.getTime())) return '';
  return [String(d.getFullYear()).padStart(4,'0'), String(d.getMonth() + 1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
}

export function invoiceDateTime(timestamp: number, seconds = false): string {
  const date = localDateKey(timestamp);
  if (!date) return '—';
  const d = new Date(timestamp);
  const [year,month,day] = date.split('-');
  const time = [d.getHours(),d.getMinutes(),...(seconds ? [d.getSeconds()] : [])].map(n => String(n).padStart(2,'0')).join(':');
  return day + '/' + month + '/' + year + ' ' + time;
}

function normalizePlate(value: string): string {
  return value.trim().toUpperCase().replace(/[\s-]/g,'');
}

export function filterInvoices(invoices: readonly DemoInvoice[], filters: BillingFilters): readonly DemoInvoice[] {
  const plate = normalizePlate(filters.matricula);
  if (filters.fechaInicio && filters.fechaFin && filters.fechaInicio > filters.fechaFin) return [];
  return invoices.filter(invoice => {
    const day = localDateKey(invoice.createdAt);
    return (!filters.tipo || invoice.tipo === filters.tipo) &&
      (!filters.idEmpleado || invoice.profileId === filters.idEmpleado) &&
      (!filters.fechaInicio || day >= filters.fechaInicio) &&
      (!filters.fechaFin || day <= filters.fechaFin) &&
      (!plate || invoice.lines.some(line => normalizePlate(line.payload.matricula ?? '').includes(plate)));
  }).sort((a,b) => b.createdAt - a.createdAt || b.id - a.id);
}

/** View-only adapter. All monetary values come from the issued snapshot, not current prices. */
export function toBillingRow(invoice: DemoInvoice) {
  const line = invoice.lines[0];
  const payload = line.payload;
  return {
    id: invoice.id,
    batchId: invoice.batchId,
    profileId: invoice.profileId,
    nombreEmpleado: findDemoProfile(invoice.profileId)?.username ?? 'Perfil desconocido',
    fecha: invoice.createdAt, tipo: invoice.tipo, total: invoice.total,
    matricula: payload.matricula ?? '',
    convenio: !!payload.convenio,
    grua: !!payload.grua,
    gravedad: payload.gravedad ?? '',
    categoria: payload.categoria ?? '',
    modelo: payload.modelo ?? '',
    estado: payload.estado ?? '',
    otros: payload.otros ?? '',
    estadoTasacion: invoice.appraisalStatus,
    tuneoSeleccionados: (payload.tuneoSeleccionados ?? []).join(', '),
    items: invoice.tipo === 'Items' ? invoice.lines.map(l => ({
      id: l.idTemporal,
      item: l.payload.item ?? 'Item',
      cantidad: l.payload.cantidad ?? 1,
      precioUnitario: l.total / (l.payload.cantidad || 1),
      subtotal: l.total,
      lspd: !!l.payload.lspd,
    })) : [],
    description: invoice.tipo === 'Items' ? invoice.lines.map(l => l.descripcion).join(' · ') :
      line.descripcion,
  };
}

export type BillingRow = ReturnType<typeof toBillingRow>;
