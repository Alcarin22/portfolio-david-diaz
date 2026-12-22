import { DOCUMENT } from '@angular/common';
import { Component, Injector, OnDestroy, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AGREEMENT_CATEGORIES, AGREEMENT_STATUSES, AgreementAttachment, AgreementCategory, AgreementDraft, DemoAgreement,
  MAX_AGREEMENT_NAME, MAX_AGREEMENT_CONDITIONS, attachmentBytes, attachmentText, canManageAgreements,
  emptyAgreementDraft, readAgreementAttachment,
} from '../../models/demo-agreement';
import { DemoProfile } from '../../models/demo-profile';
import { DemoAgreementService } from '../../services/demo-agreement.service';

type Modal = 'editor' | 'delete' | 'attachment';

@Component({
  selector:'app-workshop-agreements',
  imports:[FormsModule],
  templateUrl:'./workshop-agreements.html',
  styleUrls:['./workshop-agreements.css','./workshop-agreements-cards.css','./workshop-agreements-modal.css'],
})
export class WorkshopAgreements implements OnDestroy {
  readonly profile = input.required<DemoProfile>();
  readonly service = inject(DemoAgreementService);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  readonly categories = AGREEMENT_CATEGORIES;
  readonly statuses = AGREEMENT_STATUSES;
  readonly nameLimit = MAX_AGREEMENT_NAME;
  readonly conditionsLimit = MAX_AGREEMENT_CONDITIONS;
  readonly canManage = computed(()=>canManageAgreements(this.profile().id));
  readonly sections = computed(()=>this.categories.map(category=>{
    const agreements = this.service.agreements().filter(a=>a.categoria===category);
    return {category,agreements,active:agreements.filter(a=>a.estado==='Activo').length};
  }));

  readonly openId = signal<number|null>(null);
  readonly modal = signal<Modal|null>(null);
  readonly feedback = signal('');
  readonly error = signal('');
  readonly reading = signal(false);
  readonly editingId = signal<number|null>(null);
  readonly selected = signal<DemoAgreement|null>(null);
  draft: AgreementDraft = emptyAgreementDraft();
  private previousFocus: HTMLElement|null = null;
  private readSequence = 0;
  private previewUrl = '';
  readonly previewText = signal<string|null>(null);
  readonly previewImage = signal<string|null>(null);

  ngOnDestroy(): void { this.readSequence++; this.revokePreview(); }
  toggle(agreement: DemoAgreement): void { this.openId.update(id=>id===agreement.id ? null : agreement.id); }

  private openModal(mode:Modal): void {
    this.previousFocus = this.document.activeElement as HTMLElement|null;
    this.error.set('');
    this.feedback.set('');
    this.modal.set(mode);
    afterNextRender(()=>{
      const selector = mode==='editor' ? '#convenio-local' : mode==='delete' ? '#agreement-cancel-delete' : '#agreement-modal-close';
      this.document.querySelector<HTMLElement>(selector)?.focus();
    },{injector:this.injector});
  }
  add(): void {
    if(!this.canManage()) return;
    this.draft = emptyAgreementDraft(); this.editingId.set(null); this.selected.set(null);
    this.readSequence++; this.reading.set(false); this.openModal('editor');
  }
  edit(agreement:DemoAgreement): void {
    if(!this.canManage()) return;
    const {id,...draft} = agreement;
    this.draft = {...draft}; this.editingId.set(id); this.selected.set(agreement);
    this.readSequence++; this.reading.set(false); this.openModal('editor');
  }
  requestDelete(agreement:DemoAgreement): void {
    if(!this.canManage()) return;
    this.selected.set(agreement); this.openModal('delete');
  }
  confirmDelete(): void {
    const a=this.selected();
    if(!this.canManage() || this.modal()!=='delete' || !a) return;
    const result=this.service.delete(a.id);
    if(!result.ok) { this.error.set(result.error); return; }
    if(this.openId()===a.id) this.openId.set(null);
    this.close(); this.feedback.set('Convenio con '+a.local+' eliminado correctamente.');
  }
  save(): void {
    if(!this.canManage() || this.modal()!=='editor' || this.reading()) return;
    if(!this.draft.local.trim()) { this.error.set('Debes indicar el nombre del local.'); return; }
    const editing=this.editingId();
    const result=this.service.save(this.draft,editing);
    if(!result.ok) { this.error.set(result.error); return; }
    const name=result.agreement!.local;
    this.openId.set(result.agreement!.id);
    this.close();
    this.feedback.set('Convenio con '+name+(editing===null?' añadido':' actualizado')+' correctamente.');
  }
  async onFile(event:Event): Promise<void> {
    if(!this.canManage() || this.modal()!=='editor') return;
    const input=event.target as HTMLInputElement;
    const file=input.files?.[0];
    const sequence=++this.readSequence;
    input.value='';
    if(!file) return;
    this.reading.set(true); this.error.set('');
    try {
      const attachment=await readAgreementAttachment(file);
      if(sequence===this.readSequence && this.modal()==='editor') this.draft={...this.draft,attachment};
    } catch(error) {
      if(sequence===this.readSequence && this.modal()==='editor') this.error.set(error instanceof Error ? error.message : 'No se pudo leer el archivo.');
    } finally { if(sequence===this.readSequence) this.reading.set(false); }
  }
  removeFile(): void {
    if(!this.canManage() || this.modal()!=='editor') return;
    this.readSequence++; this.reading.set(false); this.draft={...this.draft,attachment:null}; this.error.set('');
  }
  viewFile(agreement:DemoAgreement): void {
    const attachment=agreement.attachment;
    if(!attachment) return;
    this.selected.set(agreement);
    this.revokePreview();
    this.previewText.set(attachment.type==='text/plain' ? attachmentText(attachment) : null);
    if(attachment.type.startsWith('image/')) {
      // Only raster image MIME types have been validated by the store.
      this.previewImage.set('data:'+attachment.type+';base64,'+attachment.base64);
    }
    this.openModal('attachment');
  }
  downloadFile(): void {
    const attachment=this.selected()?.attachment;
    if(!attachment) return;
    const view=this.document.defaultView;
    if(!view || typeof view.URL.createObjectURL!=='function') { this.error.set('La descarga no está disponible en este navegador.'); return; }
    if(this.previewUrl) { const previous=this.previewUrl; view.setTimeout(()=>view.URL.revokeObjectURL(previous),1000); }
    const blob=new Blob([attachmentBytes(attachment)],{type:attachment.type});
    this.previewUrl=view.URL.createObjectURL(blob);
    const a=this.document.createElement('a');
    a.href=this.previewUrl; a.download=attachment.name; a.rel='noopener';
    this.document.body.append(a); a.click(); a.remove();
  }
  private revokePreview(): void {
    const url=this.previewUrl;
    if(url) {
      const view=this.document.defaultView;
      // Give a just-triggered download time to begin.
      view?.setTimeout(()=>view.URL.revokeObjectURL(url),1000);
    }
    this.previewUrl=''; this.previewImage.set(null); this.previewText.set(null);
  }
  close(): void {
    this.readSequence++; this.reading.set(false); this.revokePreview();
    this.modal.set(null); this.editingId.set(null); this.selected.set(null); this.error.set('');
    this.draft=emptyAgreementDraft();
    const previous=this.previousFocus; this.previousFocus=null;
    afterNextRender(()=>{
      if(previous?.isConnected) previous.focus();
      else this.document.querySelector<HTMLElement>('.btn-add')?.focus();
    },{injector:this.injector});
  }
  backdrop(event:MouseEvent): void { if(event.target===event.currentTarget) this.close(); }
  handleModalKeys(event:KeyboardEvent): void {
    if(event.key==='Escape') {event.preventDefault();this.close();return;}
    if(event.key!=='Tab')return;
    const dialog=event.currentTarget as HTMLElement;
    const elements=Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]')).filter(el=>el.tabIndex>=0 && !el.hidden);
    if(!elements.length)return;
    const first=elements[0],last=elements[elements.length-1],active=this.document.activeElement;
    if(event.shiftKey && (active===first || !dialog.contains(active))) {event.preventDefault();last.focus();}
    else if(!event.shiftKey && (active===last || !dialog.contains(active))) {event.preventDefault();first.focus();}
  }
}
