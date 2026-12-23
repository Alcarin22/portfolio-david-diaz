import { DemoProfileId, DEMO_PROFILES } from './demo-profile';
import { ITEM_PRICES } from './demo-invoice';
import { bonusWeek, DEMO_BASE_WEEK_MINUTES, DEMO_BONUS_PERCENT, DEMO_OVERTIME_PER_HOUR } from './demo-bonus';

export const PERMISSIONS = [
  {k:'EMPLEADOS',n:'Gestionar empleados'}, {k:'PRIMAS_ADMIN',n:'Gestionar primas'},
  {k:'VEHICULOS_ADMIN',n:'Gestionar vehículos'}, {k:'ELIMINAR_FACTURAS',n:'Eliminar facturas'},
  {k:'CONVENIOS_ADMIN',n:'Gestionar convenios'},
] as const;
export type PermissionKey = typeof PERMISSIONS[number]['k'];
export interface RankData {
  nombre:string; nivel:number; departamento:'MECANICA'|'SEGURIDAD'; discordRoleId:string;
  activo:boolean; accesoAdministracion:boolean; permisos:Record<PermissionKey,boolean>;
}
export interface RankRecord { id:number; protegido:boolean; datos:RankData }
export interface EmployeeRecord {
  id:number; profileId:DemoProfileId|null; discordId:string; nombre:string; activo:boolean; rangoId:number;
  puedeTrabajarComoSeguridad:boolean; puedeTasar:boolean; fechaContratacion:string|null; fechaUltimoAscenso:string|null;
}
export interface EmployeeView extends EmployeeRecord {
  rangoNombre:string; rangoNivel:number; estadoAscenso:'NINGUNO'|'REQUISITOS_CUMPLIDOS'|'ASCENSO_PENDIENTE';
  siguienteRango:string|null; fechaAscenso:string|null; detalleAscenso:string|null;
}
export interface RankTariff { rangoId:number; vigenteDesde:string; porcentajePrima:number|null; importeHora:number|null }
export interface GlobalTariff { vigenteDesde:string; minutosBase:number; importeHoraExtra:number }
export interface PromotionRule {
  origenId:number; destinoId:number; automatico:boolean; modoHoras:'ACUMULADAS'|'SEMANAS';
  diasMinimos:number; semanasConsecutivas:number; minutosMinimos:number;
}
export interface PerformanceConfig {
  serviciosHora:number; facturacionHora:number; horasSemana:number; minimoHoras:number;
  pesoProductividad:number; pesoFacturacion:number; pesoConstancia:number;
  umbralMedio:number; umbralBueno:number; umbralExcelente:number;
}
export const DEFAULT_PERFORMANCE:PerformanceConfig = {
  serviciosHora:2.5,facturacionHora:6000,horasSemana:20,minimoHoras:5,
  pesoProductividad:40,pesoFacturacion:35,pesoConstancia:25,umbralMedio:50,umbralBueno:70,umbralExcelente:90,
};
export interface AdminItem { id:number; nombre:string; precio:number }
export interface Payment { key:string; paidAt:string }
export interface AdminStore {
  version:1; empleados:EmployeeRecord[]; rangos:RankRecord[]; tarifas:RankTariff[];
  globales:GlobalTariff[]; reglas:PromotionRule[]; items:AdminItem[];
  rendimiento:PerformanceConfig; pagos:Payment[];
}
export const normalizeName=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
export const dayKey=(d:number|Date)=>{ const x=new Date(d);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-'); };
export const nextWeekKey=(now=Date.now())=>{const d=new Date(bonusWeek(now).start);d.setDate(d.getDate()+7);return dayKey(d);};
export const latestAt=<T extends {vigenteDesde:string}>(values:readonly T[],date:string):T|undefined=>values.filter(x=>x.vigenteDesde<=date).sort((a,b)=>b.vigenteDesde.localeCompare(a.vigenteDesde))[0];
export const validDay=(v:unknown):v is string=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;
export const intRange=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=min&&v<=max;
export const positive=(v:unknown,max:number):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>0&&v<=max;
export function validPerformance(d:PerformanceConfig):boolean {
  return !!d&&positive(d.serviciosHora,1e6)&&positive(d.facturacionHora,1e9)&&positive(d.horasSemana,168)&&positive(d.minimoHoras,744)&&
    [d.pesoProductividad,d.pesoFacturacion,d.pesoConstancia,d.umbralMedio,d.umbralBueno,d.umbralExcelente].every(x=>intRange(x,0,100))&&
    d.pesoProductividad+d.pesoFacturacion+d.pesoConstancia===100&&d.umbralMedio>=1&&d.umbralMedio<d.umbralBueno&&d.umbralBueno<d.umbralExcelente;
}
export function performanceScore(d:PerformanceConfig,hours:number,services:number,revenue:number,consistency:number):number|null {
  return validPerformance(d)&&Number.isFinite(hours)&&hours>=d.minimoHoras&&Number.isFinite(services)&&services>=0&&Number.isFinite(revenue)&&revenue>=0&&Number.isFinite(consistency)&&consistency>=0&&consistency<=100?
    Math.round(d.pesoProductividad*Math.min(1,services/hours/d.serviciosHora)+d.pesoFacturacion*Math.min(1,revenue/hours/d.facturacionHora)+d.pesoConstancia*consistency/100):null;
}
/** Monthly constancy: each elapsed week has a prorated target; surplus cannot offset another week. */
export function performanceConsistency(shifts:readonly {startedAt:number;endedAt:number|null}[],start:number,end:number,weeklyHours:number):number {
  if(end<=start||!positive(weeklyHours,168))return 0;
  let objective=0,achieved=0;
  const first=new Date(start);first.setHours(0,0,0,0);first.setDate(first.getDate()-((first.getDay()+6)%7));
  for(let week=first.getTime();week<end;){
    const next=new Date(week);next.setDate(next.getDate()+7);
    const a=Math.max(week,start),b=Math.min(next.getTime(),end);
    const target=weeklyHours*3600000*(b-a)/(next.getTime()-week);
    const duration=shifts.reduce((sum,h)=>sum+Math.max(0,Math.min(h.endedAt??end,b)-Math.max(h.startedAt,a)),0);
    objective+=target;achieved+=Math.min(target,duration);week=next.getTime();
  }
  return objective>0?Math.min(100,100*achieved/objective):0;
}
export function performanceLevel(d:PerformanceConfig,p:number|null):string {
  return p===null?'Sin datos suficientes':p>=d.umbralExcelente?'Excelente':p>=d.umbralBueno?'Bueno':p>=d.umbralMedio?'Medio':'Bajo';
}
export function permissions(value=false):Record<PermissionKey,boolean> {return Object.fromEntries(PERMISSIONS.map(c=>[c.k,value])) as Record<PermissionKey,boolean>;}
export function emptyRank():RankData {return {nombre:'',nivel:1,departamento:'MECANICA',discordRoleId:'',activo:false,accesoAdministracion:false,permisos:permissions()};}
export function seedAdmin(now=Date.now()):AdminStore {
  const ranks:RankRecord[]=[
    {id:1,protegido:false,datos:{...emptyRank(),nombre:'Aprendiz',nivel:1,discordRoleId:'rol-demo-1',activo:true}},
    {id:2,protegido:false,datos:{...emptyRank(),nombre:'Empleado',nivel:2,discordRoleId:'rol-demo-2',activo:true}},
    {id:3,protegido:false,datos:{...emptyRank(),nombre:'Encargado',nivel:3,discordRoleId:'rol-demo-3',activo:true}},
    {id:4,protegido:true,datos:{...emptyRank(),nombre:'Administrador',nivel:5,discordRoleId:'rol-demo-4',activo:true,accesoAdministracion:true,permisos:permissions(true)}},
    {id:5,protegido:false,datos:{...emptyRank(),nombre:'Seguridad',nivel:2,departamento:'SEGURIDAD',discordRoleId:'rol-demo-5',activo:true}},
    {id:6,protegido:false,datos:{...emptyRank(),nombre:'Jefe de seguridad',nivel:3,departamento:'SEGURIDAD',discordRoleId:'rol-demo-6',activo:true}},
  ];
  const dateAgo=(days:number)=>dayKey(now-days*86400000);
  const employees:EmployeeRecord[]=DEMO_PROFILES.map((p,i)=>({
    id:i+1,profileId:p.id,discordId:'usuario-demo-'+(i+1),nombre:p.username,activo:true,rangoId:4-i,
    puedeTrabajarComoSeguridad:p.id!=='employee',puedeTasar:true,fechaContratacion:dateAgo(90-i*15),fechaUltimoAscenso:dateAgo(35-i*10),
  }));
  employees.push({id:4,profileId:null,discordId:'usuario-demo-4',nombre:'demo.aprendiz',activo:true,rangoId:1,puedeTrabajarComoSeguridad:false,puedeTasar:false,fechaContratacion:dateAgo(5),fechaUltimoAscenso:null},
    {id:5,profileId:null,discordId:'usuario-demo-5',nombre:'demo.exempleado',activo:false,rangoId:2,puedeTrabajarComoSeguridad:false,puedeTasar:false,fechaContratacion:dateAgo(80),fechaUltimoAscenso:null});
  return {version:1,empleados:employees,rangos:ranks,items:ITEM_PRICES.map(i=>({...i})),rendimiento:{...DEFAULT_PERFORMANCE},
    tarifas:ranks.map(r=>({rangoId:r.id,vigenteDesde:'2000-01-03',porcentajePrima:r.datos.departamento==='MECANICA'?DEMO_BONUS_PERCENT:null,importeHora:r.datos.departamento==='SEGURIDAD'?1200:null})),
    globales:[{vigenteDesde:'2000-01-03',minutosBase:DEMO_BASE_WEEK_MINUTES,importeHoraExtra:DEMO_OVERTIME_PER_HOUR}],
    reglas:[{origenId:1,destinoId:2,automatico:true,modoHoras:'ACUMULADAS',diasMinimos:7,semanasConsecutivas:2,minutosMinimos:420},
      {origenId:2,destinoId:3,automatico:true,modoHoras:'SEMANAS',diasMinimos:21,semanasConsecutivas:2,minutosMinimos:420}],pagos:[]};
}
