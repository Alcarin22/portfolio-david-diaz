import {
  AGREEMENT_RATE, APPRAISAL_PRICES, FULL_TUNING_PRICES, ITEM_PRICES, LSPD_KIT_PRICE,
  PERFORMANCE_PIECE_RATE, REPAIR_PRICES, TOW_PRICE, cosmeticPrice, ItemPrice, isRepairKit,
} from './demo-invoice';

export interface PriceRow {
  readonly label: string;
  readonly value: number;
  readonly unit: 'money' | 'percent';
}
export interface PriceSection {
  readonly id: 'full-tuning' | 'reparaciones' | 'tuneo' | 'items' | 'convenios' | 'tasaciones';
  readonly title: string;
  readonly rows: readonly PriceRow[];
  readonly description?: string;
}

const money = (label: string, value: number): PriceRow => ({ label, value, unit: 'money' });
const percent = (label: string, value: number): PriceRow => ({ label, value, unit: 'percent' });
export function formatDemoPrice(row: PriceRow): string {
  return row.unit === 'percent' ? Math.round(row.value * 100) + ' %' : '$' + Math.round(row.value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Read-only projection of the invoice model; actual demo prices are defined exactly once. */
export function priceSections(items:readonly ItemPrice[]=ITEM_PRICES):readonly PriceSection[] {return [
  {
    id: 'full-tuning', title: 'Full Tuning',
    rows: FULL_TUNING_PRICES.map(p => money(p.categoria, p.precio)),
  },
  {
    id: 'reparaciones', title: 'Reparaciones',
    rows: [...REPAIR_PRICES.map(p => money(p.tipo,p.precio)), money('Grúa', TOW_PRICE)],
  },
  {
    id: 'tuneo', title: 'Tuneo',
    rows: [
      percent('Pieza de rendimiento', PERFORMANCE_PIECE_RATE),
      money('Pieza estética', cosmeticPrice('Aleron')),
      money('Livery / Pintura de llantas', cosmeticPrice('Livery')),
      money('Pintura', cosmeticPrice('Pintura')),
    ],
    description: 'El precio de cada pieza de rendimiento se calcula sobre el Full Tuning de la categoría del vehículo.',
  },
  {
    id: 'items', title: 'Items',
    rows: [...items.map(p => money(p.nombre,p.precio)), ...items.filter(p=>isRepairKit(p.nombre)).map(p=>money(p.nombre+' · LSPD',LSPD_KIT_PRICE))],
    description: 'La tarifa LSPD se aplica únicamente al kit de reparación.',
  },
  {
    id: 'convenios', title: 'Convenios',
    // 10 % and 15 % appear in the supplied reference catalog; only the 20 % rule is simulated.
    rows: [
      percent('Referencia original', .1),
      percent('Referencia original', .15),
      percent('Aplicado en la demo', AGREEMENT_RATE),
    ],
    description: 'La demo aplica el ' + Math.round(AGREEMENT_RATE * 100) + '% al activar un convenio en Reparación, Full Tuning o Tuneo.',
  },
  {
    id: 'tasaciones', title: 'Tasaciones',
    rows: APPRAISAL_PRICES.map(p => money(p.estado,p.precio)),
    description: 'Tarifas orientativas de la demostración.',
  },
];}
export const PRICE_SECTIONS=priceSections();
