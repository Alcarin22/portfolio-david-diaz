import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { DEMO_PROFILES, DemoProfile, DemoProfileId, findDemoProfile } from '../models/demo-profile';

// Solo se almacena el identificador de un perfil ficticio. No hay tokens, correo,
// contraseñas, conexión con Discord ni autorización real de recursos protegidos.
export const DEMO_SESSION_KEY = 'portfolio.demo.gestion-taller.session.v1';

@Injectable({ providedIn: 'root' })
export class DemoAuthService {
  private readonly document = inject(DOCUMENT);
  private readonly current = signal<DemoProfile | null>(null);
  private readonly persistedState = signal(false);
  readonly profile = this.current.asReadonly();
  readonly persisted = this.persistedState.asReadonly();
  readonly profiles = DEMO_PROFILES;

  constructor() {
    this.restore();
  }

  private restore(): void {
    try {
      const storage = this.document.defaultView?.localStorage;
      const id = storage?.getItem(DEMO_SESSION_KEY);
      const profile = findDemoProfile(id);
      this.current.set(profile);
      this.persistedState.set(profile !== null);
      if (id !== null && id !== undefined && !profile) {
        storage?.removeItem(DEMO_SESSION_KEY);
      }
    } catch {
      // Si el navegador bloquea localStorage, la demo puede usarse en memoria.
      this.current.set(null);
      this.persistedState.set(false);
    }
  }

  authorize(profileId: DemoProfileId): boolean {
    const profile = findDemoProfile(profileId);
    if (!profile) return false;

    this.current.set(profile);
    this.persistedState.set(false);

    try {
      const storage = this.document.defaultView?.localStorage;
      if (storage) {
        storage.setItem(DEMO_SESSION_KEY, profile.id);
        this.persistedState.set(true);
      }
    } catch {
      // La sesión actual sigue siendo utilizable, pero no se recuperará con F5.
    }
    return true;
  }

  logout(): boolean {
    this.current.set(null);
    this.persistedState.set(false);
    try {
      this.document.defaultView?.localStorage.removeItem(DEMO_SESSION_KEY);
      return true;
    } catch {
      // Se cierra la sesión en memoria aunque el navegador impida borrar el almacenamiento.
      return false;
    }
  }
}
