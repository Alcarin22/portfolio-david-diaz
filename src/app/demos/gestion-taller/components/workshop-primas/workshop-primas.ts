import { CommonModule } from '@angular/common';
import { Component, OnDestroy, computed, inject, input, signal } from '@angular/core';
import { DemoProfile } from '../../models/demo-profile';
import { calculateBonusData, DEMO_BASE_WEEK_MINUTES, DEMO_OVERTIME_PER_HOUR, maxBonusWeekOffset } from '../../models/demo-bonus';
import { DemoInvoiceService } from '../../services/demo-invoice.service';
import { DemoWorkshopService } from '../../services/demo-workshop.service';

@Component({
  selector: 'app-workshop-primas',
  imports: [CommonModule],
  templateUrl: './workshop-primas.html',
  styleUrl: './workshop-primas.css',
})
export class WorkshopPrimas implements OnDestroy {
  readonly profile = input.required<DemoProfile>();
  private readonly workshop = inject(DemoWorkshopService);
  private readonly invoiceService = inject(DemoInvoiceService);
  private readonly now = signal(Date.now());
  private readonly offset = signal(0);
  private readonly timer = setInterval(() => this.now.set(Date.now()), 1000);
  private readonly maxOffset = computed(() => maxBonusWeekOffset(this.workshop.shifts(), this.invoiceService.invoices(), this.now()));
  private readonly selectedOffset = computed(() => Math.min(this.offset(), this.maxOffset()));
  private readonly result = computed(() => calculateBonusData(
    this.workshop.shifts(), this.invoiceService.invoices(), this.profile(), this.now(), this.selectedOffset(),
  ));
  readonly horasBase = DEMO_BASE_WEEK_MINUTES / 60;
  readonly importeHoraExtra = DEMO_OVERTIME_PER_HOUR;

  ngOnDestroy(): void { clearInterval(this.timer); }
  get data() { return this.result(); }
  get weekOffset() { return this.selectedOffset(); }
  get puedeRetroceder() { return this.weekOffset < this.maxOffset(); }
  get nombreVisible() { return this.profile().username; }
  get rangoVisible() { return this.profile().role; }
  semanaAnterior(): void { if (this.puedeRetroceder) this.offset.set(this.weekOffset + 1); }
  semanaMasReciente(): void { this.offset.set(Math.max(0, this.weekOffset - 1)); }
  get progresoRecordGlobal() { return this.percent(this.data.facturacionSemanal, this.data.recordGlobalFacturacion); }
  get progresoRecordPersonal() { return this.percent(this.data.facturacionSemanal, this.data.recordPersonalFacturacion); }
  get restanteRecordGlobal() { return Math.max(0, this.data.recordGlobalFacturacion - this.data.facturacionSemanal); }
  get restanteRecordPersonal() { return Math.max(0, this.data.recordPersonalFacturacion - this.data.facturacionSemanal); }
  get maxHistoricoFacturacion() { return Math.max(1, this.data.facturacionSemanal, ...this.data.historico.map(h => h.facturacion)); }
  get mejorSemanaHistorico() {
    const best = this.data.historico.reduce<typeof this.data.historico[number] | null>((a,b) => !a || b.facturacion > a.facturacion ? b : a, null);
    return best ? best.semana + ' · ' + new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0}).format(best.facturacion) : '—';
  }
  getPorcentajeBarra(value: number): number { return this.percent(value, this.maxHistoricoFacturacion); }
  private percent(value: number, target: number): number { return target > 0 ? Math.min(100, Math.round(value / target * 100)) : 0; }
}
