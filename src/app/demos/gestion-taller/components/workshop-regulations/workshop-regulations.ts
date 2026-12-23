import { DOCUMENT } from '@angular/common';
import { Component, Injector, afterNextRender, computed, inject, signal } from '@angular/core';
import { DEMO_REGULATIONS, RegulationId, findRegulation } from '../../models/demo-regulations';
import { WorkshopDocumentReader } from '../workshop-document-reader/workshop-document-reader';

@Component({
  selector:'app-workshop-regulations',
  imports:[WorkshopDocumentReader],
  templateUrl:'./workshop-regulations.html',
  styleUrls:['./workshop-regulations.css','./workshop-regulations-reader.css'],
})
export class WorkshopRegulations {
  private readonly injector=inject(Injector);
  private readonly document=inject(DOCUMENT);
  readonly regulations=DEMO_REGULATIONS;
  readonly selectedId=signal<RegulationId|null>(null);
  readonly selected=computed(()=>findRegulation(this.selectedId()));

  select(id:RegulationId):void {
    if(!findRegulation(id))return;
    this.selectedId.set(id);
    this.focusAfterRender('#regulation-reader-title');
  }
  back():void {
    const id=this.selectedId();
    this.selectedId.set(null);
    if(id)this.focusAfterRender('#regulation-'+id);
  }
  private focusAfterRender(selector:string):void {
    afterNextRender(()=>{
      const element=this.document.querySelector<HTMLElement>(selector);
      element?.focus({preventScroll:true});
      element?.scrollIntoView?.({block:'nearest',behavior:'auto'});
    },{injector:this.injector});
  }
}
