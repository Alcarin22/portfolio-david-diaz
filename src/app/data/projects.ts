export type ProjectVisual = 'workshop' | 'gt7' | 'private' | 'preciatlas';

export type ProjectKey = 'workshop' | 'preciatlas' | 'gt7-daily-bot' | 'private-simracing';

export interface ProjectItem {
  key: ProjectKey;
  type: string;
  role: string;
  availability: string;
  repositoryUrl?: string;
  demoUrl?: string;
  title: string;
  status: string;
  description: string;
  technologies: string[];
  detailUrl: string;
  featured: boolean;
  visual: ProjectVisual;
  actionLabel: string;
  origin?: string;
  tagline?: string;
}

// El proyecto destacado ocupa la sección principal; el resto se muestra en "Otros proyectos".
export const PROJECTS: ProjectItem[] = [
  {
    key: 'workshop',
    title: 'Gestión Taller GTA V RP',
    type: 'Aplicación de gestión · Proyecto personal',
    role: 'Desarrollo Full Stack',
    availability: 'Aplicación de acceso interno',
    repositoryUrl: 'https://github.com/Alcarin22/LSCCentral.OryzonRP',
    status: 'Uso interno',
    description:
      'Aplicación Full Stack para centralizar la gestión interna de un taller de GTA Roleplay: facturación, empleados, fichajes, primas, convenios, vehículos y administración.',
    technologies: ['Angular', 'TypeScript', 'Tailwind CSS', 'Java', 'Spring Boot', 'MySQL', 'Discord OAuth2'],
    detailUrl: '/proyectos/fivem-gestion-taller',
    demoUrl: '/demo/fivem-gestion-taller',
    featured: true,
    visual: 'workshop',
    actionLabel: 'Ver caso de estudio',
  },
  {
    key: 'preciatlas',
    title: 'PreciAtlas',
    type: 'Proyecto académico y personal',
    role: 'Diseño y desarrollo Full Stack',
    availability: 'Sin demo pública por el momento',
    status: 'En desarrollo',
    origin: 'Proyecto final · CFGS DAW',
    tagline: 'Compara precios. Compra mejor.',
    description:
      'Plataforma de comparación y seguimiento de precios de videojuegos y componentes informáticos, nacida como proyecto final del Ciclo Formativo de Grado Superior en Desarrollo de Aplicaciones Web.',
    technologies: ['Angular', 'TypeScript', 'Tailwind CSS', 'Java', 'Spring Boot', 'MySQL'],
    detailUrl: '/proyectos/preciatlas',
    featured: false,
    visual: 'preciatlas',
    actionLabel: 'Ver caso de estudio',
  },
  {
    key: 'gt7-daily-bot',
    title: 'GT7 Daily Bot',
    type: 'Automatización · Proyecto personal',
    role: 'Desarrollo e integración de servicios',
    availability: 'Repositorio público',
    repositoryUrl: 'https://github.com/Alcarin22/gt7-daily-bot',
    status: 'En desarrollo',
    description:
      'Bot de Discord que recopila, procesa y publica automáticamente información sobre las Carreras Diarias de Gran Turismo 7.',
    technologies: ['Node.js', 'JavaScript', 'Discord.js'],
    detailUrl: '/proyectos/gt7-daily-bot',
    featured: false,
    visual: 'gt7',
    actionLabel: 'Ver caso de estudio',
  },
  {
    key: 'private-simracing',
    title: 'Simracing Management',
    type: 'Proyecto personal',
    role: 'Desarrollo Full Stack',
    availability: 'Detalles técnicos reservados',
    status: 'Proyecto privado · En desarrollo',
    description:
      'Proyecto personal Full Stack relacionado con el simracing. Sus funcionalidades y detalles técnicos se mantienen privados hasta su presentación pública.',
    technologies: [],
    detailUrl: '/proyectos/proyecto-simracing',
    featured: false,
    visual: 'private',
    actionLabel: 'Información general',
  },
];
