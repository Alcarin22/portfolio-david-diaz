import { DEMO_MANUAL } from './demo-manual';
import { documentImageUrl, documentPageNumbers, documentPdfUrl, isDocumentPage } from './demo-documents';

describe('Manual LSC',()=>{
  it('provides eight fictional pages and the local PDF',()=>{
    expect(DEMO_MANUAL.titulo).toBe('Manual LSC');
    expect(documentPageNumbers(DEMO_MANUAL)).toEqual([1,2,3,4,5,6,7,8]);
    expect(documentPdfUrl(DEMO_MANUAL)).toBe('/demos/gestion-taller/assets/manual-lsc/manual-lsc-demo.pdf');
    expect(documentImageUrl(DEMO_MANUAL,8)).toBe('/demos/gestion-taller/assets/manual-lsc/pagina-08.png');
    expect(DEMO_MANUAL.paginas.every(p=>p.apartados.length===3)).toBe(true);
  });
  it('rejects invalid page numbers',()=>{
    for(const n of [NaN,Infinity,-1,0,1.5,9]){
      expect(isDocumentPage(DEMO_MANUAL,n)).toBe(false);
      expect(documentImageUrl(DEMO_MANUAL,n)).toBeNull();
    }
  });
});
