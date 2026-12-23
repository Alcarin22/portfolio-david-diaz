import { DemoProfileId } from './demo-profile';

export const INVOICE_TYPES = ['Reparación', 'Items', 'Tasación', 'Full Tuning', 'Tuneo'] as const;
export type InvoiceType = typeof INVOICE_TYPES[number];

// Shared catalog for Factura and Precios.
// Tariffs from the supplied frontend's Precios page. Appraisal prices are demo assumptions.
export const REPAIR_PRICES = [
  { id: 1, tipo: 'Basica (1-2)', precio: 600 }, { id: 2, tipo: 'Media (3-4)', precio: 700 },
  { id: 3, tipo: 'Avanzada (5-6)', precio: 800 },
] as const;
export interface ItemPrice { readonly id:number; readonly nombre:string; readonly precio:number }
export const ITEM_PRICES = [
  { id: 1, nombre: 'Kit Reparación', precio: 800 }, { id: 2, nombre: 'Sistema Antilag', precio: 30000 },
  { id: 3, nombre: 'Muñeco Arthur', precio: 800 }, { id: 4, nombre: 'Peluche Torque', precio: 500 },
  { id: 5, nombre: 'Peluche Chispa', precio: 500 }, { id: 6, nombre: 'Peluche Remache', precio: 500 },
  { id: 7, nombre: 'Peluche Volt', precio: 500 }, { id: 8, nombre: 'Peluche Piston', precio: 500 },
  { id: 9, nombre: 'Peluche Nitro', precio: 500 }, { id: 10, nombre: 'Mochila (/tienda)', precio: 500 },
  { id: 11, nombre: 'Pack 3 Mochilas (/tienda)', precio: 1200 }, { id: 12, nombre: 'Colección Mochilas (/tienda)', precio: 13000 },
] as const;
export const APPRAISAL_PRICES = [
  { id: 1, estado: 'SERIE', precio: 1000 }, { id: 2, estado: 'FULL TUNING', precio: 1500 },
] as const;
export const FULL_TUNING_PRICES = [
  { id: 1, categoria: 'Compacto', precio: 5500 }, { id: 2, categoria: 'Coupe', precio: 6500 },
  { id: 3, categoria: 'Moto', precio: 5500 }, { id: 4, categoria: 'Muscle', precio: 6500 },
  { id: 5, categoria: 'Offroad', precio: 10500 }, { id: 6, categoria: 'Sedan', precio: 6500 },
  { id: 7, categoria: 'SUV', precio: 9000 }, { id: 8, categoria: 'Deportivo', precio: 13000 },
  { id: 9, categoria: 'Deportivo Clasico', precio: 13000 }, { id: 10, categoria: 'Van', precio: 5500 },
  { id: 11, categoria: 'Super', precio: 21000 }, { id: 12, categoria: 'VIP', precio: 10000 },
] as const;
export const PERFORMANCE_OPTIONS: readonly string[] = ['Motor', 'Frenos', 'Transmisión', 'Suspensión', 'Blindaje', 'Turbo'];
export const COSMETIC_OPTIONS: readonly string[] = [
  'Aleron', 'Parachoques Delantero', 'Parachoques Trasero', 'Falda Lateral', 'Escape', 'Jaula Antivuelco',
  'Reja', 'Capo', 'Guardabarros Derecho', 'Guardabarros Izquierdo', 'Techo', 'Trim A', 'Ornamentas',
  'Panel', 'Marcador', 'Altavoz de puerta', 'Asientos', 'Volante', 'Palanca de cambios', 'Placa', 'Maletero',
  'Hydraulica', 'Bloque Motor', 'Filtro de aire', 'Cubierta de arco', 'Antena', 'Trim B',
  'Deposito de combustible', 'Livery', 'Claxon', 'Pintura', 'Window Tint', 'Neon', 'Faro Xenon',
  'Humo Neumatico', 'Llanta', 'Pintura Llantas', 'Old Livery', 'Plate Index',
];
export const TOW_PRICE = 600;
export const LSPD_KIT_PRICE = 500;
export const AGREEMENT_RATE = .2;
export const PERFORMANCE_PIECE_RATE = .3;
export const MAX_QUANTITY = 999;
export function cosmeticPrice(piece: string): number {
  return piece === 'Pintura' ? 2000 : piece === 'Livery' || piece === 'Pintura Llantas' ? 500 : 1000;
}

export interface InvoicePayload {
  readonly tipo: InvoiceType;
  readonly convenio?: boolean;
  readonly lspd?: boolean;
  readonly gravedad?: string;
  readonly grua?: boolean;
  readonly item?: string;
  readonly itemId?: number;
  readonly cantidad?: number;
  readonly matricula?: string;
  readonly modelo?: string;
  readonly estado?: string;
  readonly otros?: string;
  readonly categoria?: string;
  readonly tuneoSeleccionados?: readonly string[];
}
export interface PricedLine {
  readonly tipo: InvoiceType;
  readonly descripcion: string;
  readonly total: number;
  readonly payload: InvoicePayload;
}
export interface InvoiceLine extends PricedLine {
  readonly idTemporal: number;
}
export interface DemoInvoice {
  readonly id: number;
  readonly batchId: number;
  readonly profileId: DemoProfileId;
  readonly createdAt: number;
  readonly shiftId: string | null;
  readonly tipo: InvoiceType;
  readonly total: number;
  readonly lines: readonly InvoiceLine[];
  readonly appraisalStatus?: 'Pendiente' | 'Enviada';
}

export type QuoteResult = { ok: true; line: PricedLine } | { ok: false; error: string };
export function isInvoiceType(value: unknown): value is InvoiceType {
  return INVOICE_TYPES.some(t => t === value);
}
export function isRepairKit(item: string | undefined): boolean {
  const name=item?.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()??'';
  return name.includes('kit')&&name.includes('reparacion');
}

export function previewTotal(payload: InvoicePayload | null, items:readonly ItemPrice[]=ITEM_PRICES): number {
  if (!payload) return 0;
  let base = 0;
  switch (payload.tipo) {
    case 'Reparación':
      base = (REPAIR_PRICES.find(r => r.tipo === payload.gravedad)?.precio ?? 0) + (payload.grua ? TOW_PRICE : 0);
      break;
    case 'Items': {
      const item = items.find(i=>payload.itemId!==undefined?i.id===payload.itemId:i.nombre===payload.item);
      const quantity = payload.cantidad ?? 0;
      if (!item || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) return 0;
      base = (payload.lspd && isRepairKit(item.nombre) ? LSPD_KIT_PRICE : item.precio) * quantity;
      break;
    }
    case 'Tasación':
      base = APPRAISAL_PRICES.find(t => t.estado === payload.estado)?.precio ?? 0;
      break;
    case 'Full Tuning':
      base = FULL_TUNING_PRICES.find(t => t.categoria === payload.categoria)?.precio ?? 0;
      break;
    case 'Tuneo': {
      const selected = new Set(payload.tuneoSeleccionados ?? []);
      const categoryPrice = FULL_TUNING_PRICES.find(t => t.categoria === payload.categoria)?.precio ?? 0;
      base = PERFORMANCE_OPTIONS.filter(p => selected.has(p)).length * categoryPrice * PERFORMANCE_PIECE_RATE +
        COSMETIC_OPTIONS.filter(p => selected.has(p)).reduce((sum,p) => sum + cosmeticPrice(p),0);
      break;
    }
  }
  const discount = payload.convenio && ['Reparación','Full Tuning','Tuneo'].includes(payload.tipo);
  return Math.round(base * (discount ? 1 - AGREEMENT_RATE : 1));
}

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0,max) : '';
}

/** Validate and normalize all data independently of the form. Never trust a client-supplied total. */
export function quoteInvoice(raw: InvoicePayload, items:readonly ItemPrice[]=ITEM_PRICES): QuoteResult {
  const fail = (error: string): QuoteResult => ({ ok: false, error });
  if (!raw || typeof raw !== 'object' || !isInvoiceType(raw.tipo)) return fail('Selecciona un tipo de factura.');
  const convenio = raw.convenio === true;
  let payload: InvoicePayload;
  let descripcion: string;
  switch (raw.tipo) {
    case 'Reparación': {
      const repair = REPAIR_PRICES.find(r => r.tipo === raw.gravedad);
      if (!repair) return fail('Debes seleccionar un tipo de reparación.');
      payload = { tipo: raw.tipo, gravedad: repair.tipo, grua: raw.grua === true, convenio };
      descripcion = repair.tipo + (payload.grua ? ' · Grúa' : '') + (convenio ? ' · Convenio' : '');
      break;
    }
    case 'Items': {
      const item = items.find(i=>raw.itemId!==undefined?i.id===raw.itemId:i.nombre===raw.item);
      if (!item) return fail('Debes seleccionar un item.');
      const cantidad = raw.cantidad;
      if (typeof cantidad !== 'number' || !Number.isSafeInteger(cantidad) || cantidad < 1 || cantidad > MAX_QUANTITY)
        return fail('La cantidad debe ser un número entero entre 1 y ' + MAX_QUANTITY + '.');
      const lspd = raw.lspd === true && isRepairKit(item.nombre);
      payload = { tipo: raw.tipo, item: item.nombre, itemId:item.id, cantidad, lspd, convenio: false };
      descripcion = item.nombre + ' x' + cantidad + (lspd ? ' · LSPD' : '');
      break;
    }
    case 'Tasación': {
      const matricula = clean(raw.matricula,20).toUpperCase();
      const modelo = clean(raw.modelo,80);
      const estado = APPRAISAL_PRICES.find(t => t.estado === raw.estado)?.estado;
      if (!matricula) return fail('Debes indicar la matrícula del vehículo.');
      if (!modelo) return fail('Debes indicar el modelo del vehículo.');
      if (!estado) return fail('Debes seleccionar el estado de la tasación.');
      payload = { tipo: raw.tipo, matricula, modelo, estado, otros: clean(raw.otros,300), convenio: false };
      descripcion = modelo + ' · ' + estado + ' · ' + matricula;
      break;
    }
    case 'Full Tuning': {
      const matricula = clean(raw.matricula,20).toUpperCase();
      const categoria = FULL_TUNING_PRICES.find(t => t.categoria === raw.categoria)?.categoria;
      if (!matricula) return fail('Debes indicar la matrícula del vehículo.');
      if (!categoria) return fail('Debes seleccionar una categoría de Full Tuning.');
      payload = { tipo: raw.tipo, matricula, categoria, convenio };
      descripcion = categoria + ' · ' + matricula + (convenio ? ' · Convenio' : '');
      break;
    }
    case 'Tuneo': {
      const matricula = clean(raw.matricula,20).toUpperCase();
      const categoria = FULL_TUNING_PRICES.find(t => t.categoria === raw.categoria)?.categoria;
      const selected = Array.isArray(raw.tuneoSeleccionados) ? raw.tuneoSeleccionados : [];
      const available = [...PERFORMANCE_OPTIONS, ...COSMETIC_OPTIONS];
      if (!matricula) return fail('Debes indicar la matrícula del vehículo.');
      if (!selected.length || selected.some(p => !available.includes(p))) return fail('Debes seleccionar al menos una pieza de tuneo válida.');
      const tuneoSeleccionados = available.filter(p => selected.includes(p));
      if (tuneoSeleccionados.some(p => PERFORMANCE_OPTIONS.includes(p)) && !categoria)
        return fail('Debes seleccionar la categoría del vehículo para mejoras de rendimiento.');
      payload = { tipo: raw.tipo, matricula, ...(categoria ? { categoria } : {}), tuneoSeleccionados, convenio };
      descripcion = tuneoSeleccionados.join(', ') + ' · ' + matricula + (convenio ? ' · Convenio' : '');
      break;
    }
  }
  return { ok: true, line: { tipo: payload.tipo, payload, descripcion, total: previewTotal(payload,items) } };
}
