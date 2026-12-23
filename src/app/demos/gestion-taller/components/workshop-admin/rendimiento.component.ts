import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DemoAdminState } from '../../services/demo-admin-state.service';
import { PerformanceConfig as Configuracion, validPerformance, performanceScore, performanceLevel } from '../../models/demo-admin';
@Component({selector: 'app-demo-rendimiento', standalone: true, imports: [CommonModule, FormsModule],
  templateUrl: './rendimiento.component.html', styleUrls: ['./administracion.component.css','./administracion-detail.css','./administracion-responsive.css', './rendimiento.component.css']})
export class RendimientoComponent implements OnInit {
  datos: Configuracion | null = null;
  guardada: Configuracion | null = null;
  ocupado = false;
  error = '';
  mensaje = '';
  ejemplo = { horas: 12, servicios: 15, facturacion: 44000, constancia: 100 };
  constructor(private state: DemoAdminState) {}
  ngOnInit(): void { this.cargar(); }
  cargar(): void {
    this.ocupado = true; this.error = ''; this.mensaje = '';
    this.recibir(this.state.performance());
  }
  private recibir(d: Configuracion): void {
    this.guardada = {...d}; this.datos = {...d}; this.ocupado = false;
  }
  private fallo(mensaje: string): void { this.error = mensaje; this.ocupado = false; }
  get sumaPesos(): number { const d = this.datos; return d ? d.pesoProductividad + d.pesoFacturacion + d.pesoConstancia : 0; }
  get valido(): boolean {
    const d = this.datos;
    if (!d) return false;
    return validPerformance(d);
  }
  get modificado(): boolean { return JSON.stringify(this.datos) !== JSON.stringify(this.guardada); }
  guardar(): void {
    if (!this.valido || !this.datos || this.ocupado || !this.modificado) return;
    if (!confirm('¿Aplicar estos criterios a todos los empleados de Mecánica? Se recalculará su rendimiento al consultar el Dashboard.')) return;
    this.ocupado = true; this.error = ''; this.mensaje = '';
    const r=this.state.savePerformance(this.datos);
    if(r.ok){this.mensaje='Configuración guardada correctamente.';this.recibir(r.value);}else this.fallo(r.error);

  }
  deshacer(): void { if (this.guardada) this.datos = {...this.guardada}; this.error = ''; this.mensaje = ''; }
  get simulacionValida(): boolean {
    const e = this.ejemplo;
    return Number.isFinite(e.horas) && e.horas >= 0 && Number.isInteger(e.servicios) && e.servicios >= 0
      && Number.isFinite(e.facturacion) && e.facturacion >= 0 && Number.isFinite(e.constancia) && e.constancia >= 0 && e.constancia <= 100;
  }
  get puntos(): number | null {
    const d = this.datos, e = this.ejemplo;
    if (!d || !this.valido || !this.simulacionValida || e.horas < d.minimoHoras) return null;
    return performanceScore(d,e.horas,e.servicios,e.facturacion,e.constancia);
  }
  get nivel(): string {
    const d = this.datos, p = this.puntos;
    if (!d || !this.valido || !this.simulacionValida) return 'Datos inválidos';
    if (p === null) return this.ejemplo.horas === 0 && this.ejemplo.servicios === 0 ? 'Sin actividad' : 'Sin datos suficientes';
    return performanceLevel(d,p);
  }
}
