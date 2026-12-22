import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import {
  VehicleDraft, VehicleResult, VehicleStore, DemoVehicle, VEHICLE_STORE_LIMIT,
  canManageVehicles, createVehicleExamples, normalizeVehicle, parseVehicleStore,
} from '../models/demo-vehicle';
import { DemoAuthService } from './demo-auth.service';

export const DEMO_VEHICLES_KEY='portfolio.demo.gestion-taller.vehicles.v1';

@Injectable({providedIn:'root'})
export class DemoVehicleService {
  private readonly document=inject(DOCUMENT);
  private readonly auth=inject(DemoAuthService);
  private readonly store=signal<VehicleStore>({version:1,nextId:1,vehicles:[]});
  private readonly persistedState=signal(true);
  private storage:Storage|null=null;
  readonly persisted=this.persistedState.asReadonly();
  readonly vehicles=()=>this.store().vehicles;

  constructor(){this.restore();}

  private restore():void {
    try {
      const storage=this.document.defaultView?.localStorage;
      if(!storage)throw new Error('Storage unavailable');
      const saved=storage.getItem(DEMO_VEHICLES_KEY);
      const state=saved===null ? createVehicleExamples() : parseVehicleStore(JSON.parse(saved));
      if(!state)throw new Error('Invalid vehicle store');
      if(saved===null)storage.setItem(DEMO_VEHICLES_KEY,JSON.stringify(state));
      this.storage=storage;
      this.store.set(state);
      this.persistedState.set(true);
    } catch {
      // Do not overwrite malformed or inaccessible data.
      this.storage=null;
      this.store.set(createVehicleExamples());
      this.persistedState.set(false);
    }
  }

  save(draft:VehicleDraft,id:number|null=null):VehicleResult {
    if(!canManageVehicles(this.auth.profile()?.id))return {ok:false,error:'No tienes permisos para gestionar vehículos.'};
    const normalized=normalizeVehicle(draft);
    if(!normalized)return {ok:false,error:'Completa marca, modelo, categoría, un precio entero válido y, si procede, una URL HTTPS válida.'};
    const state=this.store();
    if(id!==null && !state.vehicles.some(v=>v.id===id))return {ok:false,error:'El vehículo ya no está disponible.'};
    if(id===null && state.nextId>=Number.MAX_SAFE_INTEGER-1)return {ok:false,error:'No se pueden generar más identificadores.'};
    const vehicle:DemoVehicle={id:id??state.nextId,...normalized};
    const result=this.commit({
      version:1,nextId:id===null?state.nextId+1:state.nextId,
      vehicles:id===null?[...state.vehicles,vehicle]:state.vehicles.map(v=>v.id===id?vehicle:v),
    });
    return result.ok?{ok:true,vehicle}:result;
  }

  delete(id:number):VehicleResult {
    if(!canManageVehicles(this.auth.profile()?.id))return {ok:false,error:'No tienes permisos para eliminar vehículos.'};
    const state=this.store();
    if(!state.vehicles.some(v=>v.id===id))return {ok:false,error:'El vehículo ya no está disponible.'};
    return this.commit({...state,vehicles:state.vehicles.filter(v=>v.id!==id)});
  }

  private commit(state:VehicleStore):VehicleResult {
    const serialized=JSON.stringify(state);
    if(serialized.length>VEHICLE_STORE_LIMIT)return {ok:false,error:'Se ha alcanzado el límite de almacenamiento del catálogo.'};
    if(this.storage){
      try {this.storage.setItem(DEMO_VEHICLES_KEY,serialized);}
      catch {return {ok:false,error:'No se pudo guardar en el navegador. No se han aplicado los cambios.'};}
    }
    this.store.set(state);
    return {ok:true};
  }
}
