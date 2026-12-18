export type DemoProfileId = 'admin' | 'manager' | 'employee';

export interface DemoProfile {
  readonly id: DemoProfileId;
  readonly username: string;
  readonly role: string;
  readonly description: string;
  readonly initials: string;
}

export const DEMO_PROFILES: readonly DemoProfile[] = [
  {
    id: 'admin',
    username: 'demo.admin',
    role: 'Administrador',
    description: 'Perfil de administración del taller.',
    initials: 'AD',
  },
  {
    id: 'manager',
    username: 'demo.encargado',
    role: 'Encargado',
    description: 'Perfil de supervisión de la actividad.',
    initials: 'EN',
  },
  {
    id: 'employee',
    username: 'demo.empleado',
    role: 'Empleado',
    description: 'Perfil de trabajo y operaciones individuales.',
    initials: 'EM',
  },
];

export function findDemoProfile(id: unknown): DemoProfile | null {
  return DEMO_PROFILES.find(profile => profile.id === id) ?? null;
}
