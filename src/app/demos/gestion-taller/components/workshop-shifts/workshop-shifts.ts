import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { invoiceDateTime } from '../../models/demo-billing';
import { findDemoProfile } from '../../models/demo-profile';
import { formatShiftDuration, shiftPeriod, summarizeShifts, weekShiftFilters } from '../../models/demo-shifts';
import { DemoShift, DemoWorkshopService, shiftMinutes } from '../../services/demo-workshop.service';

@Component({
  selector: 'app-workshop-shifts',
  imports: [FormsModule, RouterLink],
  templateUrl: './workshop-shifts.html',
  styleUrls: ['./workshop-shifts.css', './workshop-shifts-table.css'],
})
export class WorkshopShifts implements OnDestroy {
  private readonly workshop = inject(DemoWorkshopService);
  private readonly now = signal(Date.now());
  filtros = weekShiftFilters(this.now());
  private readonly applied = signal({ ...this.filtros });
  private readonly openId = signal<string | null>(null);
  readonly error = signal('');
  private readonly timer = setInterval(() => this.now.set(Date.now()), 1000);

  readonly summary = computed(() => summarizeShifts(this.workshop.shifts(), this.applied(), this.now()));

  ngOnDestroy(): void { clearInterval(this.timer); }
  buscar(): void {
    const filters = { ...this.filtros };
    this.applied.set(filters);
    this.openId.set(null);
    this.error.set(shiftPeriod(filters) ? '' : 'Selecciona un intervalo de fechas válido.');
  }
  setSemanaActual(): void { this.filtros = weekShiftFilters(Date.now()); this.buscar(); }
  setSemanaAnterior(): void { this.filtros = weekShiftFilters(Date.now(),true); this.buscar(); }
  limpiar(): void { this.setSemanaActual(); }

  toggleDetalle(shift: DemoShift): void { this.openId.update(id => id === shift.id ? null : shift.id); }
  isFichajeAbierto(shift: DemoShift): boolean { return this.openId() === shift.id; }
  employeeName(shift: DemoShift): string { return findDemoProfile(shift.profileId)?.username ?? 'Perfil desconocido'; }
  employeeId(shift: DemoShift): string { return shift.profileId; }
  // Existing shifts always retain their original storage ID, including any D3 historical records.
  formatId(shift: DemoShift): string {
    const index = this.workshop.shifts().findIndex(s => s.id === shift.id);
    return index >= 0 ? String(index+1) : shift.id;
  }
  formatDate(timestamp: number | null, seconds = false): string { return timestamp === null ? '—' : invoiceDateTime(timestamp,seconds); }
  formatDuration(minutes: number): string { return formatShiftDuration(minutes); }
  elapsed(shift: DemoShift): string { return this.formatDuration(shiftMinutes(shift,this.now())); }
  serviceLabel(shift: DemoShift): string { return shift.type === 'SEGURIDAD' ? 'Seguridad' : 'Mecánica'; }
  statusLabel(shift: DemoShift): string { return shift.endedAt === null ? 'Activo' : 'Finalizado'; }
}
