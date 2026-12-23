import { DOCUMENT } from '@angular/common';
import { Component, Injector, afterNextRender, computed, inject, signal } from '@angular/core';
import {
  DEMO_REGULATIONS, RegulationId, findRegulation, isRegulationPage, regulationImageUrl,
  regulationPageNumbers, regulationPdfUrl,
} from '../../models/demo-regulations';

@Component({
  selector:'app-workshop-regulations',
  templateUrl:'./workshop-regulations.html',
  styleUrls:['./workshop-regulations.css','./workshop-regulations-reader.css'],
})
export class WorkshopRegulations {
  private readonly injector=inject(Injector);
  private readonly document=inject(DOCUMENT);
  readonly regulations=DEMO_REGULATIONS;
  readonly selectedId=signal<RegulationId|null>(null);
  readonly currentPage=signal(1);
  readonly showText=signal(false);
  readonly failedPreview=signal(false);
  readonly selected=computed(()=>findRegulation(this.selectedId()));
  readonly pages=computed(()=>regulationPageNumbers(this.selected()));
  readonly pageContent=computed(()=>this.selected()?.paginas[this.currentPage()-1]??null);
  readonly imageUrl=computed(()=>{
    const doc=this.selected();
    return doc?regulationImageUrl(doc,this.currentPage()):null;
  });
  readonly pdfUrl=regulationPdfUrl;
  private clearPreviewState():void {
    this.failedPreview.set(false);
    this.showText.set(false);
  }

  select(id:RegulationId):void {
    if(!findRegulation(id))return;
    this.selectedId.set(id);
    this.currentPage.set(1);
    this.clearPreviewState();
    this.focusAfterRender('#regulation-reader-title');
  }

  back():void {
    const id=this.selectedId();
    this.selectedId.set(null);
    this.currentPage.set(1);
    this.clearPreviewState();
    if(id)this.focusAfterRender('#regulation-'+id);
  }

  goTo(page:number,fromBottom=false):void {
    if(!isRegulationPage(this.selected(),page)||page===this.currentPage())return;
    this.currentPage.set(page);
    this.failedPreview.set(false);
    afterNextRender(()=>{
      if(fromBottom){
        this.document.querySelector<HTMLElement>('#regulation-reader-title')?.focus({preventScroll:true});
      } else {
        const active=this.document.activeElement;
        if(active instanceof HTMLElement && active.hasAttribute('disabled')){
          this.document.querySelector<HTMLElement>('.page-dot.active')?.focus({preventScroll:true});
        }
      }
      this.document.querySelector<HTMLElement>('#regulation-reader-title')?.scrollIntoView?.({block:'start',behavior:'auto'});
    },{injector:this.injector});
  }

  toggleText():void {
    if(!this.failedPreview())this.showText.update(value=>!value);
  }

  onImageError(url:string):void {
    if(this.imageUrl()!==url)return;
    this.failedPreview.set(true);
    this.showText.set(true);
  }

  private focusAfterRender(selector:string):void {
    afterNextRender(()=>{
      const element=this.document.querySelector<HTMLElement>(selector);
      element?.focus({preventScroll:true});
      element?.scrollIntoView?.({block:'nearest',behavior:'auto'});
    },{injector:this.injector});
  }
}
