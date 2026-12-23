import { Injectable, inject } from '@angular/core';
import { Observable, defer, of, throwError } from 'rxjs';
import { DemoAdminState, AdminResult } from './demo-admin-state.service';
import { DemoInvoiceService } from './demo-invoice.service';
import { DemoVehicleService } from './demo-vehicle.service';
import { DemoWorkshopService } from './demo-workshop.service';
import { AdminItem, EmployeeRecord, EmployeeView, dayKey } from '../models/demo-admin';
import { bonusWeek, maxBonusWeekOffset, summarizeBonusWeek } from '../models/demo-bonus';
import { DEMO_PROFILES } from '../models/demo-profile';
import { DemoVehicle, VehicleDraft } from '../models/demo-vehicle';

export type EmpleadoAdmin=EmployeeView;
export type RangoAdmin={id:number;nombre:string;nivel:number};
export type VehiculoAdmin=DemoVehicle;
export type VehiculoAdminRequest=VehicleDraft;
export interface AdminPrima {
  id:string; empleadoId:number; nombreEmpleado:string; rango:string; semana:string; fechaInicio:string; fechaFin:string;
  facturado:number; horas:number; servicios:number; primaBase:number; extraHoras:number; total:number; pagada:boolean; fechaPago:string|null;
}
export type ItemAdmin=AdminItem;
export type ItemAdminRequest=Omit<AdminItem,'id'>;
const error=(message:string)=>({error:{message}});
const result=<T>(r:AdminResult<T>):Observable<T>=>r.ok?of(r.value):throwError(()=>error(r.error));

/** Synchronous local operations exposed as observables to preserve the original component structure.
 * No HTTP requests, OAuth tokens, external APIs, or production records are used. */
@Injectable({providedIn:'root'})
export class DemoAdminApi {
  readonly state=inject(DemoAdminState);
  private readonly invoices=inject(DemoInvoiceService);
  private readonly workshop=inject(DemoWorkshopService);
  private readonly vehicles=inject(DemoVehicleService);
  private allowed<T>(fn:()=>Observable<T>):Observable<T>{
    return defer(()=>this.state.canManage()?fn():throwError(()=>error('No tienes permisos de administración.')));
  }
  private employeeView(e:EmployeeRecord):EmployeeView {
    const s=this.state.data(),r=s.rangos.find(r=>r.id===e.rangoId)!;
    const rule=s.reglas.find(x=>x.origenId===e.rangoId);
    const dest=s.rangos.find(x=>x.id===rule?.destinoId);
    const since=e.fechaUltimoAscenso??e.fechaContratacion;
    const now=Date.now();
    const begin=since?new Date(since+'T00:00:00').getTime():now;
    const shifts=this.workshop.shifts().filter(x=>x.profileId===e.profileId&&x.type===r.datos.departamento);
    const minutes=(a:number,b:number)=>Math.floor(shifts.reduce((sum,h)=>sum+Math.max(0,Math.min(h.endedAt??now,b,now)-Math.max(h.startedAt,a,begin)),0)/60000);
    let qualified=false;
    if(e.activo&&rule?.automatico&&dest?.datos.activo&&since){
      const threshold=new Date(begin);threshold.setDate(threshold.getDate()+rule.diasMinimos);
      const hoursOk=rule.modoHoras==='ACUMULADAS'?minutes(begin,now)>=rule.minutosMinimos:
        Array.from({length:rule.semanasConsecutivas},(_,i)=>bonusWeek(now,i+1)).every(w=>minutes(w.start,w.end)>=rule.minutosMinimos);
      qualified=threshold.getTime()<=now&&hoursOk;
    }
    return {...e,rangoNombre:r.datos.nombre,rangoNivel:r.datos.nivel,estadoAscenso:qualified?'REQUISITOS_CUMPLIDOS':'NINGUNO',
      siguienteRango:dest?.datos.nombre??null,fechaAscenso:null,detalleAscenso:qualified?'Cumple los requisitos de ejemplo. El ascenso debe confirmarse manualmente.':null};
  }
  listarRangos(){return this.allowed(()=>of(this.state.data().rangos.filter(r=>r.datos.activo).map(r=>({id:r.id,nombre:r.datos.nombre,nivel:r.datos.nivel}))));}
  listarEmpleados(){return this.allowed(()=>of(this.state.data().empleados.map(e=>this.employeeView(e))));}
  actualizarEmpleado(id:number,patch:{rangoId:number|null;activo:boolean|null;puedeTasar?:boolean;puedeTrabajarComoSeguridad?:boolean}){
    return this.allowed(()=>{
      const r=this.state.saveEmployee(id,{...(patch.rangoId!==null?{rangoId:patch.rangoId}:{}),...(patch.activo!==null?{activo:patch.activo}:{}),
        ...(patch.puedeTasar!==undefined?{puedeTasar:patch.puedeTasar}:{}),...(patch.puedeTrabajarComoSeguridad!==undefined?{puedeTrabajarComoSeguridad:patch.puedeTrabajarComoSeguridad}:{})});
      return r.ok?of(this.employeeView(r.value)):result(r) as Observable<EmployeeView>;
    });
  }
  actualizarFechasEmpleado(id:number,fechaContratacion:string|null,fechaUltimoAscenso:string|null){
    return this.allowed(()=>{const r=this.state.saveEmployee(id,{fechaContratacion,fechaUltimoAscenso});return r.ok?of(this.employeeView(r.value)):throwError(()=>error(r.error));});
  }
  actividadSemanal(e:EmployeeRecord){
    const w=bonusWeek(Date.now()),invoices=this.invoices.invoices().filter(i=>i.profileId===e.profileId&&i.createdAt>=w.start&&i.createdAt<w.end);
    return {facturas:invoices.length,importe:invoices.reduce((sum,i)=>sum+i.total,0),periodo:w.rangoFechas,detalle:[...invoices].sort((a,b)=>b.createdAt-a.createdAt)};
  }
  listarVehiculos(){return this.allowed(()=>of(this.vehicles.vehicles().map(v=>({...v}))));}
  private saveVehicle(payload:VehicleDraft,id:number|null){
    const r=this.vehicles.save(payload,id);
    return r.ok&&r.vehicle?of({...r.vehicle}):throwError(()=>error(r.ok?'No se pudo guardar el vehículo.':r.error));
  }
  crearVehiculo(payload:VehicleDraft){return this.allowed(()=>this.saveVehicle(payload,null));}
  actualizarVehiculo(id:number,payload:VehicleDraft){return this.allowed(()=>this.saveVehicle(payload,id));}
  cambiarEstadoVehiculo(id:number,activo:boolean){return this.allowed(()=>{
    const v=this.vehicles.vehicles().find(x=>x.id===id);
    return v?this.saveVehicle({...v,activo},id):throwError(()=>error('Vehículo no disponible.'));
  });}
  readonly maxOffset=()=>maxBonusWeekOffset(this.workshop.shifts(),this.invoices.invoices(),Date.now());
  private primas(offset:number):AdminPrima[]{
    const now=Date.now(),w=bonusWeek(now,offset),start=dayKey(w.start);
    return this.state.data().empleados.filter(e=>e.activo&&e.profileId!==null).flatMap(e=>{
      const profile=DEMO_PROFILES.find(p=>p.id===e.profileId)!;
      const b=summarizeBonusWeek(this.workshop.shifts(),this.invoices.invoices(),profile.id,now,offset,this.state.economy);
      if(!b.hasActivity)return [];
      const date=this.state.paidAt(e.id,start);
      return [{id:e.id+'|'+start,empleadoId:e.id,nombreEmpleado:e.nombre,rango:this.employeeView(e).rangoNombre,semana:w.semana,
        fechaInicio:start+'T12:00:00',fechaFin:dayKey(w.end-1)+'T12:00:00',
        facturado:b.facturacion,horas:b.minutes/60,servicios:b.servicios,primaBase:b.primaBase,extraHoras:b.extraHoras,total:b.prima,pagada:!!date,fechaPago:date}];
    });
  }
  listarPrimas(offset:number){return this.allowed(()=>of(this.primas(Math.min(this.maxOffset(),Math.max(0,Math.floor(offset))))));}
  actualizarPagada(id:string,pagada:boolean,offset:number){return this.allowed(()=>{
    const p=this.primas(offset).find(p=>p.id===id);
    if(!p)return throwError(()=>error('Prima no disponible.'));
    const r=this.state.setPaid(p.empleadoId,p.fechaInicio.slice(0,10),pagada);
    return r.ok?of(this.primas(offset).find(x=>x.id===id)!):throwError(()=>error(r.error));
  });}
  listar(){return this.allowed(()=>of(this.state.items().map(i=>({...i}))));}
  crear(item:ItemAdminRequest){return this.allowed(()=>result(this.state.saveItem(null,item)));}
  actualizar(id:number,item:ItemAdminRequest){return this.allowed(()=>result(this.state.saveItem(id,item)));}
}
