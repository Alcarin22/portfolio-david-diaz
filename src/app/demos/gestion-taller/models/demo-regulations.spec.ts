import { DEMO_REGULATIONS, findRegulation, isRegulationPage, regulationImageUrl, regulationPageNumbers, regulationPdfUrl } from './demo-regulations';

describe('Demo regulations',()=>{
  it('contains both fictional regulations and seven matching preview pages',()=>{
    expect(DEMO_REGULATIONS.map(d=>d.id)).toEqual(['general','locales']);
    expect(DEMO_REGULATIONS.map(d=>d.paginas.length)).toEqual([4,3]);
    const general=findRegulation('general')!;
    const locales=findRegulation('locales')!;
    expect(regulationPageNumbers(general)).toEqual([1,2,3,4]);
    expect(regulationPageNumbers(locales)).toEqual([1,2,3]);
    expect(regulationPdfUrl(general)).toBe('/demos/gestion-taller/assets/normativas/general/normativa-general-demo.pdf');
    expect(regulationImageUrl(locales,3)).toBe('/demos/gestion-taller/assets/normativas/locales/pagina-03.png');
    expect(DEMO_REGULATIONS.every(d=>d.paginas.every(p=>p.apartados.length===3))).toBe(true);
  });
  it('rejects invalid and out-of-range pages',()=>{
    const locales=findRegulation('locales')!;
    for(const n of [NaN,Infinity,-1,0,1.5,4]) {
      expect(isRegulationPage(locales,n)).toBe(false);
      expect(regulationImageUrl(locales,n)).toBeNull();
    }
    expect(findRegulation(null)).toBeNull();
    expect(regulationPageNumbers(null)).toEqual([]);
  });
});
