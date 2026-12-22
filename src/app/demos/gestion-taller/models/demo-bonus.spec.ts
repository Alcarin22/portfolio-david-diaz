import { bonusWeek, calculateBonusData, maxBonusWeekOffset, summarizeBonusWeek } from './demo-bonus';
import { DemoInvoice, quoteInvoice } from './demo-invoice';
import { DEMO_PROFILES, DemoProfileId } from './demo-profile';
import { DemoShift } from '../services/demo-workshop.service';

const date = (day: number, hour = 0, minute = 0) => new Date(2026, 11, day, hour, minute).getTime();
const now = date(23, 12); // Wednesday, local calendar
function shift(id: string, profileId: DemoProfileId, startedAt: number, endedAt: number | null, services = 0, revenue = 0): DemoShift {
  return { id, profileId, startedAt, endedAt, services, revenue, type: 'MECANICA' };
}
function invoice(id: number, profileId: DemoProfileId, createdAt: number, items = false): DemoInvoice {
  const quote = quoteInvoice(items ? { tipo:'Items',item:'Kit Reparación',cantidad:2 } : { tipo:'Reparación',gravedad:'Basica (1-2)' });
  if (!quote.ok) throw new Error(quote.error);
  return { id, batchId:id, profileId, createdAt, shiftId:null, tipo:quote.line.tipo,total:quote.line.total,lines:[{...quote.line,idTemporal:1}] };
}

describe('demo bonus calculations', () => {
  it('uses local Monday-Sunday weeks and ISO week-years across New Year', () => {
    const w = bonusWeek(now);
    expect(w.start).toBe(date(21));
    expect(w.end).toBe(date(28));
    expect(w.semana).toBe('Semana 52 · 2026');
    expect(bonusWeek(new Date(2027,0,1,12).getTime()).semana).toBe('Semana 53 · 2026');
    expect(bonusWeek(new Date(2027,0,4,12).getTime()).semana).toBe('Semana 1 · 2027');
  });
  it('combines historical totals and invoice snapshots without counting items as services', () => {
    const shifts = [
      shift('a','admin',date(21,8),date(21,12),2,2000),
      shift('b','admin',date(22,8),date(22,12,30),1,1000),
      shift('c','manager',date(21,8),date(21,16),8,30000),
    ];
    const invoices = [invoice(1,'admin',date(21,10)),invoice(2,'admin',date(22,11),true),invoice(3,'employee',date(22,10)),invoice(4,'admin',date(28))];
    const data = summarizeBonusWeek(shifts,invoices,'admin',now);
    expect(data.minutes).toBe(510);
    expect(data.horas).toBe('8h 30m');
    expect(data.diasTrabajados).toBe(2);
    expect(data.servicios).toBe(4);
    expect(data.facturacion).toBe(5200);
    expect(data.primaBase).toBe(2600);
    expect(data.extraHoras).toBe(1500);
    expect(data.prima).toBe(4100);
    expect(data.facturasSemana.map(i=>i.id)).toEqual([2,1]);
  });
  it('splits a shift crossing Sunday/Monday and counts the historical aggregate only once', () => {
    const shifts = [shift('night','admin',date(20,23),date(21,2),1,1000),shift('active','admin',date(23,10,30),null)];
    const prior = summarizeBonusWeek(shifts,[],'admin',now,1);
    const current = summarizeBonusWeek(shifts,[],'admin',now);
    expect(prior.minutes).toBe(60);
    expect(prior.facturacion).toBe(1000);
    expect(current.minutes).toBe(210);
    expect(current.diasTrabajados).toBe(2);
    expect(current.facturacion).toBe(0);
    expect(current.extraHoras).toBe(0);
  });
  it('finds previous individual weekly records for the profile and all profiles, not sums across employees', () => {
    const shifts = [shift('a','admin',date(15,9),date(15,10),1,1000),shift('b','manager',date(16,9),date(16,10),1,2000),shift('c','admin',date(21,9),date(21,10),1,5000)];
    const invoices = [invoice(1,'admin',date(15,8)),invoice(2,'admin',date(21,8))];
    const data = calculateBonusData(shifts,invoices,DEMO_PROFILES[0],now,0);
    expect(data.recordPersonalFacturacion).toBe(1600);
    expect(data.recordGlobalFacturacion).toBe(2000);
    expect(data.facturacionSemanal).toBe(5600);
    expect(data.historicoAgregado).toBe(5000);
    expect(data.historico).toHaveLength(2);
    const without = calculateBonusData(shifts,invoices.filter(i=>i.id!==2),DEMO_PROFILES[0],now,0);
    expect(data.primaEstimada - without.primaEstimada).toBe(300);
    expect(maxBonusWeekOffset(shifts,invoices,now)).toBe(1);
  });
  it('produces zero values and no history for a profile without activity', () => {
    const data = calculateBonusData([],[],DEMO_PROFILES[2],now,0);
    expect(data.primaEstimada).toBe(0);
    expect(data.historico).toEqual([]);
    expect(data.facturasSemana).toEqual([]);
    expect(data.recordPersonalFacturacion).toBe(0);
    expect(data.recordGlobalFacturacion).toBe(0);
  });
});
