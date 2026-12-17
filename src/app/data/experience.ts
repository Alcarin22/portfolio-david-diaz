export interface TimelineItem {
  id: string;
  date: string;
  title: string;
  subtitle: string;
  points: string[];
  focus?: string[];
  link?: { label: string; route: string };
}

export const EXPERIENCE_ITEMS: TimelineItem[] = [
  {
    id: 'tecnico-tic',
    date: 'Febrero 2025 – Agosto 2026',
    title: 'Técnico TIC',
    subtitle: 'Agencia de Transformación Digital de Castilla-La Mancha',
    points: [
      'Gestión de subidas y despliegues de aplicaciones en los diferentes entornos.',
      'Responsable del área de Formación en Centros de Trabajo (FCT) del portal EducamosCLM.',
    ],
    focus: ['Despliegues y entornos', 'EducamosCLM', 'Formación en Centros de Trabajo'],
  },
  {
    id: 'accenture',
    date: 'Febrero 2019 – Febrero 2023',
    title: 'Desarrollador de Aplicaciones Asociado',
    subtitle: 'Accenture',
    points: [
      'Desarrollo de aplicaciones empresariales y funcionalidades sobre Salesforce CRM.',
    ],
    focus: ['Salesforce CRM', 'Desarrollo de aplicaciones'],
  },
  {
    id: 'practicas-rfmsoft',
    date: 'Marzo 2015 – Junio 2015',
    title: 'Técnico informático (prácticas)',
    subtitle: 'RFMSoft.bat',
    points: [
      'Prácticas formativas del Ciclo Formativo de Grado Medio en Sistemas Microinformáticos y Redes.',
    ],
  },
];
