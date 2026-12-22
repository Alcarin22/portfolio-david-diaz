import { DOCUMENT } from '@angular/common';
import { Component, Injector, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  DemoVehicle, VehicleDraft, VehicleFilters, VehicleSort, VEHICLE_PRICE_LIMIT, VEHICLE_TEXT_LIMIT, VEHICLE_URL_LIMIT,
  canManageVehicles, emptyVehicleDraft, emptyVehicleFilters, filterVehicles, formatVehiclePrice, vehicleOptions,
  validVehicleImage,
} from '../../models/demo-vehicle';
import { DemoProfile } from '../../models/demo-profile';
import { DemoVehicleService } from '../../services/demo-vehicle.service';

type Modal='detail'|'editor'|'delete';

@Component({
  selector:'app-workshop-vehicles',
  imports:[FormsModule],
  templateUrl:'./workshop-vehicles.html',
  styleUrls:['./workshop-vehicles.css','./workshop-vehicles-modal.css'],
})
export class WorkshopVehicles {
  readonly profile=input.required<DemoProfile>();
  readonly service=inject(DemoVehicleService);
  private readonly document=inject(DOCUMENT);
  private readonly injector=inject(Injector);
  readonly canManage=computed(()=>canManageVehicles(this.profile().id));
  readonly filters=signal<VehicleFilters>(emptyVehicleFilters());
  readonly brands=computed(()=>vehicleOptions(this.service.vehicles(),'marca'));
  readonly categories=computed(()=>vehicleOptions(this.service.vehicles(),'categoria'));
  readonly visible=computed(()=>filterVehicles(this.service.vehicles(),this.filters()));
  readonly modal=signal<Modal|null>(null);
  readonly selectedId=signal<number|null>(null);
  readonly selected=computed(()=>this.service.vehicles().find(v=>v.id===this.selectedId())??null);
  readonly feedback=signal('');
  readonly error=signal('');
  readonly brokenImages=signal<ReadonlyMap<number,string>>(new Map());
  readonly maxText=VEHICLE_TEXT_LIMIT;
  readonly maxUrl=VEHICLE_URL_LIMIT;
  readonly maxPrice=VEHICLE_PRICE_LIMIT;
  readonly price=formatVehiclePrice;
  draft:VehicleDraft=emptyVehicleDraft();
  private previousFocus:HTMLElement|null=null;

  search(value:string):void {this.filters.update(f=>({...f,search:value}));}
  brand(value:string):void {this.filters.update(f=>({...f,brand:value}));}
  category(value:string):void {this.filters.update(f=>({...f,category:value}));}
  sort(value:VehicleSort):void {this.filters.update(f=>({...f,sort:value}));}
  reset():void {this.filters.set(emptyVehicleFilters());}

  image(v:DemoVehicle):string|null {
    return v.imagenUrl && this.brokenImages().get(v.id)!==v.imagenUrl ? v.imagenUrl : null;
  }
  imageError(v:DemoVehicle):void {
    if(v.imagenUrl) this.brokenImages.update(m=>new Map(m).set(v.id,v.imagenUrl!));
  }

  private open(mode:Modal):void {
    if(!this.modal()) this.previousFocus=this.document.activeElement as HTMLElement|null;
    this.feedback.set('');this.error.set('');this.modal.set(mode);
    this.focus(mode==='editor'?'#editar-marca':mode==='delete'?'#vehicle-cancel-delete':'#vehicle-modal-close');
  }
  private focus(selector:string):void {
    afterNextRender(()=>this.document.querySelector<HTMLElement>(selector)?.focus(),{injector:this.injector});
  }
  detail(v:DemoVehicle):void {this.selectedId.set(v.id);this.open('detail');}
  add():void {
    if(!this.canManage())return;
    this.selectedId.set(null);this.draft=emptyVehicleDraft();this.open('editor');
  }
  edit():void {
    const v=this.selected();
    if(!this.canManage() || !v)return;
    const {id,...draft}=v;this.draft={...draft};this.open('editor');
  }
  save():void {
    if(!this.canManage()||this.modal()!=='editor')return;
    if(!this.draft.marca.trim()||!this.draft.modelo.trim()||!this.draft.categoria.trim()){
      this.error.set('Completa la marca, el modelo y la categoría.');return;
    }
    if(!Number.isSafeInteger(this.draft.precio)||this.draft.precio<0||this.draft.precio>VEHICLE_PRICE_LIMIT){
      this.error.set('Introduce un precio entero entre 0 y 1.000.000.000 $.');return;
    }
    if(this.draft.imagenUrl?.trim()&&!validVehicleImage(this.draft.imagenUrl.trim())){
      this.error.set('La imagen debe ser una URL HTTPS válida o quedar vacía.');return;
    }
    const editing=this.selectedId();
    const result=this.service.save(this.draft,editing);
    if(!result.ok){this.error.set(result.error);return;}
    const v=result.vehicle!;
    this.brokenImages.update(m=>{const next=new Map(m);next.delete(v.id);return next;});
    this.reconcileFilters();
    // If the new or updated record would be hidden, clear only the filters that exclude it.
    if(!this.visible().some(i=>i.id===v.id))this.filters.update(f=>({...f,search:'',brand:'',category:''}));
    this.close();this.feedback.set(v.marca+' '+v.modelo+(editing===null?' añadido':' actualizado')+' correctamente.');
  }
  requestDelete():void {
    if(!this.canManage()||!this.selected())return;
    this.open('delete');
  }
  confirmDelete():void {
    const v=this.selected();
    if(!this.canManage()||this.modal()!=='delete'||!v)return;
    const result=this.service.delete(v.id);
    if(!result.ok){this.error.set(result.error);return;}
    this.brokenImages.update(m=>{const next=new Map(m);next.delete(v.id);return next;});
    this.reconcileFilters();this.close();
    this.feedback.set(v.marca+' '+v.modelo+' eliminado correctamente.');
  }
  private reconcileFilters():void {
    this.filters.update(f=>({...f,brand:this.brands().includes(f.brand)?f.brand:'',category:this.categories().includes(f.category)?f.category:''}));
  }
  cancel():void {
    if(this.modal()==='editor' || this.modal()==='delete'){
      if(this.selected()){this.open('detail');return;}
    }
    this.close();
  }
  close():void {
    this.modal.set(null);this.selectedId.set(null);this.draft=emptyVehicleDraft();this.error.set('');
    const previous=this.previousFocus;this.previousFocus=null;
    afterNextRender(()=>{
      if(previous?.isConnected)previous.focus();
      else this.document.querySelector<HTMLElement>('#vehicle-search')?.focus();
    },{injector:this.injector});
  }
  backdrop(event:MouseEvent):void {if(event.target===event.currentTarget)this.cancel();}
  handleKeys(event:KeyboardEvent):void {
    if(event.key==='Escape'){event.preventDefault();this.cancel();return;}
    if(event.key!=='Tab')return;
    const dialog=event.currentTarget as HTMLElement;
    const elements=Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href]')).filter(e=>e.tabIndex>=0&&!e.hidden);
    if(!elements.length)return;
    const first=elements[0],last=elements[elements.length-1],active=this.document.activeElement;
    if(event.shiftKey&&(active===first||!dialog.contains(active))){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&(active===last||!dialog.contains(active))){event.preventDefault();first.focus();}
  }
}
