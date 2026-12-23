import { Component, computed, inject, input, output, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { DemoProfile } from '../../models/demo-profile';
import { DemoAuthService } from '../../services/demo-auth.service';
import { DemoWorkshopService } from '../../services/demo-workshop.service';
import { WorkshopDashboard } from '../workshop-dashboard/workshop-dashboard';
import { WorkshopInvoice } from '../workshop-invoice/workshop-invoice';
import { WorkshopBilling } from '../workshop-billing/workshop-billing';
import { WorkshopPrimas } from '../workshop-primas/workshop-primas';
import { WorkshopPrices } from '../workshop-prices/workshop-prices';
import { WorkshopShifts } from '../workshop-shifts/workshop-shifts';
import { WorkshopAgreements } from '../workshop-agreements/workshop-agreements';
import { DemoAgreementService } from '../../services/demo-agreement.service';
import { WorkshopVehicles } from '../workshop-vehicles/workshop-vehicles';
import { DemoVehicleService } from '../../services/demo-vehicle.service';
import { WorkshopRegulations } from '../workshop-regulations/workshop-regulations';
import { AdministracionComponent } from '../workshop-admin/administracion.component';
import { DemoAdminState } from '../../services/demo-admin-state.service';
import { WorkshopManual } from '../workshop-manual/workshop-manual';
import { DemoInvoiceService } from '../../services/demo-invoice.service';

const MODULES = [
  { id: 'dashboard', title: 'Inicio', icon: '🏠' },
  { id: 'factura', title: 'Factura', icon: '🧾' },
  { id: 'facturacion', title: 'Facturación', icon: '💳' },
  { id: 'primas', title: 'Primas', icon: '💎' },
  { id: 'precios', title: 'Precios', icon: '🏷️' },
  { id: 'fichajes', title: 'Fichajes', icon: '⏱️' },
  { id: 'convenios', title: 'Convenios', icon: '🤝' },
  { id: 'vehiculos', title: 'Vehículos', icon: '🚗' },
  { id: 'normativas', title: 'Normativas', icon: '📜' },
  { id: 'manual-lsc', title: 'Manual LSC', icon: '📘' },
  { id: 'administracion', title: 'Administración', icon: '🗂️' },
] as const;

@Component({
  selector: 'app-workshop-shell',
  imports: [RouterLink, WorkshopDashboard, WorkshopInvoice, WorkshopBilling, WorkshopPrimas, WorkshopPrices, WorkshopShifts, WorkshopAgreements, WorkshopVehicles, WorkshopRegulations, WorkshopManual, AdministracionComponent],
  templateUrl: './workshop-shell.html',
  styleUrls: ['./workshop-theme.css', './workshop-shell.css'],
})
export class WorkshopShell {
  readonly profile = input.required<DemoProfile>();
  readonly logoutRequested = output<void>();
  readonly workshop = inject(DemoWorkshopService);
  readonly invoiceService = inject(DemoInvoiceService);
  readonly agreementService = inject(DemoAgreementService);
  readonly vehicleService = inject(DemoVehicleService);
  readonly auth = inject(DemoAuthService);
  readonly adminState=inject(DemoAdminState);
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  readonly mobileMenuOpen = signal(false);
  readonly modules = computed(() => MODULES.filter(m => m.id !== 'administracion' || this.profile().id === 'admin'));
  readonly requestedModule = computed(() => this.params().get('modulo') ?? 'dashboard');
  readonly activeModule = computed(() => this.modules().find(m => m.id === this.requestedModule()) ?? MODULES[0]);
  readonly unavailable = computed(() => this.activeModule().id !== this.requestedModule());
}
