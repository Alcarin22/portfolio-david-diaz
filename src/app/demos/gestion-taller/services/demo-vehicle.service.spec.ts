import { TestBed } from '@angular/core/testing';
import { emptyVehicleDraft } from '../models/demo-vehicle';
import { DemoVehicleService, DEMO_VEHICLES_KEY } from './demo-vehicle.service';
import { DemoAuthService, DEMO_SESSION_KEY } from './demo-auth.service';

describe('DemoVehicleService',()=>{
  const cleanup=()=>{localStorage.removeItem(DEMO_VEHICLES_KEY);localStorage.removeItem(DEMO_SESSION_KEY);};
  beforeEach(cleanup);
  afterEach(cleanup);
  const draft={...emptyVehicleDraft(),marca:'Marca nueva',modelo:'GT',categoria:'Deportivos',precio:165000};
  it('saves, edits and deletes vehicles across reload, including a completely empty catalog',()=>{
    const auth=TestBed.inject(DemoAuthService);
    auth.authorize('admin');
    const service=TestBed.inject(DemoVehicleService);
    expect(service.vehicles()).toHaveLength(18);
    expect(service.delete(1).ok).toBe(true);
    const created=service.save(draft);
    expect(created.ok && created.vehicle?.id).toBe(19);
    expect(service.save({...draft,precio:180000,activo:false},19).ok).toBe(true);
    const restored=TestBed.runInInjectionContext(()=>new DemoVehicleService());
    expect(restored.vehicles()).toEqual(service.vehicles());
    expect(restored.vehicles().find(v=>v.id===1)).toBeUndefined();
    expect(restored.vehicles().find(v=>v.id===19)?.precio).toBe(180000);
    expect(restored.vehicles().find(v=>v.id===19)?.activo).toBe(false);
    for(const v of restored.vehicles())expect(restored.delete(v.id).ok).toBe(true);
    const empty=TestBed.runInInjectionContext(()=>new DemoVehicleService());
    expect(empty.vehicles()).toHaveLength(0);
    const next=empty.save(draft);
    expect(next.ok && next.vehicle?.id).toBe(20);
  });
  it('blocks changes by the employee and manager profiles',()=>{
    const auth=TestBed.inject(DemoAuthService);
    const service=TestBed.inject(DemoVehicleService);
    const before=localStorage.getItem(DEMO_VEHICLES_KEY);
    for(const role of ['employee','manager'] as const){
      auth.authorize(role);
      expect(service.save(draft).ok).toBe(false);
      expect(service.save(draft,2).ok).toBe(false);
      expect(service.delete(2).ok).toBe(false);
    }
    expect(localStorage.getItem(DEMO_VEHICLES_KEY)).toBe(before);
  });
});
