import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DemoAdminState, AdminResult } from '../../services/demo-admin-state.service';
import { PERMISSIONS, RankRecord, RankData, PromotionRule, RankTariff, GlobalTariff, emptyRank, nextWeekKey, latestAt } from '../../models/demo-admin';

type RankEditor={id:number|null;protegido:boolean;datos:RankData};
type RuleEditor=Omit<PromotionRule,'origenId'|'destinoId'|'minutosMinimos'>&{origenId:number|null;destinoId:number|null;horas:number};
@Component({selector:'app-demo-rangos',imports:[CommonModule,FormsModule],templateUrl:'./rangos.component.html',styleUrls:['./administracion.component.css','./administracion-detail.css','./administracion-responsive.css','./rangos.component.css']})
export class RangosComponent implements OnInit {
  private readonly state=inject(DemoAdminState);
  filas:RankRecord[]=[];
  economia:{tarifas:RankTariff[];globales:GlobalTariff[];siguienteSemana:string}={tarifas:[],globales:[],siguienteSemana:nextWeekKey()};
  reglas:PromotionRule[]=[];
  error='';mensaje='';ocupado=false;edit:RankEditor|null=null;tarifa:number|null=null;horas=7;extra=1000;regla:RuleEditor|null=null;tab='rangos';
  readonly claves=PERMISSIONS;
  ngOnInit(){this.cargar();}
  cargar(){
    const s=this.state.data();
    this.filas=[...s.rangos].sort((a,b)=>b.datos.nivel-a.datos.nivel||a.datos.nombre.localeCompare(b.datos.nombre));
    this.economia={tarifas:s.tarifas,globales:s.globales,siguienteSemana:nextWeekKey()};
    const g=latestAt(s.globales,nextWeekKey());
    if(g){this.horas=g.minutosBase/60;this.extra=g.importeHoraExtra;}
    this.reglas=[...s.reglas];
  }
  abrir(r?:RankRecord){
    this.error='';this.mensaje='';
    this.edit=r?{...r,datos:{...r.datos,permisos:{...r.datos.permisos}}}:{id:null,protegido:false,datos:emptyRank()};
    const t=latestAt(this.economia.tarifas.filter(x=>x.rangoId===this.edit?.id),nextWeekKey());
    this.tarifa=t?(t.porcentajePrima??t.importeHora):null;
  }
  toggleRango(r:RankRecord){if(this.edit?.id===r.id)this.cerrar();else this.abrir(r);}
  cerrar(){this.edit=null;this.tarifa=null;}
  guardar(){if(!this.edit)return;const r=this.state.saveRank(this.edit.id,this.edit.datos);this.apply(r,x=>this.abrir(x));}
  guardarTarifa(){if(!this.edit?.id)return;this.apply(this.state.saveTariff(this.edit.id,this.tarifa));}
  global(){this.apply(this.state.saveGlobal(this.horas,this.extra));}
  abrirRegla(r?:PromotionRule){
    this.error='';this.mensaje='';
    this.regla=r?{...r,horas:r.minutosMinimos/60}:{origenId:null,destinoId:null,automatico:true,modoHoras:'ACUMULADAS',diasMinimos:7,semanasConsecutivas:2,horas:7};
  }
  guardarRegla(){
    const r=this.regla;
    if(!r||r.origenId===null||r.destinoId===null||typeof r.horas!=='number'||!Number.isFinite(r.horas)||r.horas<0){this.error='Completa los requisitos y los rangos.';return;}
    this.apply(this.state.saveRule({origenId:r.origenId,destinoId:r.destinoId,automatico:r.automatico,modoHoras:r.modoHoras,diasMinimos:r.diasMinimos,semanasConsecutivas:r.semanasConsecutivas,minutosMinimos:Math.round(r.horas*60)}),()=>this.regla=null);
  }
  borrarRegla(r:PromotionRule){if(confirm('¿Eliminar regla de ascenso?'))this.apply(this.state.deleteRule(r.origenId));}
  nombre(id:number){return this.filas.find(x=>x.id===id)?.datos.nombre??id;}
  private apply<T>(r:AdminResult<T>,cb?:(x:T)=>void){
    this.error='';this.mensaje='';
    if(!r.ok){this.error=r.error;return;}
    this.cargar();cb?.(r.value);this.mensaje='Cambios guardados en la demo.';
  }
}
