import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import { DemoProfileId, DEMO_PROFILES, findDemoProfile } from '../models/demo-profile';
import { addShiftExamples } from '../models/demo-shift-samples';

export type ServiceType = 'MECANICA' | 'SEGURIDAD';

export interface DemoShift {
  readonly id: string;
  readonly profileId: DemoProfileId;
  readonly startedAt: number;
  readonly endedAt: number | null;
  readonly type: ServiceType;
  readonly services: number;
  readonly revenue: number;
}

export const DEMO_WORKSHOP_KEY = 'portfolio.demo.gestion-taller.workshop.v1';
export const DEMO_THEME_KEY = 'portfolio.demo.gestion-taller.theme.v1';
export const DEMO_SHIFT_EXAMPLES_KEY = 'portfolio.demo.gestion-taller.shift-examples.v1';
const HOUR = 3600000;
const MINUTE = 60000;

export function localDay(timestamp: number): number {
  const d = new Date(timestamp);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export function startOfWeek(timestamp: number): number {
  const d = new Date(localDay(timestamp));
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

export function startOfMonth(timestamp: number): number {
  const d = new Date(timestamp);
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

export function shiftMinutes(shift: DemoShift, now: number): number {
  return Math.max(0, Math.floor(((shift.endedAt ?? now) - shift.startedAt) / MINUTE));
}

function seedShifts(now: number): DemoShift[] {
  const result: DemoShift[] = [];
  DEMO_PROFILES.forEach((profile, index) => {
    for (let day = 1; day <= 25; day++) {
      if ((day + index) % 4 === 0) continue;
      const date = new Date(localDay(now));
      date.setDate(date.getDate() - day);
      date.setHours(15 + index, 0, 0, 0);
      const duration = 3 + ((day + index) % 3) * .5;
      const services = Math.round(duration * (2 + ((day + index) % 3) * .4));
      result.push({
        id: 'seed-' + profile.id + '-' + day, profileId: profile.id,
        startedAt: date.getTime(), endedAt: date.getTime() + duration * HOUR,
        type: 'MECANICA', services, revenue: services * (2300 + index * 200),
      });
    }
  });
  return result;
}

function isValidShift(raw: unknown): raw is DemoShift {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Partial<DemoShift>;
  return typeof s.id === 'string' && s.id.length > 0 &&
    findDemoProfile(s.profileId) !== null &&
    typeof s.startedAt === 'number' && Number.isFinite(s.startedAt) && s.startedAt > 0 && s.startedAt <= Date.now() &&
    (s.endedAt === null || (typeof s.endedAt === 'number' && Number.isFinite(s.endedAt) && s.endedAt >= s.startedAt)) &&
    (s.type === 'MECANICA' || s.type === 'SEGURIDAD') &&
    typeof s.services === 'number' && Number.isSafeInteger(s.services) && s.services >= 0 &&
    typeof s.revenue === 'number' && Number.isFinite(s.revenue) && s.revenue >= 0;
}

@Injectable({ providedIn: 'root' })
export class DemoWorkshopService {
  private readonly document = inject(DOCUMENT);
  private readonly data = signal<readonly DemoShift[]>([]);
  private readonly darkState = signal(false);
  private readonly storageState = signal(true);
  readonly shifts = this.data.asReadonly();
  readonly dark = this.darkState.asReadonly();
  readonly persisted = this.storageState.asReadonly();
  readonly active = computed(() => this.shifts().filter(s => s.endedAt === null));

  constructor() {
    this.restore();
  }

  private restore(): void {
    let shifts: DemoShift[] | null = null;
    let examplesInitialized = false;
    try {
      const storage = this.document.defaultView?.localStorage;
      const saved = storage?.getItem(DEMO_WORKSHOP_KEY);
      this.darkState.set(storage?.getItem(DEMO_THEME_KEY) === 'dark');
      examplesInitialized = storage?.getItem(DEMO_SHIFT_EXAMPLES_KEY) === '1';
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.every(isValidShift) &&
            new Set(parsed.map(s => s.id)).size === parsed.length &&
            DEMO_PROFILES.every(p => parsed.filter(s => s.profileId === p.id && s.endedAt === null).length <= 1)) {
          shifts = parsed;
        }
      }
    } catch {
      this.storageState.set(false);
    }
    const now = Date.now();
    const base = shifts ?? seedShifts(now);
    // Migrate old snapshots once; the stored array and all existing IDs stay compatible with D3–D7.
    if (shifts === null || !examplesInitialized) {
      this.data.set(addShiftExamples(base, now));
      this.saveShifts();
      if (this.storageState()) {
        try {
          const storage = this.document.defaultView?.localStorage;
          if (!storage) throw new Error('Storage unavailable');
          storage.setItem(DEMO_SHIFT_EXAMPLES_KEY, '1');
        } catch { this.storageState.set(false); }
      }
    } else {
      this.data.set(base);
    }
  }

  activeFor(profileId: DemoProfileId): DemoShift | undefined {
    return this.active().find(s => s.profileId === profileId);
  }

  toggleShift(profileId: DemoProfileId, type: ServiceType): void {
    if (!findDemoProfile(profileId)) return;
    if (type !== 'MECANICA' && type !== 'SEGURIDAD') return;
    const now = Date.now();
    const active = this.activeFor(profileId);
    if (!active && profileId === 'employee' && type === 'SEGURIDAD') return;
    if (active) {
      this.data.update(shifts => shifts.map(s => s.id === active.id
        ? { ...s, endedAt: Math.max(now, s.startedAt) } : s));
    } else {
      this.data.update(shifts => [...shifts, {
        id: 'demo-' + profileId + '-' + now + '-' + shifts.length,
        profileId, startedAt: now, endedAt: null, type, services: 0, revenue: 0,
      }]);
    }
    this.saveShifts();
  }

  toggleTheme(): void {
    this.darkState.update(value => !value);
    try {
      const storage = this.document.defaultView?.localStorage;
      if (!storage) throw new Error('Storage unavailable');
      storage.setItem(DEMO_THEME_KEY, this.dark() ? 'dark' : 'light');
    } catch {
      this.storageState.set(false);
    }
  }

  private saveShifts(): void {
    try {
      const storage = this.document.defaultView?.localStorage;
      if (!storage) throw new Error('Storage unavailable');
      storage.setItem(DEMO_WORKSHOP_KEY, JSON.stringify(this.shifts()));
      this.storageState.set(true);
    } catch {
      this.storageState.set(false);
    }
  }

  /** Unión de intervalos de trabajo: el taller abre al entrar el primero y cierra al salir el último. */
  workshopPeriod(now: number): { start: number; end: number | null } | null {
    const intervals = this.shifts().map(s => ({ start: s.startedAt, end: s.endedAt ?? Math.max(now, s.startedAt), active: s.endedAt === null }))
      .sort((a, b) => a.start - b.start);
    let last: typeof intervals[number] | null = null;
    for (const interval of intervals) {
      if (last && interval.start <= last.end) {
        last.end = Math.max(last.end, interval.end);
        last.active = last.active || interval.active;
      } else {
        last = { ...interval };
      }
    }
    return last ? { start: last.start, end: last.active ? null : last.end } : null;
  }
}
