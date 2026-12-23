import {
  Component,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { DemoAdminApi, EmpleadoAdmin, RangoAdmin, VehiculoAdmin, VehiculoAdminRequest, AdminPrima } from '../../services/demo-admin-api.service';
import { RendimientoComponent } from './rendimiento.component';
import { RangosComponent } from './rangos.component';
import { ItemsAdminComponent } from './items-admin.component';

type AdminTab = 'empleados' | 'primas' | 'rangos' | 'vehiculos' | 'rendimiento' | 'items';

@Component({
  selector: 'app-workshop-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RangosComponent, RendimientoComponent, ItemsAdminComponent],
  templateUrl: './administracion.component.html',
  styleUrls: ['./administracion.component.css','./administracion-detail.css','./administracion-responsive.css']
})
export class AdministracionComponent implements OnInit {
  activeTab: AdminTab = 'empleados';

  empleados: EmpleadoAdmin[] = [];
  rangos: RangoAdmin[] = [];

  primas: AdminPrima[] = [];
  semanaSeleccionada = 0;
  get semanaTexto(){return this.primas[0]?.semana??(this.semanaSeleccionada===0?'Semana actual':'Hace '+this.semanaSeleccionada+' semana(s)');}
  get maxOffset(){return this.adminService.maxOffset();}

  vehiculos: VehiculoAdmin[] = [];
  mostrarVehiculosInactivos = false;
  readonly failedImages=new Set<number>();
  loadingVehiculos = false;
  errorVehiculos = '';

  editandoVehiculoId: number | null = null;
  mostrarFormularioNuevoVehiculo = false;

  vehiculoForm: VehiculoAdminRequest = this.getVehiculoFormVacio();

  categoriasVehiculos: string[] = [
    'Compacto',
    'Coupé',
    'Deportivo Clásico',
    'Deportivo',
    'Moto',
    'Muscle',
    'Sedán',
    'Superdeportivo',
    'SUV',
    'Todoterreno',
    'Van'
  ];

  mostrarInactivos = false;

  loading = false;
  loadingPrimas = false;
  error = '';
  errorPrimas = '';

  empleadoAbiertoId: number | null = null;
  sincronizandoRangos = new Set<number>();

  constructor(
    readonly adminService: DemoAdminApi
  ) {}

  ngOnInit(): void {
    if (!this.puedeAcceder()) {
      this.error = 'No tienes permisos para acceder a administración.';
      return;
    }

    this.cargarDatos();
    this.cargarVehiculos();
  }

  puedeAcceder(): boolean {

    return this.adminService.state.canManage();
  }

  setTab(tab: AdminTab): void {
    this.activeTab = tab;
    if(tab==='empleados')this.cargarDatos();
    if(tab==='vehiculos')this.cancelarEdicionVehiculo();

    if (tab === 'primas') {
      this.cargarPrimas();
    }

    if (tab === 'vehiculos') {
      this.cargarVehiculos();
    }
  }

  cargarDatos(): void {
    {
      this.loading = true;
      this.error = '';
      
    }

    this.adminService.listarRangos().subscribe({
      next: (rangos) => {
        this.rangos = rangos ?? [];

        this.adminService.listarEmpleados().subscribe({
          next: (empleados) => {
            {
              this.empleados = (empleados ?? []).sort((a, b) => {
                if (a.activo !== b.activo) return a.activo ? -1 : 1;
                return a.nombre.localeCompare(b.nombre);
              });

              this.loading = false;
              this.error = '';
              
            }
          },
          error: (error) => {
            console.error('Error cargando empleados:', error);

            {
              this.error = 'No se pudieron cargar los empleados.';
              this.loading = false;
              
            }
          }
        });
      },
      error: (error) => {
        console.error('Error cargando rangos:', error);

        {
          this.error = 'No se pudieron cargar los rangos.';
          this.loading = false;
          
        }
      }
    });
  }

  cargarPrimas(): void {
    {
      this.loadingPrimas = true;
      this.errorPrimas = '';
      
    }

    this.adminService.listarPrimas(this.semanaSeleccionada).subscribe({
      next: (data) => {
        {
          this.primas = data ?? [];


          this.loadingPrimas = false;
          this.errorPrimas = '';
          
        }
      },
      error: (error) => {
        console.error('Error cargando primas:', error);

        {
          this.primas = [];
          this.errorPrimas = 'No se pudieron cargar las primas.';
          this.loadingPrimas = false;
          
        }
      }
    });
  }

  setSemanaActualPrimas(): void {
    this.semanaSeleccionada = 0;
    this.cargarPrimas();
  }

  setSemanaAnteriorPrimas(): void {
    const semanaBase = this.semanaSeleccionada ?? 0;
    this.semanaSeleccionada = Math.min(this.maxOffset, semanaBase + 1);
    this.cargarPrimas();
  }

  setSemanaSiguientePrimas(): void {
    const semanaBase = this.semanaSeleccionada ?? 0;
    this.semanaSeleccionada = Math.max(0,semanaBase - 1);
    this.cargarPrimas();
  }

  togglePagada(prima: AdminPrima): void {
    const nuevaPagada = !prima.pagada;
    const accion = nuevaPagada ? 'marcar como pagada' : 'marcar como pendiente';

    const confirmar = confirm(
      `¿Quieres ${accion} la prima de "${prima.nombreEmpleado}"?`
    );

    if (!confirmar) return;

    this.adminService.actualizarPagada(prima.id, nuevaPagada,this.semanaSeleccionada).subscribe({
      next: (actualizada) => {
        {
          this.primas = this.primas.map(p =>
            p.id === actualizada.id ? actualizada : p
          );

          
        }
      },
      error: (error) => {
        console.error('Error actualizando estado de prima:', error);
        alert(
          error?.error?.message ||
          error?.error?.error ||
          'No se pudo actualizar el estado de la prima.'
        );
      }
    });
  }

  toggleEmpleado(empleado: EmpleadoAdmin): void {
    this.empleadoAbiertoId = this.empleadoAbiertoId === empleado.id ? null : empleado.id;
  }

  isEmpleadoAbierto(empleado: EmpleadoAdmin): boolean {
    return this.empleadoAbiertoId === empleado.id;
  }

  cambiarRango(empleado: EmpleadoAdmin, evento: Event): void {
    const selector = evento.target as HTMLSelectElement;
    const rangoId = Number(selector.value);

    // Mantener el valor confirmado hasta recibir la respuesta del backend.
    selector.value = String(empleado.rangoId);
    if (empleado.profileId==='admin' || !rangoId || rangoId === empleado.rangoId || !empleado.activo ||
        this.sincronizandoRangos.has(empleado.id)) return;

    const rango = this.rangos.find(r => r.id === rangoId);
    const confirmar = confirm(
      `¿Cambiar el rango de "${empleado.nombre}" a "${rango?.nombre ?? 'nuevo rango'}"? El cambio de rol de Discord se simula localmente.`
    );
    if (!confirmar) return;

    this.sincronizandoRangos.add(empleado.id);
    this.adminService.actualizarEmpleado(empleado.id, {
      rangoId,
      activo: null
    }).subscribe({
      next: (actualizado) => {
        {
          this.sincronizandoRangos.delete(empleado.id);
          this.actualizarEmpleadoEnLista(actualizado);
        }
      },
      error: (error) => {
        {
          this.sincronizandoRangos.delete(empleado.id);
          selector.value = String(empleado.rangoId);
          
        }
        alert(error?.error?.message || 'No se pudo confirmar el cambio de rango. Revisa los datos antes de volver a intentarlo.');
      }
    });
  }

  esRangoSeguridadEmpleado(empleado: EmpleadoAdmin): boolean {
    const rango = empleado.rangoNombre?.trim().toLowerCase() ?? '';
    return rango === 'seguridad' || rango === 'jefe de seguridad';
  }

  togglePermisoSeguridad(empleado: EmpleadoAdmin, permitido: boolean): void {
    this.adminService.actualizarEmpleado(empleado.id, {
      rangoId: null,
      activo: null,
      puedeTrabajarComoSeguridad: permitido
    }).subscribe({
      next: (actualizado) => {
        this.actualizarEmpleadoEnLista(actualizado);
      },
      error: (error) => {
        console.error('Error actualizando permiso de seguridad:', error);
        alert('No se pudo actualizar el permiso para trabajar como seguridad.');
      }
    });
  }

  togglePermisoTasar(empleado: EmpleadoAdmin, permitido: boolean): void {
    this.adminService.actualizarEmpleado(empleado.id, {
      rangoId: null,
      activo: null,
      puedeTasar: permitido
    }).subscribe({
      next: (actualizado) => this.actualizarEmpleadoEnLista(actualizado),
      error: (error) => {
        console.error('Error actualizando permiso de tasaciones:', error);
        alert('No se pudo actualizar el permiso para tasar.');
      }
    });
  }

  guardarFechasEmpleado(empleado: EmpleadoAdmin): void {
    this.adminService.actualizarFechasEmpleado(
      empleado.id,
      empleado.fechaContratacion || null,
      empleado.fechaUltimoAscenso || null
    ).subscribe({
      next: (actualizado) => {
        this.actualizarEmpleadoEnLista(actualizado);
      },
      error: (error) => {
        console.error('Error actualizando fechas del empleado:', error);
        alert(error?.error?.message || 'No se pudieron guardar las fechas del empleado.');
        this.cargarDatos();
      }
    });
  }

  claseAscenso(empleado: EmpleadoAdmin): string {
    if (empleado.estadoAscenso === 'ASCENSO_PENDIENTE') return 'promotion-due';
    if (empleado.estadoAscenso === 'REQUISITOS_CUMPLIDOS') return 'promotion-ready';
    return '';
  }

  textoAscenso(empleado: EmpleadoAdmin): string {
    if (empleado.estadoAscenso === 'ASCENSO_PENDIENTE') {
      return `Hay que ascenderlo a ${empleado.siguienteRango ?? 'su siguiente rango'}`;
    }
    if (empleado.estadoAscenso === 'REQUISITOS_CUMPLIDOS') {
      return `Ha cumplido los requisitos para ascender a ${empleado.siguienteRango ?? 'su siguiente rango'}`;
    }
    return '';
  }

  toggleActivo(empleado: EmpleadoAdmin): void {
    if(empleado.profileId==='admin')return;
    const nuevoEstado = !empleado.activo;
    const accion = nuevoEstado ? 'reactivar' : 'despedir/desactivar';

    const confirmar = confirm(
      `¿Seguro que quieres ${accion} a "${empleado.nombre}"?`
    );

    if (!confirmar) return;

    this.adminService.actualizarEmpleado(empleado.id, {
      rangoId: null,
      activo: nuevoEstado
    }).subscribe({
      next: (actualizado) => {
        this.actualizarEmpleadoEnLista(actualizado);
      },
      error: (error) => {
        console.error('Error actualizando estado:', error);
        alert('No se pudo actualizar el estado del empleado.');
      }
    });
  }

  cargarVehiculos(): void {
    {
      this.loadingVehiculos = true;
      this.errorVehiculos = '';
      
    }

    this.adminService.listarVehiculos().subscribe({
      next: (vehiculos) => {
        {
          this.categoriasVehiculos=[...new Set([...this.categoriasVehiculos,...vehiculos.map(v=>v.categoria)])].sort();
          this.vehiculos = (vehiculos ?? []).sort((a, b) => {
            if (a.activo !== b.activo) return a.activo ? -1 : 1;

            const marcaCompare = a.marca.localeCompare(b.marca);
            if (marcaCompare !== 0) return marcaCompare;

            return a.modelo.localeCompare(b.modelo);
          });

          this.loadingVehiculos = false;
          this.errorVehiculos = '';
          
        }
      },
      error: (error) => {
        console.error('Error cargando vehículos:', error);

        {
          this.vehiculos = [];
          this.errorVehiculos = 'No se pudieron cargar los vehículos.';
          this.loadingVehiculos = false;
          
        }
      }
    });
  }

  mostrarNuevoVehiculo(): void {
    this.editandoVehiculoId = null;
    this.vehiculoForm = this.getVehiculoFormVacio();
    this.mostrarFormularioNuevoVehiculo = true;
  }

  guardarVehiculo(): void {
    const payload: VehiculoAdminRequest = {
      marca: this.vehiculoForm.marca?.trim() ?? '',
      modelo: this.vehiculoForm.modelo?.trim() ?? '',
      categoria: this.vehiculoForm.categoria?.trim() ?? '',
      precio: Number(this.vehiculoForm.precio ?? 0),
      imagenUrl: this.normalizarTextoOpcional(this.vehiculoForm.imagenUrl),
      activo: this.vehiculoForm.activo
    };

    if (!payload.marca) {
      alert('La marca es obligatoria.');
      return;
    }

    if (!payload.modelo) {
      alert('El modelo es obligatorio.');
      return;
    }

    if (!payload.categoria) {
      alert('La categoría es obligatoria.');
      return;
    }

    if (payload.precio < 0) {
      alert('El precio no puede ser negativo.');
      return;
    }

    const request$ = this.editandoVehiculoId
      ? this.adminService.actualizarVehiculo(this.editandoVehiculoId, payload)
      : this.adminService.crearVehiculo(payload);

    request$.subscribe({
      next: () => {
        this.cancelarEdicionVehiculo();
        this.cargarVehiculos();
      },
      error: (error) => {
        console.error('Error guardando vehículo:', error);
        alert(
          error?.error?.message ||
          error?.error?.error ||
          'No se pudo guardar el vehículo.'
        );
      }
    });
  }

  editarVehiculo(vehiculo: VehiculoAdmin): void {
    this.mostrarFormularioNuevoVehiculo = false;
    this.editandoVehiculoId = vehiculo.id;

    this.vehiculoForm = {
      marca: vehiculo.marca,
      modelo: vehiculo.modelo,
      categoria: vehiculo.categoria,
      precio: vehiculo.precio,
      imagenUrl: vehiculo.imagenUrl,
      activo: vehiculo.activo
    };
  }

  cancelarEdicionVehiculo(): void {
    this.editandoVehiculoId = null;
    this.mostrarFormularioNuevoVehiculo = false;
    this.failedImages.clear();
    this.vehiculoForm = this.getVehiculoFormVacio();
  }

  toggleActivoVehiculo(vehiculo: VehiculoAdmin): void {
    const nuevoEstado = !vehiculo.activo;
    const accion = nuevoEstado ? 'reactivar' : 'desactivar';

    const confirmar = confirm(
      `¿Seguro que quieres ${accion} el vehículo "${vehiculo.marca} ${vehiculo.modelo}"?`
    );

    if (!confirmar) return;

    this.adminService.cambiarEstadoVehiculo(vehiculo.id, nuevoEstado).subscribe({
      next: (actualizado) => {
        {
          this.vehiculos = this.vehiculos.map(v =>
            v.id === actualizado.id ? actualizado : v
          );

          this.vehiculos = [...this.vehiculos].sort((a, b) => {
            if (a.activo !== b.activo) return a.activo ? -1 : 1;

            const marcaCompare = a.marca.localeCompare(b.marca);
            if (marcaCompare !== 0) return marcaCompare;

            return a.modelo.localeCompare(b.modelo);
          });

          
        }
      },
      error: (error) => {
        console.error('Error cambiando estado de vehículo:', error);
        alert('No se pudo cambiar el estado del vehículo.');
      }
    });
  }

  get empleadosFiltrados(): EmpleadoAdmin[] {
    if (this.mostrarInactivos) return this.empleados;
    return this.empleados.filter(e => e.activo);
  }

  get vehiculosFiltrados(): VehiculoAdmin[] {
    if (this.mostrarVehiculosInactivos) return this.vehiculos;
    return this.vehiculos.filter(v => v.activo);
  }

  get totalEmpleados(): number {
    return this.empleados.length;
  }

  get empleadosActivos(): number {
    return this.empleados.filter(e => e.activo).length;
  }

  get empleadosInactivos(): number {
    return this.empleados.filter(e => !e.activo).length;
  }

  get rangoMaximo(): number {
    return this.empleados.length
      ? Math.max(...this.empleados.map(e => e.rangoNivel ?? 0))
      : 0;
  }

  get totalPrimas(): number {
    return this.primas.length;
  }

  get primasPagadas(): number {
    return this.primas.filter(p => p.pagada).length;
  }

  get primasPendientes(): number {
    return this.primas.filter(p => !p.pagada).length;
  }

  get totalAPagar(): number {
    return this.primas
      .filter(p => !p.pagada)
      .reduce((acc, p) => acc + Number(p.total || 0), 0);
  }

  get totalPagado(): number {
    return this.primas
      .filter(p => p.pagada)
      .reduce((acc, p) => acc + Number(p.total || 0), 0);
  }

  get totalVehiculos(): number {
    return this.vehiculos.length;
  }

  get vehiculosActivos(): number {
    return this.vehiculos.filter(v => v.activo).length;
  }

  get vehiculosInactivos(): number {
    return this.vehiculos.filter(v => !v.activo).length;
  }

  formatearFecha(value: string | null): Date | null {
    if (!value) return null;
    return new Date(value);
  }

  formatearHoras(valor: number | string | null | undefined): string {
    if (valor === null || valor === undefined) return '0:00';

    const horasDecimal = Number(valor);

    if (Number.isNaN(horasDecimal)) return '0:00';

    const totalMinutos=Math.round(horasDecimal*60);
    const horas=Math.floor(totalMinutos/60);
    const minutos=totalMinutos%60;

    return `${horas}:${String(minutos).padStart(2, '0')}`;
  }

  private actualizarEmpleadoEnLista(actualizado: EmpleadoAdmin): void {
    {
      this.empleados = this.empleados.map(e =>
        e.id === actualizado.id ? actualizado : e
      );

      this.empleados = [...this.empleados].sort((a, b) => {
        if (a.activo !== b.activo) return a.activo ? -1 : 1;
        return a.nombre.localeCompare(b.nombre);
      });

      
    }
  }

  private getVehiculoFormVacio(): VehiculoAdminRequest {
    return {
      marca: '',
      modelo: '',
      categoria: '',
      precio: 0,
      imagenUrl: null,
      activo: true
    };
  }

  private normalizarTextoOpcional(value: string | null | undefined): string | null {
    if (!value) return null;

    const limpio = value.trim();

    return limpio.length ? limpio : null;
  }
}
