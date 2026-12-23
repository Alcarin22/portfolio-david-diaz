import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import { DemoInvoice, InvoiceLine, InvoicePayload, ItemPrice, ITEM_PRICES, isInvoiceType, quoteInvoice } from '../models/demo-invoice';
import { DemoProfileId, DEMO_PROFILES, findDemoProfile } from '../models/demo-profile';
import { DemoAdminState } from './demo-admin-state.service';
import { DemoWorkshopService } from './demo-workshop.service';
import { canDeleteInvoice, canManageAppraisals } from '../models/demo-billing';
import { createSampleInvoices } from '../models/demo-invoice-samples';

export const DEMO_INVOICES_KEY = 'portfolio.demo.gestion-taller.invoices.v1';
type Drafts = Record<DemoProfileId, readonly InvoiceLine[]>;
interface InvoiceStore {
  readonly drafts: Drafts;
  readonly invoices: readonly DemoInvoice[];
  readonly nextId: number;
  readonly sampleInvoicesInitialized: boolean;
}
type AddResult = { ok: true } | { ok: false; error: string };
export interface BatchResult { readonly invoices: readonly DemoInvoice[]; readonly total: number; }

function emptyStore(): InvoiceStore {
  return { drafts: { admin: [], manager: [], employee: [] }, invoices: [], nextId: 1, sampleInvoicesInitialized: false };
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function positiveId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1 && value < Number.MAX_SAFE_INTEGER;
}
// Issued invoices keep their original price snapshots even if catalog prices change later.
function isStoredLine(value: unknown): value is InvoiceLine {
  if (!isRecord(value) || !positiveId(value['idTemporal']) || !isInvoiceType(value['tipo']) || !isRecord(value['payload']) ||
    typeof value['total'] !== 'number' || !Number.isSafeInteger(value['total']) || value['total'] < 0 ||
    typeof value['descripcion'] !== 'string' || value['descripcion'].length < 1) return false;
  const payload = value['payload'];
  if (payload['tipo'] !== value['tipo']) return false;
  const text = (field: string) => typeof payload[field] === 'string' && (payload[field] as string).trim().length > 0;
  switch (value['tipo']) {
    case 'Reparación': return text('gravedad');
    case 'Items': return text('item') && positiveId(payload['cantidad']);
    case 'Tasación': return text('matricula') && text('modelo') && text('estado');
    case 'Full Tuning': return text('matricula') && text('categoria');
    case 'Tuneo': return text('matricula') && Array.isArray(payload['tuneoSeleccionados']) &&
      payload['tuneoSeleccionados'].length > 0 && payload['tuneoSeleccionados'].every(piece => typeof piece === 'string');
  }
}
function readLines(value: unknown,items:readonly ItemPrice[]): readonly InvoiceLine[] {
  if (!Array.isArray(value)) return [];
  const result: InvoiceLine[] = [];
  for (const raw of value) {
    if (!isStoredLine(raw) || result.some(l => l.idTemporal === raw.idTemporal)) continue;
    // Unissued baskets are re-priced and normalized with the current catalog.
    const payload=raw.payload;
    // Migrate older baskets by original stable item id after a rename.
    const original=payload.tipo==='Items'&&payload.itemId===undefined&&!items.some(i=>i.nombre===payload.item)?ITEM_PRICES.find(i=>i.nombre===payload.item):undefined;
    const quote = quoteInvoice(original?{...payload,itemId:original.id}:payload,items);
    if (quote.ok) result.push({ ...quote.line, idTemporal: raw.idTemporal });
  }
  return result;
}
function isStoredInvoice(value: unknown): value is DemoInvoice {
  if (!isRecord(value) || !positiveId(value['id']) || !positiveId(value['batchId']) || !findDemoProfile(value['profileId']) ||
    typeof value['createdAt'] !== 'number' || !Number.isFinite(value['createdAt']) || value['createdAt'] <= 0 ||
    (value['shiftId'] !== null && typeof value['shiftId'] !== 'string') || !isInvoiceType(value['tipo']) ||
    !Array.isArray(value['lines']) || !value['lines'].length || !value['lines'].every(isStoredLine)) return false;
  const lines = value['lines'] as InvoiceLine[];
  return lines.every(l => l.tipo === value['tipo']) &&
    (value['tipo'] === 'Items' || lines.length === 1) &&
    value['total'] === lines.reduce((sum,l) => sum + l.total,0) &&
    (value['tipo'] !== 'Tasación' || value['appraisalStatus'] === 'Pendiente' || value['appraisalStatus'] === 'Enviada');
}

@Injectable({ providedIn: 'root' })
export class DemoInvoiceService {
  private readonly document = inject(DOCUMENT);
  private readonly workshop = inject(DemoWorkshopService);
  private readonly admin = inject(DemoAdminState);
  readonly items=this.admin.items;
  private readonly store = signal<InvoiceStore>(emptyStore());
  private readonly storageState = signal(true);
  readonly persisted = this.storageState.asReadonly();
  readonly invoices = computed(() => this.store().invoices);

  constructor() { this.restore(); }

  draft(profileId: DemoProfileId): readonly InvoiceLine[] {
    return readLines(this.store().drafts[profileId] ?? [],this.items());
  }

  add(profileId: DemoProfileId, payload: InvoicePayload): AddResult {
    if (!findDemoProfile(profileId)) return { ok: false, error: 'No hay un perfil de demostración activo.' };
    if(payload.tipo==='Tasación'&&!this.admin.employee(profileId)?.puedeTasar)return {ok:false,error:'El empleado no tiene permiso para tasar.'};
    const quote = quoteInvoice(payload,this.items());
    if (!quote.ok) return quote;
    const draft = this.draft(profileId);
    const line = quote.line;
    const existing = line.tipo === 'Items' && draft.find(l => l.tipo === 'Items' &&
      l.payload.itemId === line.payload.itemId && l.payload.lspd === line.payload.lspd);
    let next: readonly InvoiceLine[];
    if (existing) {
      const merged = quoteInvoice({ ...line.payload, cantidad: (existing.payload.cantidad ?? 0) + (line.payload.cantidad ?? 0) },this.items());
      if (!merged.ok) return merged;
      next = draft.map(l => l.idTemporal === existing.idTemporal ? { ...merged.line, idTemporal: existing.idTemporal } : l);
    } else {
      const nextLineId = Math.max(0, ...draft.map(l => l.idTemporal)) + 1;
      next = [...draft, { ...line, idTemporal: nextLineId }];
    }
    this.commit({ ...this.store(), drafts: { ...this.store().drafts, [profileId]: next } });
    return { ok: true };
  }

  remove(profileId: DemoProfileId, idTemporal: number): void {
    if (!findDemoProfile(profileId)) return;
    this.commit({ ...this.store(), drafts: { ...this.store().drafts, [profileId]: this.draft(profileId).filter(l => l.idTemporal !== idTemporal) } });
  }
  clear(profileId: DemoProfileId): void {
    if (!findDemoProfile(profileId)) return;
    this.commit({ ...this.store(), drafts: { ...this.store().drafts, [profileId]: [] } });
  }

  generate(profileId: DemoProfileId): BatchResult | null {
    if (!findDemoProfile(profileId)) return null;
    const state = this.store();
    const draft = this.draft(profileId);
    if (!draft.length || (draft.some(l=>l.tipo==='Tasación')&&!this.admin.employee(profileId)?.puedeTasar)) return null;
    const createdAt = Date.now();
    const active = this.workshop.activeFor(profileId);
    const shiftId = active?.type === 'MECANICA' ? active.id : null;
    // Keep creation order; all Items are consolidated into a single invoice.
    const groups: InvoiceLine[][] = [];
    let itemGroup: InvoiceLine[] | undefined;
    for (const line of draft) {
      if (line.tipo === 'Items') {
        if (!itemGroup) { itemGroup = []; groups.push(itemGroup); }
        itemGroup.push(line);
      } else {
        groups.push([line]);
      }
    }
    const invoices: DemoInvoice[] = groups.map((lines,i) => ({
      id: state.nextId + i, batchId: state.nextId, profileId, createdAt, shiftId,
      tipo: lines[0].tipo, total: lines.reduce((sum,l) => sum + l.total,0), lines,
      ...(lines[0].tipo === 'Tasación' ? { appraisalStatus: 'Pendiente' as const } : {}),
    }));
    // Single snapshot: saves created invoices and removes the draft in the same write.
    this.commit({ ...state, drafts: { ...state.drafts, [profileId]: [] }, invoices: [...state.invoices, ...invoices], nextId: state.nextId + invoices.length });
    return { invoices, total: invoices.reduce((sum,i) => sum + i.total,0) };
  }

  /** Demo permissions are enforced in the data layer as well as the UI. */
  deleteInvoice(actor: DemoProfileId, id: number): boolean {
    if (!canDeleteInvoice(actor)) return false;
    const state = this.store();
    if (!state.invoices.some(invoice => invoice.id === id)) return false;
    this.commit({ ...state, invoices: state.invoices.filter(invoice => invoice.id !== id) });
    return true;
  }

  markAppraisalSent(actor: DemoProfileId, id: number): boolean {
    if (!canManageAppraisals(actor)) return false;
    const state = this.store();
    if (!state.invoices.some(invoice => invoice.id === id && invoice.tipo === 'Tasación' &&
      invoice.appraisalStatus === 'Pendiente')) return false;
    this.commit({ ...state, invoices: state.invoices.map(invoice => invoice.id === id
      ? { ...invoice, appraisalStatus: 'Enviada' as const } : invoice) });
    return true;
  }

  private withSampleInvoices(state: InvoiceStore): InvoiceStore {
    if (state.sampleInvoicesInitialized) return state;
    const samples = createSampleInvoices(state.nextId, Date.now());
    return {
      ...state,
      invoices: [...state.invoices, ...samples],
      nextId: state.nextId + samples.length,
      sampleInvoicesInitialized: true,
    };
  }

  private restore(): void {
    try {
      const storage = this.document.defaultView?.localStorage;
      if (!storage) throw new Error('Storage unavailable');
      const saved = storage.getItem(DEMO_INVOICES_KEY);
      if (saved === null) {
        this.commit(this.withSampleInvoices(emptyStore()));
        return;
      }
      const raw: unknown = JSON.parse(saved);
      if (!isRecord(raw)) throw new Error('Invalid invoice store');
      const drafts = emptyStore().drafts;
      if (isRecord(raw['drafts'])) for (const p of DEMO_PROFILES) drafts[p.id] = readLines(raw['drafts'][p.id],this.items());
      const invoices = Array.isArray(raw['invoices']) ? raw['invoices'].filter(isStoredInvoice)
        .filter((invoice,i,all) => all.findIndex(inv => inv.id === invoice.id) === i) : [];
      const nextId = Math.max(positiveId(raw['nextId']) ? raw['nextId'] : 1, 1 + invoices.reduce((max,i) => Math.max(max,i.id),0));
      const state: InvoiceStore = {
        drafts, invoices, nextId, sampleInvoicesInitialized: raw['sampleInvoicesInitialized'] === true,
      };
      // Migrate D4/D5 snapshots once, preserving existing invoices, drafts and nextId.
      // Even if all invoices are then deleted, the persisted flag prevents re-seeding.
      if (state.sampleInvoicesInitialized) this.store.set(state);
      else this.commit(this.withSampleInvoices(state));
    } catch {
      // If storage is unavailable or malformed, offer a functional in-memory demo.
      this.store.set(this.withSampleInvoices(emptyStore()));
      this.storageState.set(false);
    }
  }

  private commit(state: InvoiceStore): void {
    this.store.set(state);
    try {
      const storage = this.document.defaultView?.localStorage;
      if (!storage) throw new Error('Storage unavailable');
      storage.setItem(DEMO_INVOICES_KEY, JSON.stringify(state));
      this.storageState.set(true);
    } catch {
      // The demo remains functional in memory if persistence is unavailable.
      this.storageState.set(false);
    }
  }
}
