import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import {
  AgreementDraft, AgreementResult, AgreementStore, DemoAgreement, MAX_AGREEMENT_STORE_CHARS,
  canManageAgreements, createAgreementExamples, normalizeAgreement, parseAgreementStore,
} from '../models/demo-agreement';
import { DemoAuthService } from './demo-auth.service';

export const DEMO_AGREEMENTS_KEY = 'portfolio.demo.gestion-taller.agreements.v1';

@Injectable({providedIn:'root'})
export class DemoAgreementService {
  private readonly document = inject(DOCUMENT);
  private readonly auth = inject(DemoAuthService);
  private readonly store = signal<AgreementStore>({version:1,nextId:1,agreements:[]});
  private readonly persistedState = signal(true);
  private storage: Storage | null = null;
  readonly persisted = this.persistedState.asReadonly();
  readonly agreements = computed(() => [...this.store().agreements].sort((a,b)=>a.local.localeCompare(b.local,'es',{sensitivity:'base'}) || a.id-b.id));

  constructor() { this.restore(); }

  private restore(): void {
    // Absence of the key, not an empty list, is the only condition that initializes examples.
    try {
      const storage = this.document.defaultView?.localStorage;
      if (!storage) throw new Error('Storage unavailable');
      const saved = storage.getItem(DEMO_AGREEMENTS_KEY);
      const state = saved === null ? createAgreementExamples() : parseAgreementStore(JSON.parse(saved));
      if (!state) throw new Error('Invalid agreement store');
      if (saved === null) storage.setItem(DEMO_AGREEMENTS_KEY, JSON.stringify(state));
      this.storage = storage;
      this.store.set(state);
      this.persistedState.set(true);
    } catch {
      // Preserve inaccessible or invalid persisted content; otherwise provide a clearly in-memory demo.
      this.storage = null;
      this.store.set(createAgreementExamples());
      this.persistedState.set(false);
    }
  }

  save(draft: AgreementDraft, id: number | null = null): AgreementResult {
    if (!canManageAgreements(this.auth.profile()?.id)) return {ok:false,error:'No tienes permisos para gestionar convenios.'};
    const normalized = normalizeAgreement(draft);
    if (!normalized) return {ok:false,error:'Indica un nombre válido y revisa los campos y el archivo.'};
    const state = this.store();
    if (id !== null && !state.agreements.some(a=>a.id===id)) return {ok:false,error:'El convenio ya no está disponible.'};
    if (id === null && state.nextId>=Number.MAX_SAFE_INTEGER-1) return {ok:false,error:'No se pueden generar más identificadores.'};
    const agreement: DemoAgreement = {id:id ?? state.nextId,...normalized};
    const next: AgreementStore = {
      version:1,nextId:id===null ? state.nextId+1 : state.nextId,
      agreements:id===null ? [...state.agreements,agreement] : state.agreements.map(a=>a.id===id ? agreement : a),
    };
    const result = this.commit(next);
    return result.ok ? {ok:true,agreement} : result;
  }

  delete(id: number): AgreementResult {
    if (!canManageAgreements(this.auth.profile()?.id)) return {ok:false,error:'No tienes permisos para eliminar convenios.'};
    const state = this.store();
    if (!state.agreements.some(a=>a.id===id)) return {ok:false,error:'El convenio ya no está disponible.'};
    return this.commit({...state,agreements:state.agreements.filter(a=>a.id!==id)});
  }

  private commit(state: AgreementStore): AgreementResult {
    const serialized = JSON.stringify(state);
    if (serialized.length>MAX_AGREEMENT_STORE_CHARS) return {ok:false,error:'Se ha alcanzado el límite de almacenamiento de convenios. Quita algún archivo o reduce su tamaño.'};
    if (this.storage) {
      try { this.storage.setItem(DEMO_AGREEMENTS_KEY, serialized); }
      catch { return {ok:false,error:'No se pudo guardar en el navegador. Comprueba el espacio disponible. No se han aplicado los cambios.'}; }
    }
    this.store.set(state);
    return {ok:true};
  }
}
