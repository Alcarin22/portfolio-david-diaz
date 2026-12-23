import { DemoInvoice } from './demo-invoice';
import { DemoProfile, DemoProfileId } from './demo-profile';
import { DemoShift, localDay, startOfWeek } from '../services/demo-workshop.service';

// Illustrative rates, consistent with the earlier dashboard and the original frontend's
// default economy form; the real workshop's server-side closing rules are not simulated.
export const DEMO_BONUS_PERCENT = 50;
export const DEMO_BASE_WEEK_MINUTES = 7 * 60;
export const DEMO_OVERTIME_PER_HOUR = 1000;
export interface BonusEconomy { percent:number; baseMinutes:number; overtime:number; securityHourlyRate?:number|null }
export type BonusEconomyResolver=(profileId:DemoProfileId,weekStart:number)=>BonusEconomy;
const defaultEconomy:BonusEconomyResolver=()=>({percent:DEMO_BONUS_PERCENT,baseMinutes:DEMO_BASE_WEEK_MINUTES,overtime:DEMO_OVERTIME_PER_HOUR});
const DAY_MS = 86400000;
const MINUTE_MS = 60000;

export interface BonusWeek {
  readonly start: number;
  readonly end: number;
  readonly semana: string;
  readonly rangoFechas: string;
}
export interface BonusSummary extends BonusWeek {
  readonly minutes: number;
  readonly horas: string;
  readonly diasTrabajados: number;
  readonly servicios: number;
  readonly facturacion: number;
  readonly primaBase: number;
  readonly extraHoras: number;
  readonly prima: number;
  readonly facturasSemana: readonly {
    id: number;
    fecha: number;
    tipo: DemoInvoice['tipo'];
    matricula: string;
    total: number;
    computaPrima: boolean;
  }[];
  readonly hasActivity: boolean;
}
export interface BonusData {
  readonly nombreEmpleado: string;
  readonly rango: string;
  readonly weekOffset: number;
  readonly semana: string;
  readonly rangoFechas: string;
  readonly primaEstimada: number;
  readonly primaBase: number;
  readonly extraHoras: number;
  readonly facturacionSemanal: number;
  readonly horasTrabajadas: string;
  readonly serviciosRealizados: number;
  readonly diasTrabajados: number;
  readonly porcentajeAplicado: number;
  readonly recordPersonalFacturacion: number;
  readonly recordGlobalFacturacion: number;
  readonly facturasSemana: BonusSummary['facturasSemana'];
  readonly historico: readonly BonusSummary[];
  readonly historicoAgregado: number;
}
function addDays(timestamp: number, days: number): number {
  const d = new Date(timestamp);
  d.setDate(d.getDate() + days);
  return d.getTime();
}
function calendarDay(timestamp: number): number {
  const d = new Date(timestamp);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS;
}
function formatDate(timestamp: number): string {
  const d = new Date(timestamp);
  return [d.getDate(), d.getMonth() + 1, d.getFullYear()].map(n => String(n).padStart(2, '0')).join('/');
}
function isoWeek(monday: number): string {
  const thursday = new Date((calendarDay(monday) + 3) * DAY_MS);
  const year = thursday.getUTCFullYear();
  const firstDay = Date.UTC(year, 0, 1) / DAY_MS;
  const number = Math.floor((calendarDay(monday) + 3 - firstDay) / 7) + 1;
  return `Semana ${number} · ${year}`;
}
export function bonusWeek(now: number, offset = 0): BonusWeek {
  const start = addDays(startOfWeek(now), -7 * Math.max(0, Math.floor(offset)));
  const end = addDays(start, 7);
  return { start, end, semana: isoWeek(start), rangoFechas: formatDate(start) + ' – ' + formatDate(addDays(start, 6)) };
}
export function bonusHours(minutes: number): string {
  return Math.floor(minutes / 60) + 'h ' + String(minutes % 60).padStart(2, '0') + 'm';
}
export function maxBonusWeekOffset(shifts: readonly DemoShift[], invoices: readonly DemoInvoice[], now: number): number {
  const current = calendarDay(startOfWeek(now));
  const oldest = [...shifts.map(s => s.startedAt), ...invoices.map(i => i.createdAt)]
    .reduce((earliest, timestamp) => Math.min(earliest, calendarDay(startOfWeek(timestamp))), current);
  return Math.max(0, Math.round((current - oldest) / 7));
}

/** Aggregate each invoice once. D3's historical shift totals represent separate transactions. */
export function summarizeBonusWeek(
  shifts: readonly DemoShift[], invoices: readonly DemoInvoice[], profileId: DemoProfileId, now: number, offset = 0, economy:BonusEconomyResolver=defaultEconomy,
): BonusSummary {
  const week = bonusWeek(now, offset);
  const within = (time: number) => time >= week.start && time < week.end && time <= now;
  const personal = shifts.filter(s => s.profileId === profileId);
  const historical = personal.filter(s => within(s.startedAt));
  const issued = invoices.filter(i => i.profileId === profileId && within(i.createdAt))
    .sort((a,b) => b.createdAt - a.createdAt || b.id - a.id);

  // Split hours at local week boundaries, including open shifts up to the current time.
  // Shift aggregate billing stays in the week when the shift started, so it is never counted twice.
  let duration = 0;
  const days = new Set<number>();
  for (const shift of personal) {
    const start = Math.max(shift.startedAt, week.start);
    const end = Math.min(shift.endedAt ?? now, now, week.end);
    if (start >= end) continue;
    duration += end - start;
    for (let day = localDay(start); day < end; day = addDays(day, 1)) days.add(day);
  }
  const minutes = Math.floor(duration / MINUTE_MS);
  const servicios = historical.reduce((sum,s) => sum + s.services,0) + issued.filter(i => i.tipo !== 'Items').length;
  const facturacion = historical.reduce((sum,s) => sum + s.revenue,0) + issued.reduce((sum,i) => sum + i.total,0);
  const rates=economy(profileId,week.start);
  const primaBase = Math.round(rates.securityHourlyRate!=null?minutes/60*rates.securityHourlyRate:facturacion*rates.percent/100);
  const extraHoras = Math.round(Math.max(0,minutes-rates.baseMinutes)/60*rates.overtime);
  return {
    ...week, minutes, horas: bonusHours(minutes), diasTrabajados: days.size, servicios, facturacion,
    primaBase, extraHoras, prima: primaBase + extraHoras,
    facturasSemana: issued.map(i => ({
      id: i.id, fecha: i.createdAt, tipo: i.tipo, matricula: i.lines[0].payload.matricula ?? '',
      total: i.total, computaPrima: true,
    })),
    hasActivity: duration > 0 || issued.length > 0 || historical.length > 0,
  };
}

export function calculateBonusData(
  shifts: readonly DemoShift[], invoices: readonly DemoInvoice[], profile: DemoProfile, now: number, offset: number, economy:BonusEconomyResolver=defaultEconomy,
): BonusData {
  const selected = summarizeBonusWeek(shifts, invoices, profile.id, now, offset, economy);
  const history = Array.from({ length: 6 }, (_, index) =>
    summarizeBonusWeek(shifts, invoices, profile.id, now, offset + index, economy)).filter(w => w.hasActivity);

  // Compare to completed earlier weeks, both records use maximum individual weekly billing.
  const totals = new Map<string,{ profileId: DemoProfileId; total: number }>();
  const add = (profileId: DemoProfileId, timestamp: number, amount: number) => {
    if (timestamp >= selected.start || timestamp > now) return;
    const key = profileId + '-' + startOfWeek(timestamp);
    const existing = totals.get(key);
    totals.set(key, { profileId, total: (existing?.total ?? 0) + amount });
  };
  for (const shift of shifts) add(shift.profileId, shift.startedAt, shift.revenue);
  for (const invoice of invoices) add(invoice.profileId, invoice.createdAt, invoice.total);
  const records = [...totals.values()];
  const historicAmount = selected.facturacion - selected.facturasSemana.reduce((sum,i) => sum+i.total,0);
  return {
    nombreEmpleado: profile.username, rango: profile.role, weekOffset: offset,
    semana: selected.semana, rangoFechas: selected.rangoFechas,
    primaEstimada: selected.prima, primaBase: selected.primaBase, extraHoras: selected.extraHoras,
    facturacionSemanal: selected.facturacion, horasTrabajadas: selected.horas,
    serviciosRealizados: selected.servicios, diasTrabajados: selected.diasTrabajados,
    porcentajeAplicado: economy(profile.id,selected.start).percent,
    recordPersonalFacturacion: Math.max(0, ...records.filter(r => r.profileId === profile.id).map(r => r.total)),
    recordGlobalFacturacion: Math.max(0, ...records.map(r => r.total)),
    facturasSemana: selected.facturasSemana, historico: history, historicoAgregado: historicAmount,
  };
}
