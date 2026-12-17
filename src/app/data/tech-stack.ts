export interface TechGroup {
  title: string;
  description: string;
  technologies: string[];
  examples: { label: string; route: string; fragment?: string }[];
}

// Tecnologías con experiencia o uso en proyectos. El componente TechBadge
// proporciona los logos locales y una única paleta en todo el portfolio.
export const TECH_GROUPS: TechGroup[] = [
  {
    title: 'Frontend',
    description: 'Desarrollo de interfaces web, componentes reutilizables y experiencias adaptables.',
    technologies: ['Angular', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS'],
    examples: [
      { label: 'Gestión Taller', route: '/proyectos/fivem-gestion-taller' },
      { label: 'PreciAtlas (en desarrollo)', route: '/proyectos/preciatlas' },
    ],
  },
  {
    title: 'Backend, APIs y datos',
    description: 'Lógica de negocio, servicios REST y persistencia de información en bases de datos relacionales.',
    technologies: ['Java', 'Spring Boot', 'REST API', 'MySQL'],
    examples: [
      { label: 'Gestión Taller', route: '/proyectos/fivem-gestion-taller' },
      { label: 'PreciAtlas (en desarrollo)', route: '/proyectos/preciatlas' },
    ],
  },
  {
    title: 'Automatización e integraciones',
    description: 'Automatización de tareas, conexión con servicios externos y autenticación mediante OAuth2.',
    technologies: ['Node.js', 'Discord.js', 'Discord OAuth2'],
    examples: [
      { label: 'GT7 Daily Bot', route: '/proyectos/gt7-daily-bot' },
      { label: 'Gestión Taller', route: '/proyectos/fivem-gestion-taller' },
    ],
  },
  {
    title: 'Herramientas y entornos empresariales',
    description: 'Control de versiones, gestión del código fuente y experiencia profesional desarrollando sobre Salesforce CRM.',
    technologies: ['Git', 'GitHub', 'Salesforce'],
    examples: [
      { label: 'Proyectos publicados', route: '/', fragment: 'proyectos' },
      { label: 'Experiencia en Salesforce', route: '/', fragment: 'experiencia' },
    ],
  },
];
