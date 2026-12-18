import { Component, OnDestroy, computed, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DemoProfile } from '../../models/demo-profile';
import { DemoInvoice } from '../../models/demo-invoice';
import { DemoInvoiceService } from '../../services/demo-invoice.service';
import { DemoWorkshopService, DemoShift, localDay, startOfMonth, startOfWeek, shiftMinutes } from '../../services/demo-workshop.service';

@Component({
  selector: 'app-workshop-dashboard',
  imports: [CommonModule, FormsModule],
  templateUrl: './workshop-dashboard.html',
  styleUrl: './workshop-dashboard.css',
})
export class WorkshopDashboard implements OnDestroy {
  readonly profile = input.required<DemoProfile>();
  readonly workshop = inject(DemoWorkshopService);
  readonly invoiceService = inject(DemoInvoiceService);
  readonly now = signal(Date.now());
  readonly feedback = signal('');
  readonly copyFallback = signal('');
  private selectedSecurity = false;
  get fichajeSeguridadSeleccionado(): boolean { return this.fichado ? this.tipoServicioActivo === 'SEGURIDAD' : this.selectedSecurity; }
  set fichajeSeguridadSeleccionado(value: boolean) { this.selectedSecurity = value; }
  readonly procesandoToggle = false;
  private readonly timer = setInterval(() => this.now.set(Date.now()), 1000);

  private readonly personal = computed(() => this.workshop.shifts().filter(s => s.profileId === this.profile().id));
  private readonly personalInvoices = computed(() => this.invoiceService.invoices().filter(i => i.profileId === this.profile().id));
  private readonly weeklyInvoices = computed(() => this.invoicesSince(startOfWeek(this.now())));
  private readonly monthlyInvoices = computed(() => this.invoicesSince(startOfMonth(this.now())));
  private readonly current = computed(() => this.workshop.activeFor(this.profile().id));
  private readonly weekly = computed(() => this.personal().filter(s => s.startedAt >= startOfWeek(this.now())));
  private readonly monthly = computed(() => this.personal().filter(s => s.startedAt >= startOfMonth(this.now())));
  private readonly demoNumber = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 });

  ngOnDestroy(): void { clearInterval(this.timer); }
  get nombreVisible() { return this.profile().username; }
  get rangoVisible() { return this.profile().role; }
  get puedeSeleccionarFichajeSeguridad() { return this.profile().id !== 'employee'; }
  get fichado() { return !!this.current(); }
  get tipoServicioActivo() { return this.current()?.type ?? null; }
  get textoBotonFichaje() { return this.fichado ? 'Finalizar fichaje' : 'Iniciar fichaje'; }
  get servicioActualTexto() { return this.tipoServicioActivo === 'SEGURIDAD' ? 'Seguridad' : 'Mecánica'; }
  get horaEntradaFormateada() { return this.formatearHoraBackend(this.current()?.startedAt ?? null); }
  get tiempoTrabajadoActual() {
    const current = this.current();
    const seconds = current ? Math.max(0, Math.floor((this.now() - current.startedAt) / 1000)) : 0;
    return [Math.floor(seconds / 3600), Math.floor(seconds % 3600 / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
  }
  get ultimoTurno() {
    const last = [...this.personal()].sort((a,b) => b.startedAt - a.startedAt)[0];
    return { fecha: last?.startedAt ?? null, horaEntrada: last?.startedAt ?? null, horaSalida: last?.endedAt ?? null,
      minutosTrabajados: last ? shiftMinutes(last, this.now()) : null };
  }
  get fichajeTaller() {
    const period = this.workshop.workshopPeriod(this.now());
    return { abierto: this.workshop.active().length > 0, empleadosActivos: this.workshop.active().length,
      fechaHoraApertura: period?.start ?? null, fechaHoraCierre: period?.end ?? null,
      minutosAbierto: period ? Math.max(0, Math.floor(((period.end ?? this.now()) - period.start) / 60000)) : null };
  }
  get fechaFichajeTaller() { return this.fichajeTaller.fechaHoraApertura; }
  get resumenHoy() {
    const start = localDay(this.now());
    return { serviciosRealizadosHoy: this.services(this.personal().filter(s => s.startedAt >= start)) + this.serviceCount(this.invoicesSince(start)) };
  }
  get resumenSemana() {
    const shifts = this.weekly();
    return {
      horasRegistradas: this.formatearMinutosUltimoTurno(this.minutes(shifts)),
      diasTrabajados: this.days(shifts),
      serviciosCompletados: this.services(shifts) + this.serviceCount(this.weeklyInvoices()),
      primaEstimada: this.money((this.revenue(shifts) + this.invoiceRevenue(this.weeklyInvoices())) * .5),
    };
  }
  get resumenMes() {
    const shifts = this.monthly();
    const mech = shifts.filter(s => s.type === 'MECANICA');
    const minutosMecanica = this.minutes(mech);
    const horas = minutosMecanica / 60;
    const eligible = this.monthlyInvoices().filter(i => i.tipo !== 'Items' && i.shiftId !== null &&
      this.personal().some(s => s.id === i.shiftId && s.type === 'MECANICA' && s.startedAt <= i.createdAt &&
        (s.endedAt === null || i.createdAt <= s.endedAt)));
    const servicios = this.services(mech) + this.serviceCount(eligible);
    const facturacion = this.revenue(mech) + this.invoiceRevenue(eligible);
    const objetivoServiciosHora = 2.5;
    const objetivoFacturacionHora = 6000;
    const objetivoHorasSemana = 20;
    const minimoHoras = 5;
    const serviciosHora = horas ? servicios / horas : null;
    const facturacionHora = horas ? facturacion / horas : null;
    const constancia = Math.min(100, this.minutes(this.weekly().filter(s => s.type === 'MECANICA')) / 60 / objetivoHorasSemana * 100);
    const puntuacion = horas >= minimoHoras ? Math.round(
      Math.min(1, (serviciosHora ?? 0) / objetivoServiciosHora) * 40 +
      Math.min(1, (facturacionHora ?? 0) / objetivoFacturacionHora) * 35 + constancia * .25
    ) : null;
    return {
      horasTotales: this.formatearMinutosUltimoTurno(this.minutes(shifts)),
      jornadasCompletadas: this.days(shifts.filter(s => s.endedAt !== null)),
      serviciosRealizados: this.services(shifts) + this.serviceCount(this.monthlyInvoices()),
      rendimiento: puntuacion === null ? 'Sin evaluar' : puntuacion >= 80 ? 'Alto' : puntuacion >= 50 ? 'Medio' : 'Bajo',
      rendimientoDetalle: { puntuacion, minutosMecanica, servicios, facturacion, serviciosHora, facturacionHora, constancia,
        participacion: null as number | null, evolucionPuntos: null as number | null,
        objetivoServiciosHora, objetivoFacturacionHora, objetivoHorasSemana, minimoHoras,
        pesoProductividad: 40, pesoFacturacion: 35, pesoConstancia: 25 },
    };
  }

  toggleFichaje(): void {
    const ending = this.fichado;
    const type = this.current()?.type ?? (this.puedeSeleccionarFichajeSeguridad && this.fichajeSeguridadSeleccionado ? 'SEGURIDAD' : 'MECANICA');
    this.workshop.toggleShift(this.profile().id, type);
    this.now.set(Date.now());
    if (ending) this.fichajeSeguridadSeleccionado = false;
    this.copyFallback.set('');
    this.feedback.set(ending ? 'Fichaje finalizado.' : 'Fichaje iniciado.');
  }
  formatearFechaUltimoTurno(value: number | null): string {
    return value === null ? '—' : new Date(value).toLocaleDateString('es-ES', { day:'2-digit', month:'2-digit', year:'numeric' });
  }
  formatearHoraBackend(value: number | null): string {
    return value === null ? '--:--' : new Date(value).toLocaleTimeString('es-ES', {hour:'2-digit', minute:'2-digit'});
  }
  formatearMinutosUltimoTurno(minutes: number | null): string {
    return minutes === null ? '—' : Math.floor(minutes / 60) + 'h ' + String(minutes % 60).padStart(2, '0') + 'm';
  }
  copiarUltimoTurno(): void {
    const t = this.ultimoTurno;
    if (t.fecha === null) return;
    void this.copy(['FECHA: ' + this.formatearFechaUltimoTurno(t.fecha), 'HORA DE ENTRADA: ' + this.formatearHoraBackend(t.horaEntrada),
      'HORA DE SALIDA: ' + this.formatearHoraBackend(t.horaSalida), 'HORAS TOTALES: ' + this.formatearMinutosUltimoTurno(t.minutosTrabajados)].join('\n'));
  }
  copiarFichajeTaller(): void {
    const t = this.fichajeTaller;
    if (t.fechaHoraApertura === null) return;
    void this.copy(['FECHA: ' + this.formatearFechaUltimoTurno(t.fechaHoraApertura), 'HORA DE APERTURA: ' + this.formatearHoraBackend(t.fechaHoraApertura),
      'HORA DE CIERRE: ' + this.formatearHoraBackend(t.fechaHoraCierre), 'HORAS TOTALES: ' + this.formatearMinutosUltimoTurno(t.minutosAbierto)].join('\n'));
  }
  private async copy(text: string): Promise<void> {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      this.copyFallback.set('');
      this.feedback.set('Fichaje copiado.');
    } catch {
      this.copyFallback.set(text);
      this.feedback.set('No se pudo acceder al portapapeles. Puedes copiar el texto manualmente.');
    }
  }
  private minutes(shifts: readonly DemoShift[]) { return shifts.reduce((sum,s) => sum + shiftMinutes(s,this.now()),0); }
  private days(shifts: readonly DemoShift[]) { return new Set(shifts.map(s => localDay(s.startedAt))).size; }
  private services(shifts: readonly DemoShift[]) { return shifts.reduce((sum,s) => sum + s.services,0); }
  private revenue(shifts: readonly DemoShift[]) { return shifts.reduce((sum,s) => sum + s.revenue,0); }
  private invoicesSince(start: number): readonly DemoInvoice[] {
    return this.personalInvoices().filter(i => i.createdAt >= start && i.createdAt <= this.now());
  }
  private serviceCount(invoices: readonly DemoInvoice[]) { return invoices.filter(i => i.tipo !== 'Items').length; }
  private invoiceRevenue(invoices: readonly DemoInvoice[]) { return invoices.reduce((sum,i) => sum + i.total,0); }
  private money(value: number) { return this.demoNumber.format(Math.round(value)) + ' $'; }
}
