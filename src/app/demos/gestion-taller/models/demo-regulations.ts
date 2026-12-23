import { REGULATION_DATA } from './demo-regulations-data';

export type RegulationId = typeof REGULATION_DATA[number]['id'];
export interface RegulationPage {
  readonly titulo: string;
  readonly introduccion: string;
  readonly apartados: readonly { readonly titulo: string; readonly texto: string }[];
}
export interface DemoRegulation {
  readonly id:RegulationId;
  readonly titulo:string;
  readonly descripcion:string;
  readonly icono:string;
  readonly pdfNombre:string;
  readonly paginas:readonly RegulationPage[];
}

export const DEMO_REGULATIONS:readonly DemoRegulation[]=REGULATION_DATA;
const ASSET_ROOT='/demos/gestion-taller/assets/normativas';

export function findRegulation(id:RegulationId|null):DemoRegulation|null {
  return DEMO_REGULATIONS.find(doc=>doc.id===id)??null;
}
export function regulationPageNumbers(doc:DemoRegulation|null):number[] {
  return Array.from({length:doc?.paginas.length??0},(_,i)=>i+1);
}
export function isRegulationPage(doc:DemoRegulation|null,page:number):boolean {
  return doc!==null && Number.isInteger(page) && page>=1 && page<=doc.paginas.length;
}
export function regulationPdfUrl(doc:DemoRegulation):string {
  return ASSET_ROOT+'/'+doc.id+'/'+doc.pdfNombre;
}
export function regulationImageUrl(doc:DemoRegulation,page:number):string|null {
  if(!isRegulationPage(doc,page))return null;
  return ASSET_ROOT+'/'+doc.id+'/pagina-'+String(page).padStart(2,'0')+'.png';
}
