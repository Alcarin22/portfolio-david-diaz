import { localDateKey } from './demo-billing';
import { shiftMinutes, startOfWeek } from '../services/demo-workshop.service';
import type { DemoShift } from '../services/demo-workshop.service';

export interface ShiftDateFilters {
  fechaInicio: string;
  fechaFin: string;
}
export interface ShiftPeriod {
  readonly start: number;
  readonly end: number; // exclusive local midnight after the last day
}
export interface ShiftSummary {
  readonly shifts: readonly DemoShift[];
  readonly total: number;
  readonly active: number;
  readonly averageMinutes: number;
  readonly openMinutes: number;
}

function addDays(timestamp: number, days: number): number {
  const date = new Date(timestamp);
  date.setDate(date.getDate()+days);
  return date.getTime();
}

export function weekShiftFilters(now: number, previous = false): ShiftDateFilters {
  const monday = addDays(startOfWeek(now), previous ? -7 : 0);
  return { fechaInicio: localDateKey(monday), fechaFin: localDateKey(addDays(monday,6)) };
}

/** Strict local date parser, rejecting normalized impossible dates and reversed ranges. */
function parseDate(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [year,month,day] = match.slice(1).map(Number);
  const d = new Date(0);
  d.setFullYear(year,month-1,day);
  d.setHours(0,0,0,0);
  const time = d.getTime();
  return Number.isFinite(time) && localDateKey(time) === value ? time : null;
}

export function shiftPeriod(filters: ShiftDateFilters): ShiftPeriod | null {
  const start = parseDate(filters.fechaInicio);
  const last = parseDate(filters.fechaFin);
  return start !== null && last !== null && start <= last ? { start, end: addDays(last,1) } : null;
}

export function formatShiftDuration(minutes: number): string {
  const total = Math.max(0, Math.floor(minutes));
  return Math.floor(total/60) + 'h ' + String(total%60).padStart(2,'0') + 'm';
}

export function summarizeShifts(shifts: readonly DemoShift[], filters: ShiftDateFilters, now: number): ShiftSummary {
  const period = shiftPeriod(filters);
  if (!period) return { shifts:[], total:0, active:0, averageMinutes:0, openMinutes:0 };
  // Find any shift intersecting the selected calendar days. Zero-duration shifts still appear.
  const selected = shifts.filter(s => {
    if (s.startedAt >= period.end || s.startedAt > now) return false;
    const end = Math.min(s.endedAt ?? now, now);
    return end > period.start || s.startedAt >= period.start;
  }).sort((a,b) => b.startedAt-a.startedAt || a.id.localeCompare(b.id));

  // Union of clipped work intervals: simultaneous employees do not multiply opening time.
  const intervals = selected.map(s => ({
    start: Math.max(s.startedAt,period.start),
    end: Math.min(s.endedAt ?? now,now,period.end),
  })).filter(interval => interval.end > interval.start).sort((a,b) => a.start-b.start);
  let unionMs = 0;
  let current: { start:number; end:number } | null = null;
  for (const interval of intervals) {
    if (current && interval.start <= current.end) current.end = Math.max(current.end,interval.end);
    else {
      if (current) unionMs += current.end-current.start;
      current = { ...interval };
    }
  }
  if (current) unionMs += current.end-current.start;
  const closed = selected.filter(s => s.endedAt !== null);
  const average = closed.length ? Math.round(closed.reduce((sum,s)=>sum+shiftMinutes(s,now),0)/closed.length) : 0;
  return { shifts:selected, total:selected.length, active:selected.filter(s=>s.endedAt === null).length,
    averageMinutes:average, openMinutes:Math.floor(unionMs/60000) };
}
