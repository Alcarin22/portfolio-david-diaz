import { DemoInvoice, InvoiceLine, InvoicePayload, quoteInvoice } from './demo-invoice';
import { DemoProfileId } from './demo-profile';

interface SampleInvoice {
  readonly profileId: DemoProfileId;
  readonly daysAgo: number;
  readonly hour: number;
  readonly minute: number;
  readonly payloads: readonly InvoicePayload[];
  readonly appraisalStatus?: 'Pendiente' | 'Enviada';
}

/** Fictional, independent transactions for exploring every billing filter and detail view. */
const SAMPLES: readonly SampleInvoice[] = [
  { profileId: 'employee', daysAgo: 12, hour: 16, minute: 20, payloads: [
    { tipo: 'Reparación', gravedad: 'Basica (1-2)' },
  ] },
  { profileId: 'manager', daysAgo: 11, hour: 18, minute: 15, payloads: [
    { tipo: 'Full Tuning', matricula: 'DEMO-104', categoria: 'Coupe' },
  ] },
  { profileId: 'admin', daysAgo: 10, hour: 17, minute: 45, payloads: [
    { tipo: 'Tasación', matricula: 'DEMO-208', modelo: 'Sedán GT', estado: 'SERIE', otros: 'Revisión visual realizada.' },
  ], appraisalStatus: 'Enviada' },
  { profileId: 'employee', daysAgo: 9, hour: 18, minute: 5, payloads: [
    { tipo: 'Items', item: 'Kit Reparación', cantidad: 2 },
    { tipo: 'Items', item: 'Peluche Torque', cantidad: 1 },
  ] },
  { profileId: 'manager', daysAgo: 8, hour: 16, minute: 10, payloads: [
    { tipo: 'Tuneo', matricula: 'DEMO-317', categoria: 'Deportivo', tuneoSeleccionados: ['Motor', 'Frenos', 'Turbo'] },
  ] },
  { profileId: 'admin', daysAgo: 7, hour: 19, minute: 25, payloads: [
    { tipo: 'Reparación', gravedad: 'Avanzada (5-6)', grua: true, convenio: true },
  ] },
  { profileId: 'employee', daysAgo: 6, hour: 16, minute: 50, payloads: [
    { tipo: 'Full Tuning', matricula: 'DEMO-426', categoria: 'SUV', convenio: true },
  ] },
  { profileId: 'manager', daysAgo: 5, hour: 20, minute: 10, payloads: [
    { tipo: 'Items', item: 'Kit Reparación', cantidad: 3, lspd: true },
    { tipo: 'Items', item: 'Kit Reparación', cantidad: 1 },
  ] },
  { profileId: 'employee', daysAgo: 4, hour: 17, minute: 40, payloads: [
    { tipo: 'Tasación', matricula: 'DEMO-509', modelo: 'Coupé RS', estado: 'FULL TUNING', otros: 'Preparación completa. Pendiente de comunicar la tasación.' },
  ], appraisalStatus: 'Pendiente' },
  { profileId: 'admin', daysAgo: 3, hour: 18, minute: 30, payloads: [
    { tipo: 'Tuneo', matricula: 'DEMO-612', tuneoSeleccionados: ['Pintura', 'Llanta', 'Faro Xenon', 'Livery'] },
  ] },
  { profileId: 'manager', daysAgo: 2, hour: 16, minute: 35, payloads: [
    { tipo: 'Reparación', gravedad: 'Media (3-4)', grua: true },
  ] },
  { profileId: 'employee', daysAgo: 1, hour: 15, minute: 55, payloads: [
    { tipo: 'Items', item: 'Sistema Antilag', cantidad: 1 },
    { tipo: 'Items', item: 'Pack 3 Mochilas (/tienda)', cantidad: 1 },
  ] },
  { profileId: 'admin', daysAgo: 1, hour: 18, minute: 20, payloads: [
    { tipo: 'Full Tuning', matricula: 'DEMO-715', categoria: 'Super' },
  ] },
  { profileId: 'manager', daysAgo: 0, hour: 10, minute: 15, payloads: [
    { tipo: 'Tasación', matricula: 'DEMO-826', modelo: 'Deportivo R', estado: 'SERIE', otros: 'Vehículo de serie.' },
  ], appraisalStatus: 'Pendiente' },
  { profileId: 'admin', daysAgo: 0, hour: 12, minute: 40, payloads: [
    { tipo: 'Tuneo', matricula: 'DEMO-901', categoria: 'Muscle', convenio: true, tuneoSeleccionados: ['Motor', 'Suspensión', 'Pintura'] },
  ] },
];

/** Uses the same catalog and snapshots as actual demo invoices; IDs never overlap existing invoices. */
export function createSampleInvoices(firstId: number, now: number): readonly DemoInvoice[] {
  return SAMPLES.map((sample, index) => {
    const id = firstId + index;
    const date = new Date(now);
    date.setDate(date.getDate() - sample.daysAgo);
    date.setHours(sample.hour, sample.minute, 0, 0);
    // Initialisation may take place early in the morning. Never create future invoices.
    const createdAt = Math.min(date.getTime(), now);
    const lines: InvoiceLine[] = sample.payloads.map((payload, lineIndex) => {
      const quote = quoteInvoice(payload);
      if (!quote.ok) throw new Error('Invalid sample invoice: ' + quote.error);
      return { ...quote.line, idTemporal: lineIndex + 1 };
    });
    return {
      id, batchId: id, profileId: sample.profileId, createdAt,
      // Separate transactions, not the pre-existing aggregate activity from D3.
      shiftId: null, tipo: lines[0].tipo, lines, total: lines.reduce((sum, line) => sum + line.total, 0),
      ...(sample.appraisalStatus ? { appraisalStatus: sample.appraisalStatus } : {}),
    };
  });
}
