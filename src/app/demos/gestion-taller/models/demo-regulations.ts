import { REGULATION_DATA } from './demo-regulations-data';
import { DemoDocument, DocumentPage } from './demo-documents';

export type RegulationId = typeof REGULATION_DATA[number]['id'];
export type RegulationPage = DocumentPage;
export interface DemoRegulation extends DemoDocument {
  readonly id:RegulationId;
}

const ASSET_ROOT='/demos/gestion-taller/assets/normativas';
export const DEMO_REGULATIONS:readonly DemoRegulation[]=REGULATION_DATA.map(doc=>({
  ...doc,assetDirectory:ASSET_ROOT+'/'+doc.id,
}));

export function findRegulation(id:RegulationId|null):DemoRegulation|null {
  return DEMO_REGULATIONS.find(doc=>doc.id===id)??null;
}

// Preserve the existing regulation helpers; navigation is shared with Manual LSC.
export {
  documentPageNumbers as regulationPageNumbers,
  isDocumentPage as isRegulationPage,
  documentPdfUrl as regulationPdfUrl,
  documentImageUrl as regulationImageUrl,
} from './demo-documents';
