import { formatShiftDuration, shiftPeriod, summarizeShifts, weekShiftFilters } from './demo-shifts';
import { addShiftExamples } from './demo-shift-samples';
import type { DemoShift } from '../services/demo-workshop.service';
import type { DemoProfileId } from './demo-profile';

const date = (d:number,h=0,m=0) => new Date(2026,11,d,h,m).getTime();
const now = date(22,12);
function shift(id:string, profileId:DemoProfileId, startedAt:number, endedAt:number|null): DemoShift {
  return {id,profileId,startedAt,endedAt,type:'MECANICA',services:0,revenue:0};
}

describe('demo shift history', () => {
  it('selects Monday-Sunday in local time and validates both inclusive dates', () => {
    expect(weekShiftFilters(now)).toEqual({fechaInicio:'2026-12-21',fechaFin:'2026-12-27'});
    expect(weekShiftFilters(now,true)).toEqual({fechaInicio:'2026-12-14',fechaFin:'2026-12-20'});
    expect(shiftPeriod({fechaInicio:'2026-12-21',fechaFin:'2026-12-21'})).toEqual({start:date(21),end:date(22)});
    expect(shiftPeriod({fechaInicio:'2026-02-30',fechaFin:'2026-03-01'})).toBeNull();
    expect(shiftPeriod({fechaInicio:'2026-12-22',fechaFin:'2026-12-20'})).toBeNull();
    expect(shiftPeriod({fechaInicio:'',fechaFin:'2026-12-20'})).toBeNull();
  });

  it('uses the union of overlapping shifts, counts active shifts and averages complete closed shifts', () => {
    const shifts = [
      shift('a','admin',date(21,8),date(21,12)),
      shift('b','manager',date(21,10),date(21,14)),
      shift('c','employee',date(22,11),null),
      shift('d','admin',date(20,23),date(21,1)),
      shift('e','employee',date(20,22),date(21)),
      shift('f','manager',date(21,16),date(21,16)),
    ];
    const result = summarizeShifts(shifts,{fechaInicio:'2026-12-21',fechaFin:'2026-12-22'},now);
    expect(result.total).toBe(5);
    expect(result.openMinutes).toBe(480); // 1h overnight + 6h union + 1h active
    expect(result.active).toBe(1);
    expect(result.averageMinutes).toBe(150); // (4h+4h+2h+0h)/4
    expect(result.shifts.map(s=>s.id)).toEqual(['c','f','b','a','d']);
    expect(formatShiftDuration(result.openMinutes)).toBe('8h 00m');
  });

  it('clips opening time at range boundaries and returns zero for invalid/future ranges', () => {
    const shifts=[shift('n','admin',date(20,23),date(21,2)),shift('current','employee',date(22,11),null)];
    expect(summarizeShifts(shifts,{fechaInicio:'2026-12-21',fechaFin:'2026-12-21'},now).openMinutes).toBe(120);
    expect(summarizeShifts(shifts,{fechaInicio:'2026-12-23',fechaFin:'2026-12-24'},now).total).toBe(0);
    expect(summarizeShifts(shifts,{fechaInicio:'2026-12-22',fechaFin:'2026-12-20'},now).openMinutes).toBe(0);
  });

  it('adds five closed examples with both services, without duplicating or overlapping prior shifts', () => {
    const examples = addShiftExamples([],now);
    expect(examples).toHaveLength(5);
    expect(new Set(examples.map(s=>s.profileId))).toEqual(new Set(['admin','manager','employee']));
    expect(new Set(examples.map(s=>s.type))).toEqual(new Set(['MECANICA','SEGURIDAD']));
    expect(examples.every(s=>s.endedAt!==null && s.endedAt<=now && !s.revenue && !s.services)).toBe(true);
    expect(addShiftExamples(examples,now)).toEqual(examples);
    const active = shift('active','admin',date(22,6),null);
    const merged = addShiftExamples([active],now);
    expect(merged[0]).toEqual(active);
    expect(merged.some(s=>s.id==='seed-d8-admin-recent')).toBe(false);
    expect(merged.filter(s=>s.endedAt===null)).toEqual([active]);
    expect(addShiftExamples([],date(22,0)).every(s=>s.endedAt!==null && s.endedAt<=date(22,0))).toBe(true);
  });
});
