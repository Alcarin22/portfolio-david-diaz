import type { DemoProfileId } from './demo-profile';

export const AGREEMENT_CATEGORIES = ['Estado', 'Talleres', 'Ocio', 'Alimentación', 'Otros'] as const;
export type AgreementCategory = typeof AGREEMENT_CATEGORIES[number];
export const AGREEMENT_STATUSES = ['Activo', 'Inactivo'] as const;
export type AgreementStatus = typeof AGREEMENT_STATUSES[number];

export const MAX_AGREEMENT_ATTACHMENT_BYTES = 512 * 1024;
export const MAX_AGREEMENT_STORE_CHARS = 1_500_000;
export const MAX_AGREEMENT_NAME = 120;
export const MAX_AGREEMENT_CONDITIONS = 2000;
const ALLOWED_MIME = ['text/plain','application/pdf','image/png','image/jpeg','image/webp'] as const;
export type AgreementMime = typeof ALLOWED_MIME[number];

export interface AgreementAttachment {
  readonly name: string;
  readonly type: AgreementMime;
  readonly size: number;
  readonly base64: string;
}
export interface AgreementDraft {
  local: string;
  categoria: AgreementCategory;
  estado: AgreementStatus;
  condicionesLsc: string;
  condicionesLocal: string;
  attachment: AgreementAttachment | null;
}
export interface DemoAgreement extends Readonly<AgreementDraft> {
  readonly id: number;
}
export interface AgreementStore {
  readonly version: 1;
  readonly nextId: number;
  readonly agreements: readonly DemoAgreement[];
}
export type AgreementResult = { ok: true; agreement?: DemoAgreement } | { ok: false; error: string };

export function canManageAgreements(role: DemoProfileId | undefined | null): boolean {
  return role === 'admin';
}
export function emptyAgreementDraft(): AgreementDraft {
  return {local:'',categoria:'Estado',estado:'Activo',condicionesLsc:'',condicionesLocal:'',attachment:null};
}
export function isAttachment(raw: unknown): raw is AgreementAttachment {
  if (!raw || typeof raw !== 'object') return false;
  const a = raw as Partial<AgreementAttachment>;
  if (typeof a.name !== 'string' || !a.name.trim() || a.name.length > 150 || /[\\/\u0000-\u001f]/.test(a.name) ||
      !ALLOWED_MIME.some(type=>type===a.type) || typeof a.size !== 'number' || !Number.isSafeInteger(a.size) ||
      a.size < 1 || a.size > MAX_AGREEMENT_ATTACHMENT_BYTES || typeof a.base64 !== 'string' ||
      a.base64.length !== 4*Math.ceil(a.size/3) || !/^[A-Za-z0-9+/]+={0,2}$/.test(a.base64)) return false;
  const padding = a.base64.endsWith('==') ? 2 : a.base64.endsWith('=') ? 1 : 0;
  return a.base64.length / 4 * 3 - padding === a.size;
}
export function normalizeAgreement(raw: unknown): AgreementDraft | null {
  if (!raw || typeof raw !== 'object') return null;
  const d = raw as Partial<AgreementDraft>;
  if (typeof d.local !== 'string' || !d.local.trim() || d.local.trim().length > MAX_AGREEMENT_NAME ||
      !AGREEMENT_CATEGORIES.some(c=>c===d.categoria) || !AGREEMENT_STATUSES.some(s=>s===d.estado) ||
      typeof d.condicionesLsc !== 'string' || d.condicionesLsc.length > MAX_AGREEMENT_CONDITIONS ||
      typeof d.condicionesLocal !== 'string' || d.condicionesLocal.length > MAX_AGREEMENT_CONDITIONS ||
      !(d.attachment === null || isAttachment(d.attachment))) return null;
  return {
    local:d.local.trim(), categoria:d.categoria!, estado:d.estado!, condicionesLsc:d.condicionesLsc.trim(),
    condicionesLocal:d.condicionesLocal.trim(), attachment:d.attachment ? { ...d.attachment } : null,
  };
}
export function parseAgreementStore(raw: unknown): AgreementStore | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Partial<AgreementStore>;
  if (s.version !== 1 || typeof s.nextId !== 'number' || !Number.isSafeInteger(s.nextId) || s.nextId < 1 ||
      s.nextId >= Number.MAX_SAFE_INTEGER || !Array.isArray(s.agreements)) return null;
  const agreements: DemoAgreement[] = [];
  const ids = new Set<number>();
  for (const a of s.agreements) {
    if (!a || !Number.isSafeInteger(a.id) || a.id<1 || ids.has(a.id) || a.id>=s.nextId) return null;
    const draft = normalizeAgreement(a);
    if (!draft) return null;
    ids.add(a.id); agreements.push({id:a.id,...draft});
  }
  return {version:1,nextId:s.nextId,agreements};
}

function encode(bytes: Uint8Array): string {
  let binary = '';
  for(let offset=0;offset<bytes.length;offset+=8192) binary += String.fromCharCode(...bytes.subarray(offset,offset+8192));
  return btoa(binary);
}
export function attachmentBytes(attachment: AgreementAttachment): Uint8Array<ArrayBuffer> {
  const binary = atob(attachment.base64);
  const bytes = new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++) bytes[i]=binary.charCodeAt(i);
  return bytes;
}
export function attachmentText(attachment: AgreementAttachment): string {
  return new TextDecoder().decode(attachmentBytes(attachment));
}

function mimeForFile(file: File): AgreementMime | undefined {
  const ext = file.name.toLowerCase().split('.').pop();
  const byExtension: Record<string,AgreementMime> = {txt:'text/plain',pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp'};
  const mime = ext ? byExtension[ext] : undefined;
  return mime && (!file.type || file.type===mime || file.type==='application/octet-stream') ? mime : undefined;
}

/** Only safe, limited-size local attachments. Nothing is uploaded or rendered as executable HTML. */
export async function readAgreementAttachment(file: File): Promise<AgreementAttachment> {
  const type = mimeForFile(file);
  if (!type) throw new Error('Selecciona un PDF, PNG, JPG, WEBP o TXT.');
  if (file.size < 1 || file.size > MAX_AGREEMENT_ATTACHMENT_BYTES) throw new Error('El archivo debe ocupar entre 1 byte y 512 KB.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const record = { name:file.name.replace(/[\\/\u0000-\u001f]/g,'_').slice(0,150),type,size:bytes.length,base64:encode(bytes) };
  if (!isAttachment(record)) throw new Error('No se pudo leer el archivo seleccionado.');
  return record;
}

function exampleDocument(name: string, conditions: string): AgreementAttachment {
  const content = 'CONVENIO DE DEMOSTRACIÓN · LSC CENTRAL\n\nLocal ficticio: '+name+'\n\n'+conditions+'\n\nDocumento de ejemplo sin validez real.';
  const bytes = new TextEncoder().encode(content);
  return {name:'convenio-demo-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.txt',type:'text/plain',size:bytes.length,base64:encode(bytes)};
}

export function createAgreementExamples(): AgreementStore {
  const rows: readonly {local:string; categoria:AgreementCategory; estado:AgreementStatus; lsc:string; otro:string; document?:boolean}[] = [
    {local:'Departamento de Seguridad Demo',categoria:'Estado',estado:'Activo',lsc:'Prioridad de atención para vehículos de servicio y condiciones especiales en reparaciones.',otro:'Identificar los vehículos autorizados antes de solicitar el descuento.',document:true},
    {local:'Servicios Sanitarios Demo',categoria:'Estado',estado:'Activo',lsc:'Atención preferente a vehículos de emergencia.',otro:'Coordinar las citas de mantenimiento con el encargado del taller.'},
    {local:'Meridian Motorworks Demo',categoria:'Talleres',estado:'Activo',lsc:'Derivar trabajos de especialidad y acordar previamente los presupuestos.',otro:'Respetar los acuerdos de servicio y las citas confirmadas.',document:true},
    {local:'Northline Garage Demo',categoria:'Talleres',estado:'Inactivo',lsc:'Acuerdo de colaboración suspendido hasta nueva revisión.',otro:'Confirmar las condiciones antes de reactivar el convenio.'},
    {local:'Apex Club Demo',categoria:'Ocio',estado:'Activo',lsc:'Colaboración en exhibiciones de vehículos y eventos del local.',otro:'Facilitar el espacio de exhibición y comunicar las fechas con antelación.'},
    {local:'Circuit Lounge Demo',categoria:'Ocio',estado:'Activo',lsc:'Descuento acordado en servicios de mantenimiento para personal acreditado.',otro:'Ofrecer condiciones especiales a empleados identificados de LSC.'},
    {local:'Route 68 Diner Demo',categoria:'Alimentación',estado:'Activo',lsc:'Condiciones de mantenimiento para los vehículos del local.',otro:'Ofrecer un descuento en consumiciones al personal del taller.',document:true},
    {local:'Harbor Café Demo',categoria:'Alimentación',estado:'Inactivo',lsc:'Convenio pendiente de renovación.',otro:'Revisar las condiciones de colaboración antes de activarlo.'},
    {local:'Westpoint Logistics Demo',categoria:'Otros',estado:'Activo',lsc:'Revisión programada de vehículos de reparto.',otro:'Solicitar el mantenimiento con cita previa.'},
    {local:'Summit Rentals Demo',categoria:'Otros',estado:'Inactivo',lsc:'Acuerdo de flota en revisión.',otro:'Confirmar el listado de vehículos antes de activar el convenio.'},
  ];
  const agreements: DemoAgreement[] = rows.map((r,i)=>({
    id:i+1,local:r.local,categoria:r.categoria,estado:r.estado,condicionesLsc:r.lsc,condicionesLocal:r.otro,
    attachment:r.document ? exampleDocument(r.local,r.lsc+'\n'+r.otro) : null,
  }));
  return {version:1,nextId:agreements.length+1,agreements};
}
