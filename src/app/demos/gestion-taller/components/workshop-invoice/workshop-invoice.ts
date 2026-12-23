import { Component, OnDestroy, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DemoAdminState } from '../../services/demo-admin-state.service';
import { DemoProfile } from '../../models/demo-profile';
import {
  APPRAISAL_PRICES, COSMETIC_OPTIONS, FULL_TUNING_PRICES, INVOICE_TYPES,
  InvoicePayload, InvoiceType, MAX_QUANTITY, PERFORMANCE_OPTIONS, REPAIR_PRICES, isInvoiceType, isRepairKit, previewTotal,
} from '../../models/demo-invoice';
import { BatchResult, DemoInvoiceService } from '../../services/demo-invoice.service';

@Component({
  selector: 'app-workshop-invoice',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './workshop-invoice.html',
  styleUrl: './workshop-invoice.css',
})
export class WorkshopInvoice implements OnDestroy {
  readonly profile = input.required<DemoProfile>();
  readonly invoiceService = inject(DemoInvoiceService);

  private readonly admin=inject(DemoAdminState);
  get tipos(){return INVOICE_TYPES.filter(t=>t!=='Tasación'||this.admin.employee(this.profile().id)?.puedeTasar);}
  readonly reparaciones = REPAIR_PRICES;
  get itemsDisponibles(){return this.invoiceService.items();}
  readonly tasacionPrecios = APPRAISAL_PRICES;
  readonly fullTuningDisponibles = FULL_TUNING_PRICES;
  readonly tuneoRendimientoOpciones = PERFORMANCE_OPTIONS;
  readonly tuneoEsteticaOpciones = COSMETIC_OPTIONS;
  readonly maxQuantity = MAX_QUANTITY;

  tipoSeleccionado: InvoiceType | '' = '';
  matricula = '';
  modelo = '';
  estado = 'SERIE';
  convenio = false;
  lspd = false;
  cantidad: number | null = 1;
  item = '';
  otros = '';
  categoria = '';
  tuneoPlate = '';
  gravedad = '';
  grua = false;
  tuneoSeleccionados: string[] = [];
  readonly enviando = false;

  readonly confirmarVaciado = signal(false);
  readonly lastBatch = signal<BatchResult | null>(null);
  readonly feedback = signal<{ text: string; error: boolean } | null>(null);
  private feedbackTimer: ReturnType<typeof setTimeout> | null = null;

  get elementosFacturacion() { return this.invoiceService.draft(this.profile().id); }
  get cantidadElementos() { return this.elementosFacturacion.length; }
  get totalFacturacion() { return this.elementosFacturacion.reduce((sum, l) => sum + l.total,0); }
  get facturasPrevistas() {
    return this.elementosFacturacion.filter(l => l.tipo !== 'Items').length +
      Number(this.elementosFacturacion.some(l => l.tipo === 'Items'));
  }
  get total() { return previewTotal(this.payload(),this.itemsDisponibles); }
  get permiteLspd() { return isRepairKit(this.item); }
  get lastInvoiceIds() { return this.lastBatch()?.invoices.map(i => '#' + i.id).join(', ') ?? ''; }

  onTipoFacturaChange(): void {
    this.resetCamposFormulario();
    this.clearFeedback();
  }
  onItemChange(): void { if (!this.permiteLspd) this.lspd = false; }

  isTuneoSelected(opcion: string): boolean { return this.tuneoSeleccionados.includes(opcion); }
  toggleTuneoItem(opcion: string, checked: boolean): void {
    if (![...PERFORMANCE_OPTIONS, ...COSMETIC_OPTIONS].includes(opcion)) return;
    this.tuneoSeleccionados = checked
      ? [...new Set([...this.tuneoSeleccionados, opcion])]
      : this.tuneoSeleccionados.filter(p => p !== opcion);
  }

  agregarAFacturacion(): void {
    const payload = this.payload();
    if (!payload) { this.notify('Debes seleccionar un tipo de factura.', true); return; }
    const result = this.invoiceService.add(this.profile().id, payload);
    if (!result.ok) { this.notify(result.error, true); return; }
    this.confirmarVaciado.set(false);
    this.lastBatch.set(null);
    this.resetCamposFormulario();
    this.notify('Elemento añadido a la facturación.');
  }

  eliminarElemento(idTemporal: number): void {
    this.invoiceService.remove(this.profile().id, idTemporal);
    this.confirmarVaciado.set(false);
    this.notify('Elemento eliminado.');
  }

  vaciarFacturacion(): void {
    if (this.cantidadElementos) this.confirmarVaciado.set(true);
  }
  confirmarVaciar(): void {
    this.invoiceService.clear(this.profile().id);
    this.confirmarVaciado.set(false);
    this.notify('Facturación actual vaciada.');
  }

  generarFacturacion(): void {
    const result = this.invoiceService.generate(this.profile().id);
    if (!result) { this.notify('Añade al menos un elemento antes de generar la facturación.', true); return; }
    this.confirmarVaciado.set(false);
    this.lastBatch.set(result);
    this.tipoSeleccionado = '';
    this.resetCamposFormulario();
    this.notify('Facturación generada: ' + result.invoices.length + ' factura' + (result.invoices.length !== 1 ? 's' : '') + '.');
  }

  private payload(): InvoicePayload | null {
    if (!isInvoiceType(this.tipoSeleccionado)) return null;
    switch (this.tipoSeleccionado) {
      case 'Reparación': return { tipo: this.tipoSeleccionado, gravedad: this.gravedad, grua: this.grua, convenio: this.convenio };
      case 'Items': return { tipo: this.tipoSeleccionado, item: this.item, cantidad: this.cantidad ?? undefined, lspd: this.lspd };
      case 'Tasación': return { tipo: this.tipoSeleccionado, matricula: this.matricula, modelo: this.modelo, estado: this.estado, otros: this.otros };
      case 'Full Tuning': return { tipo: this.tipoSeleccionado, matricula: this.matricula, categoria: this.categoria, convenio: this.convenio };
      case 'Tuneo': return { tipo: this.tipoSeleccionado, matricula: this.tuneoPlate, categoria: this.categoria, convenio: this.convenio, tuneoSeleccionados: this.tuneoSeleccionados };
    }
  }

  private resetCamposFormulario(): void {
    this.matricula = '';
    this.modelo = '';
    this.estado = 'SERIE';
    this.convenio = false;
    this.lspd = false;
    this.cantidad = 1;
    this.item = '';
    this.otros = '';
    this.categoria = '';
    this.tuneoPlate = '';
    this.gravedad = '';
    this.grua = false;
    this.tuneoSeleccionados = [];
  }

  private notify(text: string, error = false): void {
    this.clearFeedback();
    this.feedback.set({ text, error });
    this.feedbackTimer = setTimeout(() => this.feedback.set(null), error ? 8000 : 5000);
  }
  clearFeedback(): void {
    if (this.feedbackTimer !== null) clearTimeout(this.feedbackTimer);
    this.feedbackTimer = null;
    this.feedback.set(null);
  }
  ngOnDestroy(): void { this.clearFeedback(); }
}
