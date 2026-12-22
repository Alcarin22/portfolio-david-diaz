import type { DemoProfileId } from './demo-profile';

export const VEHICLE_TEXT_LIMIT = 90;
export const VEHICLE_URL_LIMIT = 2048;
export const VEHICLE_PRICE_LIMIT = 1_000_000_000;
export const VEHICLE_STORE_LIMIT = 600_000;

export interface VehicleDraft {
  marca: string;
  modelo: string;
  categoria: string;
  precio: number;
  imagenUrl: string | null;
  activo: boolean;
}

export interface DemoVehicle extends Readonly<VehicleDraft> {
  readonly id: number;
}

export interface VehicleStore {
  readonly version: 1;
  readonly nextId: number;
  readonly vehicles: readonly DemoVehicle[];
}

export type VehicleSort = 'marca' | 'modelo' | 'categoria' | 'precio-asc' | 'precio-desc';
export interface VehicleFilters {
  search: string;
  brand: string;
  category: string;
  sort: VehicleSort;
}
export type VehicleResult = {ok: true; vehicle?: DemoVehicle} | {ok: false; error: string};

export function canManageVehicles(role: DemoProfileId | undefined | null): boolean {
  return role === 'admin';
}

export function emptyVehicleDraft(): VehicleDraft {
  return {marca:'',modelo:'',categoria:'',precio:0,imagenUrl:null,activo:true};
}
export function emptyVehicleFilters(): VehicleFilters {
  return {search:'',brand:'',category:'',sort:'marca'};
}

/** As in the original UI, an optional image must be an HTTPS URL.
 * Examples have no remote URLs; the catalog works completely offline by default.
 */
export function validVehicleImage(value: string): boolean {
  if(value.length>VEHICLE_URL_LIMIT) return false;
  try {
    const url=new URL(value);
    return url.protocol==='https:' && !!url.hostname && !url.username && !url.password;
  } catch { return false; }
}

export function normalizeVehicle(value: unknown): VehicleDraft | null {
  if (!value || typeof value !== 'object') return null;
  const d=value as Partial<VehicleDraft>;
  const text=(s:unknown):s is string=>typeof s==='string' && !!s.trim() && s.trim().length<=VEHICLE_TEXT_LIMIT;
  if (!text(d.marca) || !text(d.modelo) || !text(d.categoria) ||
      typeof d.precio!=='number' || !Number.isSafeInteger(d.precio) || d.precio<0 || d.precio>VEHICLE_PRICE_LIMIT ||
      typeof d.activo!=='boolean' || !(d.imagenUrl===null || typeof d.imagenUrl==='string')) return null;
  const image=d.imagenUrl?.trim() || null;
  if (image && !validVehicleImage(image)) return null;
  return {marca:d.marca.trim(),modelo:d.modelo.trim(),categoria:d.categoria.trim(),precio:d.precio,imagenUrl:image,activo:d.activo};
}

export function parseVehicleStore(value: unknown): VehicleStore | null {
  if (!value || typeof value!=='object') return null;
  const store=value as Partial<VehicleStore>;
  if (store.version!==1 || typeof store.nextId!=='number' || !Number.isSafeInteger(store.nextId) ||
      store.nextId<1 || store.nextId>=Number.MAX_SAFE_INTEGER || !Array.isArray(store.vehicles)) return null;
  const vehicles:DemoVehicle[]=[];
  const ids=new Set<number>();
  for (const v of store.vehicles) {
    if(!v || !Number.isSafeInteger(v.id) || v.id<1 || v.id>=store.nextId || ids.has(v.id)) return null;
    const draft=normalizeVehicle(v);
    if(!draft) return null;
    ids.add(v.id);vehicles.push({id:v.id,...draft});
  }
  return {version:1,nextId:store.nextId,vehicles};
}

const compare=(a:string,b:string)=>a.localeCompare(b,'es',{sensitivity:'base',numeric:true});
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();

export function vehicleOptions(vehicles:readonly DemoVehicle[],field:'marca'|'categoria'):string[] {
  return [...new Set(vehicles.map(v=>v[field]))].sort(compare);
}

export function filterVehicles(vehicles:readonly DemoVehicle[],filters:VehicleFilters):DemoVehicle[] {
  const search=normalize(filters.search);
  const tie=(a:DemoVehicle,b:DemoVehicle)=>compare(a.marca,b.marca) || compare(a.modelo,b.modelo) || a.id-b.id;
  return vehicles.filter(v=>
    (!search || normalize(v.marca+' '+v.modelo).includes(search)) &&
    (!filters.brand || v.marca===filters.brand) &&
    (!filters.category || v.categoria===filters.category)
  ).sort((a,b)=>{
    switch(filters.sort) {
      case 'precio-asc':return a.precio-b.precio || tie(a,b);
      case 'precio-desc':return b.precio-a.precio || tie(a,b);
      case 'modelo':return compare(a.modelo,b.modelo) || tie(a,b);
      case 'categoria':return compare(a.categoria,b.categoria) || tie(a,b);
      default:return tie(a,b);
    }
  });
}

export function formatVehiclePrice(price:number):string {
  return new Intl.NumberFormat('es-ES',{maximumFractionDigits:0}).format(price)+' $';
}

/** Original catalog API data is not part of the frontend archive.
 * These names and prices are invented solely for the public demo.
 */
export function createVehicleExamples():VehicleStore {
  const rows:readonly [string,string,string,number,boolean?][]=[
    ['Meridian','Apex GT','Deportivos',125000],
    ['Meridian','Apex RS','Superdeportivos',285000],
    ['Meridian','Atlas','SUV',68000],
    ['Northline','Summit X','Todoterrenos',85000],
    ['Northline','Boreal','SUV',56000],
    ['Northline','Ridge','Todoterrenos',72500,false],
    ['Aureon','Vantage S','Superdeportivos',320000],
    ['Aureon','Vela','Deportivos',145000],
    ['Aureon','Élite V8','Deportivos',172000],
    ['Vesper','Rally R','Compactos',48000],
    ['Vesper','Nova','Compactos',27000],
    ['Vesper','Prisma','Sedanes',39500],
    ['Orion','Comet 4','Sedanes',52000],
    ['Orion','Terranova','SUV',61500],
    ['Kestrel','Sprint 900','Motocicletas',24000],
    ['Kestrel','Touring 1200','Motocicletas',32500,false],
    ['Summit','Cargo XL','Comerciales',42000],
    ['Summit','Transit Pro','Comerciales',38000],
  ];
  return {version:1,nextId:rows.length+1,vehicles:rows.map(([marca,modelo,categoria,precio,activo],i)=>({
    id:i+1,marca,modelo,categoria,precio,imagenUrl:null,activo:activo??true
  }))};
}
