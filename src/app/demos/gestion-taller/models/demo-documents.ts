export interface DocumentPage {
  readonly titulo: string;
  readonly introduccion: string;
  readonly apartados: readonly { readonly titulo: string; readonly texto: string }[];
}

/** All entries are fixed, local documents generated for the public demo. */
export interface DemoDocument {
  readonly id: string;
  readonly titulo: string;
  readonly descripcion: string;
  readonly icono: string;
  readonly pdfNombre: string;
  readonly paginas: readonly DocumentPage[];
  readonly assetDirectory: string;
}

export function documentPageNumbers(doc:DemoDocument|null):number[] {
  return Array.from({length:doc?.paginas.length??0},(_,i)=>i+1);
}
export function isDocumentPage(doc:DemoDocument|null,page:number):boolean {
  return doc!==null && Number.isInteger(page) && page>=1 && page<=doc.paginas.length;
}
export function documentPdfUrl(doc:DemoDocument):string {
  return doc.assetDirectory+'/'+doc.pdfNombre;
}
export function documentImageUrl(doc:DemoDocument,page:number):string|null {
  if(!isDocumentPage(doc,page))return null;
  return doc.assetDirectory+'/pagina-'+String(page).padStart(2,'0')+'.png';
}
