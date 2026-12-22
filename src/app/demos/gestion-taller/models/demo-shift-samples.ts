import type { DemoShift, ServiceType } from '../services/demo-workshop.service';
import type { DemoProfileId } from './demo-profile';

const MINUTE = 60000;

/** Extra fictional, closed records for D8. Never overwrite, overlap or duplicate existing shifts. */
export function addShiftExamples(existing: readonly DemoShift[], now: number): readonly DemoShift[] {
  const result = [...existing];
  const local = new Date(now);
  const today = new Date(local.getFullYear(), local.getMonth(), local.getDate()).getTime();
  const at = (daysAgo: number, hour: number, minute = 0): number => {
    const d = new Date(today);
    d.setDate(d.getDate()-daysAgo);
    d.setHours(hour,minute,0,0);
    return d.getTime();
  };

  function append(profileId: DemoProfileId, type: ServiceType, key: string, start: number, end: number): void {
    const id = 'seed-d8-' + profileId + '-' + key;
    if (end > now || end-start < MINUTE || result.some(s => s.id === id)) return;
    if (result.some(s => s.profileId === profileId && s.startedAt < end && (s.endedAt ?? now) > start)) return;
    // Examples represent attendance only. No fictional invoices or additional sales are created.
    result.push({ id, profileId, type, startedAt:start, endedAt:end, services:0, revenue:0 });
  }

  // At least the older examples are available even if installation happens just after midnight.
  append('admin', 'SEGURIDAD', 'previous', at(7,9), at(7,11,30));
  append('manager', 'SEGURIDAD', 'previous', at(8,10), at(8,12,15));

  const endToday = Math.min(at(0,12), now-MINUTE);
  append('admin', 'SEGURIDAD', 'recent', Math.max(today,endToday-75*MINUTE), endToday);
  append('manager', 'MECANICA', 'recent', Math.max(today,endToday-110*MINUTE), endToday);
  append('employee', 'MECANICA', 'recent', Math.max(today,endToday-140*MINUTE), endToday);
  return result;
}
