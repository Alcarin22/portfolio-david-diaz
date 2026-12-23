import { DOCUMENT } from '@angular/common';
import { Component, ElementRef, Injector, afterNextRender, computed, inject, input, linkedSignal, output } from '@angular/core';
import { DemoDocument, documentImageUrl, documentPageNumbers, documentPdfUrl, isDocumentPage } from '../../models/demo-documents';

@Component({
  selector:'app-workshop-document-reader',
  templateUrl:'./workshop-document-reader.html',
  styleUrls:['./workshop-document-reader.css','./workshop-document-reader-text.css'],
})
export class WorkshopDocumentReader {
  readonly documentData=input.required<DemoDocument>();
  readonly idPrefix=input('document');
  readonly canGoBack=input(false);
  readonly backRequested=output<void>();
  private readonly injector=inject(Injector);
  private readonly dom=inject(DOCUMENT);
  private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
  readonly currentPage=linkedSignal(()=>{this.documentData();return 1;});
  readonly showText=linkedSignal(()=>{this.documentData();return false;});
  readonly failedPreview=linkedSignal(()=>{this.documentData();return false;});
  readonly titleId=computed(()=>this.idPrefix()+'-reader-title');
  readonly textId=computed(()=>this.idPrefix()+'-text');
  readonly pages=computed(()=>documentPageNumbers(this.documentData()));
  readonly pageContent=computed(()=>this.documentData().paginas[this.currentPage()-1]??null);
  readonly imageUrl=computed(()=>documentImageUrl(this.documentData(),this.currentPage()));
  readonly pdfUrl=documentPdfUrl;

  goTo(page:number,fromBottom=false):void {
    if(!isDocumentPage(this.documentData(),page)||page===this.currentPage())return;
    this.currentPage.set(page);
    this.failedPreview.set(false);
    afterNextRender(()=>{
      const title=this.host.nativeElement.querySelector<HTMLElement>('[data-reader-title]');
      if(fromBottom){
        title?.focus({preventScroll:true});
      } else {
        const active=this.dom.activeElement;
        if(active && this.host.nativeElement.contains(active) && active.hasAttribute('disabled')){
          this.host.nativeElement.querySelector<HTMLElement>('.page-dot.active')?.focus({preventScroll:true});
        }
      }
      title?.scrollIntoView?.({block:'start',behavior:'auto'});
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
}
