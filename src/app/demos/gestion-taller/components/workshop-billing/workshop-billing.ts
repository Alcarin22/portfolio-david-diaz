import { DOCUMENT, CommonModule } from '@angular/common';
import { Component, Injector, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DEMO_PROFILES, DemoProfile } from '../../models/demo-profile';
import { INVOICE_TYPES } from '../../models/demo-invoice';
import { BillingRow, canDeleteInvoice, canManageAppraisals, emptyBillingFilters, filterInvoices, invoiceDateTime, toBillingRow } from '../../models/demo-billing';
import { DemoInvoiceService } from '../../services/demo-invoice.service';

@Component({
  selector: 'app-workshop-billing',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './workshop-billing.html',
  styleUrls: ['./workshop-billing.css', './workshop-billing-table.css', './workshop-billing-actions.css'],
})
export class WorkshopBilling {
  readonly profile = input.required<DemoProfile>();
  readonly service = inject(DemoInvoiceService);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);

  readonly tiposFactura = INVOICE_TYPES;
  readonly empleadosActivos = DEMO_PROFILES.map(p => ({ id: p.id, nombre: p.username }));
  readonly opcionesPaginacion = [10, 20, 50] as const;
  filtros = emptyBillingFilters();
  facturasPorPagina = 10;
  private readonly filterState = signal(emptyBillingFilters());
  private readonly pageSize = signal(10);
  private readonly requestedPage = signal(1);
  readonly facturaAbiertaId = signal<number | null>(null);
  readonly deleteConfirmation = signal<number | null>(null);
  readonly feedback = signal<{ text: string; error: boolean } | null>(null);
  readonly copyFallback = signal<{ id: number; text: string } | null>(null);

  private readonly filtered = computed(() => filterInvoices(this.service.invoices(), this.filterState()));
  private readonly rows = computed(() => this.filtered().map(toBillingRow));
  private readonly pageCount = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize())));
  private readonly currentPage = computed(() => Math.min(this.requestedPage(), this.pageCount()));
  private readonly pageRows = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.rows().slice(start, start + this.pageSize());
  });
  private readonly pending = computed(() =>
    this.puedeGestionarTasaciones
      ? filterInvoices(this.service.invoices(), { ...emptyBillingFilters(), tipo: 'Tasación' })
        .filter(invoice => invoice.appraisalStatus === 'Pendiente').map(toBillingRow)
      : []
  );
  private readonly billed = computed(() => this.filtered().reduce((sum, invoice) => sum + invoice.total, 0));

  get puedeEliminarFacturas() { return canDeleteInvoice(this.profile().id); }
  get puedeGestionarTasaciones() { return canManageAppraisals(this.profile().id); }
  get tasacionesPendientes() { return this.pending(); }
  get facturas() { return this.rows(); }
  get facturasPaginadas() { return this.pageRows(); }
  get totalFacturas() { return this.filtered().length; }
  get totalFacturado() { return this.billed(); }
  get promedioFactura() { return this.totalFacturas ? this.totalFacturado / this.totalFacturas : 0; }
  get totalPaginas() { return this.pageCount(); }
  get paginaActual() { return this.currentPage(); }
  get inicioMostrado() { return this.totalFacturas ? (this.paginaActual - 1) * this.pageSize() + 1 : 0; }
  get finMostrado() { return Math.min(this.totalFacturas, this.paginaActual * this.pageSize()); }
  get paginasVisibles() {
    const first = Math.max(1, Math.min(this.paginaActual - 2, this.totalPaginas - 4));
    return Array.from({ length: Math.min(5,this.totalPaginas) }, (_,i) => first+i);
  }
  get rangoInvalido() {
    const filters = this.filterState();
    return Boolean(filters.fechaInicio && filters.fechaFin && filters.fechaInicio > filters.fechaFin);
  }

  onFiltrosChange(): void {
    this.filterState.set({ ...this.filtros });
    this.requestedPage.set(1);
    this.closeDetails();
  }
  limpiar(): void {
    this.filtros = emptyBillingFilters();
    this.facturasPorPagina = 10;
    this.pageSize.set(10);
    this.onFiltrosChange();
  }
  cambiarTamanoPagina(): void {
    const size = Number(this.facturasPorPagina);
    this.facturasPorPagina = size === 20 || size === 50 ? size : 10;
    this.pageSize.set(this.facturasPorPagina);
    this.requestedPage.set(1);
    this.closeDetails();
  }
  irAPagina(page: number): void {
    if (page < 1 || page > this.totalPaginas) return;
    this.requestedPage.set(page);
    this.closeDetails();
  }
  paginaAnterior(): void { this.irAPagina(this.paginaActual - 1); }
  paginaSiguiente(): void { this.irAPagina(this.paginaActual + 1); }

  toggleDetalle(factura: BillingRow): void {
    const isOpen = this.facturaAbiertaId() === factura.id;
    this.closeDetails();
    if (!isOpen) this.facturaAbiertaId.set(factura.id);
  }
  isFacturaAbierta(factura: BillingRow): boolean { return this.facturaAbiertaId() === factura.id; }

  abrirFacturaDesdeAlerta(factura: BillingRow): void {
    // Alerts are independent of active filters. Clear filters and locate the actual page.
    this.filtros = emptyBillingFilters();
    this.onFiltrosChange();
    const index = this.facturas.findIndex(row => row.id === factura.id);
    if (index < 0) return;
    this.requestedPage.set(Math.floor(index / this.pageSize()) + 1);
    this.facturaAbiertaId.set(factura.id);
    this.notify('Abierta la tasación #' + factura.id + '.');
    afterNextRender(() => {
      const row = this.document.getElementById('billing-toggle-' + factura.id);
      row?.scrollIntoView?.({ block: 'center', inline: 'nearest', behavior: 'instant' });
      row?.focus({ preventScroll: true });
    }, { injector: this.injector });
  }

  eliminarFactura(factura: BillingRow, event: MouseEvent): void {
    event.stopPropagation();
    if (!this.puedeEliminarFacturas) return;
    this.facturaAbiertaId.set(factura.id);
    this.deleteConfirmation.set(factura.id);
    this.copyFallback.set(null);
  }
  confirmarEliminar(factura: BillingRow): void {
    if (this.deleteConfirmation() !== factura.id || !this.puedeEliminarFacturas) return;
    if (!this.service.deleteInvoice(this.profile().id, factura.id)) {
      this.notify('No se pudo eliminar la factura.', true);
      this.closeDetails();
      return;
    }
    this.requestedPage.set(this.paginaActual);
    this.closeDetails();
    this.notify('Factura #' + factura.id + ' eliminada correctamente.');
  }

  marcarTasacionEnviada(factura: BillingRow, event?: MouseEvent): void {
    event?.stopPropagation();
    if (!this.puedeGestionarTasaciones || factura.tipo !== 'Tasación' || this.getEstadoTasacion(factura) === 'Enviada') return;
    const result = this.service.markAppraisalSent(this.profile().id, factura.id);
    this.notify(result
      ? 'Tasación #' + factura.id + ' marcada como enviada (simulación).'
      : 'No se pudo modificar el estado de la tasación.', !result);
  }
  getDescripcion(factura: BillingRow): string { return factura.description; }
  getMatricula(factura: BillingRow): string { return factura.matricula || '—'; }
  getEstadoTasacion(factura: BillingRow): 'Pendiente' | 'Enviada' { return factura.estadoTasacion ?? 'Pendiente'; }
  getInformeTasacion(factura: BillingRow): string {
    return [
      'Modelo: ' + (factura.modelo || '—'),
      'Estado: ' + (factura.estado || '—'),
      'Matrícula: ' + this.getMatricula(factura),
      ...(factura.otros ? ['Observaciones: ' + factura.otros] : []),
    ].join('\n');
  }
  async copiarInformeTasacion(factura: BillingRow, event?: Event): Promise<void> {
    event?.stopPropagation();
    const text = this.getInformeTasacion(factura);
    try {
      const clipboard = this.document.defaultView?.navigator.clipboard;
      if (!clipboard) throw new Error('Clipboard unavailable');
      await clipboard.writeText(text);
      this.copyFallback.set(null);
      this.notify('Plantilla de tasación copiada.');
    } catch {
      this.copyFallback.set({ id: factura.id, text });
      this.notify('No se pudo acceder al portapapeles. Puedes copiar el texto manualmente.', true);
    }
  }
  formatearFechaHora(timestamp: number, incluirSegundos = false): string {
    return invoiceDateTime(timestamp,incluirSegundos);
  }
  private closeDetails(): void {
    this.facturaAbiertaId.set(null);
    this.deleteConfirmation.set(null);
    this.copyFallback.set(null);
  }
  private notify(text: string, error = false): void { this.feedback.set({ text, error }); }
}
