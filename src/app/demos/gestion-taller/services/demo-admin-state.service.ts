import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import { DemoAuthService } from './demo-auth.service';
import { AdminItem, AdminStore, EmployeeRecord, GlobalTariff, RankData, RankRecord, RankTariff, PromotionRule, PerformanceConfig, PERMISSIONS, dayKey, intRange, latestAt, nextWeekKey, normalizeName, seedAdmin, validDay, validPerformance } from '../models/demo-admin';
import { BonusEconomyResolver, DEMO_BASE_WEEK_MINUTES, DEMO_OVERTIME_PER_HOUR, DEMO_BONUS_PERCENT } from '../models/demo-bonus';
import { DemoProfileId } from '../models/demo-profile';

export const DEMO_ADMIN_KEY='portfolio.demo.gestion-taller.admin.v1';
export type AdminResult<T>={ok:true;value:T}|{ok:false;error:string};
const fail=(error:string):AdminResult<never>=>({ok:false,error});
const safeText=(v:unknown,max:number):v is string=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=max&&!/[\x00-\x1f\x7f-\x9f]/.test(v);
const validId=(v:unknown)=>intRange(v,1,1e9);
const bool=(v:unknown)=>typeof v==='boolean';
const validItem=(i:AdminItem)=>!!i&&validId(i.id)&&safeText(i.nombre,150)&&intRange(i.precio,0,2147483647);
const validRank=(d:RankData)=>!!d&&safeText(d.nombre,80)&&intRange(d.nivel,1,100)&&['MECANICA','SEGURIDAD'].includes(d.departamento)&&safeText(d.discordRoleId,80)&&bool(d.activo)&&bool(d.accesoAdministracion)&&!!d.permisos&&PERMISSIONS.every(p=>bool(d.permisos[p.k]));
const validGlobal=(g:GlobalTariff)=>!!g&&validDay(g.vigenteDesde)&&intRange(g.minutosBase,0,10080)&&intRange(g.importeHoraExtra,0,2147483647);
const validTariff=(t:RankTariff)=>!!t&&validId(t.rangoId)&&validDay(t.vigenteDesde)&&((intRange(t.porcentajePrima,0,100)&&t.importeHora===null)||(t.porcentajePrima===null&&intRange(t.importeHora,0,2147483647)));
const validRule=(r:PromotionRule)=>!!r&&validId(r.origenId)&&validId(r.destinoId)&&r.origenId!==r.destinoId&&bool(r.automatico)&&['ACUMULADAS','SEMANAS'].includes(r.modoHoras)&&intRange(r.diasMinimos,0,3650)&&intRange(r.semanasConsecutivas,1,52)&&intRange(r.minutosMinimos,0,525600);
const unique=<T>(a:readonly T[],key:(value:T)=>unknown)=>new Set(a.map(key)).size===a.length;
const validEmployee=(e:EmployeeRecord)=>!!e&&validId(e.id)&&[null,'admin','manager','employee'].includes(e.profileId)&&safeText(e.nombre,80)&&safeText(e.discordId,80)&&bool(e.activo)&&validId(e.rangoId)&&bool(e.puedeTasar)&&bool(e.puedeTrabajarComoSeguridad)&&[e.fechaContratacion,e.fechaUltimoAscenso].every(v=>v===null||validDay(v));
function parse(raw:unknown):AdminStore|null {
  try {
    const s=raw as AdminStore;
    if(!s||s.version!==1||!Array.isArray(s.empleados)||!Array.isArray(s.rangos)||!Array.isArray(s.items)||!Array.isArray(s.tarifas)||!Array.isArray(s.globales)||!Array.isArray(s.reglas)||!Array.isArray(s.pagos))return null;
    if(!s.rangos.length||!s.globales.length||!s.rangos.every(r=>!!r&&validId(r.id)&&bool(r.protegido)&&validRank(r.datos))||!unique(s.rangos,r=>r.id)||!unique(s.rangos,r=>normalizeName(r.datos.nombre)))return null;
    const rank=(id:number)=>s.rangos.find(r=>r.id===id);
    if(!s.empleados.every(e=>validEmployee(e)&&rank(e.rangoId))||!unique(s.empleados,e=>e.id)||!['admin','manager','employee'].every(p=>s.empleados.filter(e=>e.profileId===p).length===1))return null;
    if(!s.items.every(validItem)||!unique(s.items,i=>i.id)||!unique(s.items,i=>normalizeName(i.nombre)))return null;
    if(!s.tarifas.every(t=>validTariff(t)&&rank(t.rangoId))||!unique(s.tarifas,t=>t.rangoId+'|'+t.vigenteDesde)||!s.globales.every(validGlobal)||!unique(s.globales,g=>g.vigenteDesde))return null;
    if(!s.reglas.every(r=>validRule(r)&&rank(r.origenId)&&rank(r.destinoId)&&rank(r.origenId)!.datos.nivel<rank(r.destinoId)!.datos.nivel&&rank(r.origenId)!.datos.departamento===rank(r.destinoId)!.datos.departamento)||!unique(s.reglas,r=>r.origenId))return null;
    if(!validPerformance(s.rendimiento)||!s.pagos.every(p=>!!p&&typeof p.key==='string'&&/^\d+\|\d{4}-\d{2}-\d{2}$/.test(p.key)&&typeof p.paidAt==='string'&&Number.isFinite(Date.parse(p.paidAt)))||!unique(s.pagos,p=>p.key))return null;
    return s;
  }catch{return null;}
}

@Injectable({providedIn:'root'})
export class DemoAdminState {
  private readonly dom=inject(DOCUMENT);
  private readonly auth=inject(DemoAuthService);
  private readonly state=signal<AdminStore>(seedAdmin());
  private readonly persistence=signal(true);
  private storage:Storage|null=null;
  readonly persisted=this.persistence.asReadonly();
  readonly data=this.state.asReadonly();
  readonly items=computed(()=>this.data().items);
  readonly performance=computed(()=>this.data().rendimiento);
  constructor(){
    try{
      const storage=this.dom.defaultView?.localStorage;
      if(!storage)throw new Error('Storage unavailable');
      const raw=storage.getItem(DEMO_ADMIN_KEY);
      const state=raw===null?seedAdmin():parse(JSON.parse(raw));
      if(!state)throw new Error('Invalid store');
      if(raw===null)storage.setItem(DEMO_ADMIN_KEY,JSON.stringify(state));
      this.storage=storage;this.state.set(state);
    }catch{this.storage=null;this.persistence.set(false);}
  }
  employee(profile:DemoProfileId){return this.data().empleados.find(e=>e.profileId===profile);}
  role(profile:DemoProfileId){const e=this.employee(profile);return this.data().rangos.find(r=>r.id===e?.rangoId)?.datos;}
  readonly economy:BonusEconomyResolver=(profile,start)=>{
    const date=dayKey(start),s=this.data(),e=this.employee(profile);
    const global=latestAt(s.globales,date);
    const tariff=latestAt(s.tarifas.filter(t=>t.rangoId===e?.rangoId),date);
    return {percent:tariff?.porcentajePrima??(tariff?.importeHora!=null?0:DEMO_BONUS_PERCENT),baseMinutes:global?.minutosBase??DEMO_BASE_WEEK_MINUTES,overtime:global?.importeHoraExtra??DEMO_OVERTIME_PER_HOUR,securityHourlyRate:tariff?.importeHora??null};
  };
  /** Authentication roles remain fixed for portfolio visitors; changes here concern fictitious workshop records. */
  canManage(){return this.auth.profile()?.id==='admin';}
  private commit<T>(state:AdminStore,value:T):AdminResult<T>{
    if(!this.canManage())return fail('No tienes permisos para administrar la demostración.');
    if(!parse(state))return fail('Los datos no son válidos o la configuración deja referencias incoherentes.');
    const serialized=JSON.stringify(state);
    if(serialized.length>1_000_000)return fail('Se ha alcanzado el límite de datos de ejemplo.');
    try{this.storage?.setItem(DEMO_ADMIN_KEY,serialized);}catch{return fail('No se pudieron guardar los cambios en el navegador.');}
    this.state.set(state);return {ok:true,value};
  }
  saveEmployee(id:number,patch:Partial<Pick<EmployeeRecord,'activo'|'rangoId'|'puedeTasar'|'puedeTrabajarComoSeguridad'|'fechaContratacion'|'fechaUltimoAscenso'>>):AdminResult<EmployeeRecord>{
    const s=this.data(),old=s.empleados.find(e=>e.id===id);
    if(!old)return fail('Empleado no disponible.');
    if(old.profileId==='admin'&&(patch.activo===false||(patch.rangoId!==undefined&&patch.rangoId!==old.rangoId)))return fail('El administrador de la demo está protegido.');
    const e={...old,...patch};
    const rank=s.rangos.find(r=>r.id===e.rangoId);
    if(!rank||(!rank.datos.activo&&e.activo)||(!old.activo&&patch.rangoId!==undefined&&patch.rangoId!==old.rangoId))return fail('Selecciona un rango activo para el empleado.');
    const today=dayKey(Date.now());
    if([e.fechaContratacion,e.fechaUltimoAscenso].some(d=>d!==null&&(!validDay(d)||d>today))||(e.fechaContratacion&&e.fechaUltimoAscenso&&e.fechaUltimoAscenso<e.fechaContratacion))return fail('Revisa las fechas: el ascenso no puede preceder a la contratación ni estar en el futuro.');
    if(patch.rangoId!==undefined&&patch.rangoId!==old.rangoId)e.fechaUltimoAscenso=today;
    return this.commit({...s,empleados:s.empleados.map(x=>x.id===id?e:x)},e);
  }
  saveRank(id:number|null,d:RankData):AdminResult<RankRecord>{
    const s=this.data(),existing=s.rangos.find(r=>r.id===id);
    if(id!==null&&!existing)return fail('Rango no disponible.');
    if(existing?.protegido)return fail('El rango de administrador está protegido.');
    if(!validRank(d))return fail('Completa el nombre, nivel y referencia Discord ficticia (por ejemplo, rol-demo-nuevo).');
    const data={...d,nombre:d.nombre.trim(),discordRoleId:d.discordRoleId.trim(),permisos:{...d.permisos}};
    if(s.rangos.some(r=>r.id!==id&&(normalizeName(r.datos.nombre)===normalizeName(data.nombre)||r.datos.discordRoleId===data.discordRoleId)))return fail('Ya existe un rango con ese nombre o referencia.');
    if(existing&&existing.datos.departamento!==data.departamento)return fail('No se puede cambiar el departamento de un rango existente.');
    if(!existing)data.activo=false;
    if(!data.activo&&s.empleados.some(e=>e.activo&&e.rangoId===id))return fail('Reasigna los empleados activos antes de desactivar el rango.');
    if(data.activo&&!latestAt(s.tarifas.filter(t=>t.rangoId===id),dayKey(Date.now())))return fail('El rango necesita una tarifa vigente antes de activarse.');
    const rank={id:id??Math.max(0,...s.rangos.map(r=>r.id))+1,protegido:false,datos:data};
    return this.commit({...s,rangos:existing?s.rangos.map(r=>r.id===id?rank:r):[...s.rangos,rank]},rank);
  }
  saveTariff(id:number,amount:number|null):AdminResult<RankTariff>{
    const s=this.data(),r=s.rangos.find(x=>x.id===id);
    if(!r)return fail('Rango no disponible.');
    const t:RankTariff={rangoId:id,vigenteDesde:nextWeekKey(),porcentajePrima:r.datos.departamento==='MECANICA'?amount:null,importeHora:r.datos.departamento==='SEGURIDAD'?amount:null};
    if(!validTariff(t))return fail('Introduce un porcentaje entero entre 0 y 100 o un importe por hora válido.');
    return this.commit({...s,tarifas:[...s.tarifas.filter(x=>x.rangoId!==id||x.vigenteDesde!==t.vigenteDesde),t]},t);
  }
  saveGlobal(hours:number,extra:number):AdminResult<GlobalTariff>{
    const s=this.data(),g={vigenteDesde:nextWeekKey(),minutosBase:Math.round(hours*60),importeHoraExtra:extra};
    if(typeof hours!=='number'||!Number.isFinite(hours)||hours<0||hours>168||!validGlobal(g))return fail('Introduce horas semanales entre 0 y 168 y un importe entero no negativo.');
    return this.commit({...s,globales:[...s.globales.filter(x=>x.vigenteDesde!==g.vigenteDesde),g]},g);
  }
  saveRule(rule:PromotionRule):AdminResult<PromotionRule>{
    const s=this.data(),a=s.rangos.find(r=>r.id===rule.origenId),b=s.rangos.find(r=>r.id===rule.destinoId);
    if(!validRule(rule)||!a||!b||a.datos.departamento!==b.datos.departamento||a.datos.nivel>=b.datos.nivel)return fail('El destino debe ser del mismo departamento y de nivel superior. Revisa los requisitos.');
    return this.commit({...s,reglas:[...s.reglas.filter(r=>r.origenId!==rule.origenId),{...rule}]},rule);
  }
  deleteRule(id:number):AdminResult<number>{
    const s=this.data();return this.commit({...s,reglas:s.reglas.filter(r=>r.origenId!==id)},id);
  }
  saveItem(id:number|null,request:Omit<AdminItem,'id'>):AdminResult<AdminItem>{
    const s=this.data(),item:AdminItem={id:id??Math.max(0,...s.items.map(i=>i.id))+1,nombre:request.nombre?.trim(),precio:request.precio};
    if(!validItem(item))return fail('Introduce un nombre y un precio entero válido.');
    if(id!==null&&!s.items.some(i=>i.id===id))return fail('El ítem ya no está disponible.');
    if(s.items.some(i=>i.id!==id&&normalizeName(i.nombre)===normalizeName(item.nombre)))return fail('Ya existe un ítem con ese nombre.');
    return this.commit({...s,items:id===null?[...s.items,item]:s.items.map(i=>i.id===id?item:i)},item);
  }
  savePerformance(config:PerformanceConfig):AdminResult<PerformanceConfig>{
    if(!validPerformance(config))return fail('Revisa los objetivos, pesos y umbrales.');
    return this.commit({...this.data(),rendimiento:{...config}},config);
  }
  paidAt(id:number,start:string){return this.data().pagos.find(p=>p.key===id+'|'+start)?.paidAt??null;}
  setPaid(id:number,start:string,paid:boolean):AdminResult<boolean>{
    const s=this.data(),key=id+'|'+start;
    if(!validDay(start)||!s.empleados.some(e=>e.id===id&&e.activo))return fail('Prima no disponible.');
    return this.commit({...s,pagos:[...s.pagos.filter(p=>p.key!==key),...(paid?[{key,paidAt:new Date().toISOString()}]:[])]},paid);
  }
}
