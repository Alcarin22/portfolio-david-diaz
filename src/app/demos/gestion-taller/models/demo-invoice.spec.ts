import { quoteInvoice, previewTotal } from './demo-invoice';

describe('Workshop invoice pricing', () => {
  it('calculates repair, towing and discount', () => {
    const quote = quoteInvoice({ tipo: 'Reparación', gravedad: 'Avanzada (5-6)', grua: true, convenio: true });
    expect(quote.ok && quote.line.total).toBe(1120);
  });

  it('only applies the LSPD price to kits and validates integers', () => {
    expect(previewTotal({ tipo: 'Items', item: 'Kit Reparación', cantidad: 3, lspd: true })).toBe(1500);
    expect(previewTotal({ tipo: 'Items', item: 'Sistema Antilag', cantidad: 1, lspd: true })).toBe(30000);
    expect(quoteInvoice({ tipo: 'Items', item: 'Kit Reparación', cantidad: 1.5 }).ok).toBe(false);
    expect(quoteInvoice({ tipo: 'Items', item: 'Kit Reparación', cantidad: 0 }).ok).toBe(false);
  });

  it('validates appraisal and Full Tuning and uses the defined demo prices', () => {
    expect(quoteInvoice({ tipo: 'Tasación', estado: 'SERIE', matricula: 'DEMO' }).ok).toBe(false);
    expect(previewTotal({ tipo: 'Tasación', estado: 'FULL TUNING' })).toBe(1500);
    const quote = quoteInvoice({ tipo: 'Full Tuning', categoria: 'Super', matricula: 'demo123', convenio: true });
    expect(quote.ok && quote.line.total).toBe(16800);
    expect(quote.ok && quote.line.payload.matricula).toBe('DEMO123');
  });

  it('requires a category only for performance, uses special cosmetic prices and deduplicates selected pieces', () => {
    const cosmetic = quoteInvoice({ tipo: 'Tuneo', matricula: 'DEMO', tuneoSeleccionados: ['Pintura','Livery','Motor','Motor'] });
    expect(cosmetic.ok).toBe(false);
    const pureCosmetic = quoteInvoice({ tipo: 'Tuneo', matricula: 'DEMO', tuneoSeleccionados: ['Pintura','Livery','Pintura Llantas','Escape'] });
    expect(pureCosmetic.ok && pureCosmetic.line.total).toBe(4000);
    const tuning = quoteInvoice({ tipo: 'Tuneo', matricula: 'DEMO', categoria: 'Super', tuneoSeleccionados: ['Motor','Frenos','Pintura','Motor'], convenio: true });
    expect(tuning.ok && tuning.line.total).toBe(11680);
  });
});
