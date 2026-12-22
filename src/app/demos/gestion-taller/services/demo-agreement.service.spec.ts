import { TestBed } from '@angular/core/testing';
import { emptyAgreementDraft } from '../models/demo-agreement';
import { DemoAgreementService, DEMO_AGREEMENTS_KEY } from './demo-agreement.service';
import { DemoAuthService, DEMO_SESSION_KEY } from './demo-auth.service';

describe('DemoAgreementService',()=>{
  const clear=()=>{localStorage.removeItem(DEMO_AGREEMENTS_KEY);localStorage.removeItem(DEMO_SESSION_KEY);};
  beforeEach(clear);
  afterEach(clear);
  it('persists creation, editing and deletion without reinitializing deleted records',()=>{
    const auth=TestBed.inject(DemoAuthService);
    auth.authorize('admin');
    const service=TestBed.inject(DemoAgreementService);
    expect(service.agreements()).toHaveLength(10);
    expect(service.delete(1).ok).toBe(true);
    const draft={...emptyAgreementDraft(),local:'Nuevo local'};
    const created=service.save(draft);
    expect(created.ok).toBe(true);
    expect(service.save({...draft,estado:'Inactivo'},11).ok).toBe(true);
    const restored=TestBed.runInInjectionContext(()=>new DemoAgreementService());
    expect(restored.agreements()).toEqual(service.agreements());
    expect(restored.agreements().find(a=>a.id===1)).toBeUndefined();
    expect(restored.agreements().find(a=>a.id===11)?.estado).toBe('Inactivo');
    for(const a of restored.agreements()) expect(restored.delete(a.id).ok).toBe(true);
    const empty=TestBed.runInInjectionContext(()=>new DemoAgreementService());
    expect(empty.agreements()).toHaveLength(0);
    const next=empty.save(draft);
    expect(next.ok && next.agreement?.id).toBe(12);
  });
  it('allows only the administrator profile to mutate the store',()=>{
    const auth=TestBed.inject(DemoAuthService);
    const service=TestBed.inject(DemoAgreementService);
    const before=localStorage.getItem(DEMO_AGREEMENTS_KEY);
    for(const role of ['manager','employee'] as const){
      auth.authorize(role);
      expect(service.save({...emptyAgreementDraft(),local:'No permitido'}).ok).toBe(false);
      expect(service.delete(1).ok).toBe(false);
    }
    expect(localStorage.getItem(DEMO_AGREEMENTS_KEY)).toBe(before);
  });
});
