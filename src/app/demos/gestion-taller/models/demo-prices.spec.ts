import { PRICE_SECTIONS, formatDemoPrice, PriceSection } from './demo-prices';
import { APPRAISAL_PRICES, FULL_TUNING_PRICES, ITEM_PRICES, REPAIR_PRICES, previewTotal } from './demo-invoice';

const getSection = (id: PriceSection['id']) => PRICE_SECTIONS.find(section => section.id === id)!;

describe('demo prices catalog', () => {
  it('displays the exact prices calculated by the invoice model', () => {
    const full = getSection('full-tuning');
    expect(full.rows).toHaveLength(FULL_TUNING_PRICES.length);
    for (const row of full.rows) expect(row.value).toBe(previewTotal({tipo:'Full Tuning',categoria:row.label,matricula:'DEMO'}));

    const repairs = getSection('reparaciones');
    expect(repairs.rows).toHaveLength(REPAIR_PRICES.length+1);
    for (const row of repairs.rows.slice(0,-1)) expect(row.value).toBe(previewTotal({tipo:'Reparación',gravedad:row.label}));
    const base = previewTotal({tipo:'Reparación',gravedad:REPAIR_PRICES[0].tipo});
    expect(repairs.rows.at(-1)?.value).toBe(previewTotal({tipo:'Reparación',gravedad:REPAIR_PRICES[0].tipo,grua:true})-base);

    const items = getSection('items');
    expect(items.rows).toHaveLength(ITEM_PRICES.length+1);
    for (const row of items.rows.slice(0,-1)) expect(row.value).toBe(previewTotal({tipo:'Items',item:row.label,cantidad:1}));
    expect(items.rows.at(-1)?.value).toBe(previewTotal({tipo:'Items',item:ITEM_PRICES[0].nombre,cantidad:1,lspd:true}));

    const appraisals = getSection('tasaciones');
    expect(appraisals.rows).toHaveLength(APPRAISAL_PRICES.length);
    for (const row of appraisals.rows) expect(row.value).toBe(previewTotal({tipo:'Tasación',estado:row.label}));
  });

  it('uses the same tuning formulas and the currently applied agreement discount', () => {
    const tuning = getSection('tuneo').rows;
    const full = getSection('full-tuning').rows[0];
    const model = previewTotal({tipo:'Tuneo',categoria:full.label,tuneoSeleccionados:['Motor']});
    expect(model).toBe(full.value*tuning[0].value);
    expect(tuning[1].value).toBe(previewTotal({tipo:'Tuneo',tuneoSeleccionados:['Aleron']}));
    expect(tuning[2].value).toBe(previewTotal({tipo:'Tuneo',tuneoSeleccionados:['Livery']}));
    expect(tuning[2].value).toBe(previewTotal({tipo:'Tuneo',tuneoSeleccionados:['Pintura Llantas']}));
    expect(tuning[3].value).toBe(previewTotal({tipo:'Tuneo',tuneoSeleccionados:['Pintura']}));
    const applied = getSection('convenios').rows.find(row=>row.label==='Aplicado en la demo')!;
    expect(previewTotal({tipo:'Full Tuning',categoria:full.label,convenio:true})).toBe(Math.round(full.value*(1-applied.value)));
    expect(getSection('convenios').rows.slice(0,2).every(row=>row.label==='Referencia original')).toBe(true);
  });

  it('formats the original catalog dollars and percentages', () => {
    expect(formatDemoPrice({label:'Pieza estética',value:1000,unit:'money'})).toBe('$1.000');
    expect(formatDemoPrice({label:'Sistema Antilag',value:30000,unit:'money'})).toBe('$30.000');
    expect(formatDemoPrice({label:'Tarifa',value:600,unit:'money'})).toBe('$600');
    expect(formatDemoPrice({label:'Pieza de rendimiento',value:.3,unit:'percent'})).toBe('30 %');
  });
});
