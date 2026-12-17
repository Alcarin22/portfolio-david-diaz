import { TimelineItem } from './experience';

export const EDUCATION_ITEMS: TimelineItem[] = [
  {
    id: 'daw',
    date: '2016 – 2018',
    title: 'Ciclo Formativo de Grado Superior en Desarrollo de Aplicaciones Web (DAW)',
    subtitle: 'IES Azarquiel · Toledo',
    points: [
      'PreciAtlas nace como proyecto final del ciclo formativo y continúa evolucionando como desarrollo propio.',
    ],
    focus: ['Desarrollo web', 'Bases de datos', 'Aplicaciones Full Stack'],
    link: { label: 'Conocer PreciAtlas', route: '/proyectos/preciatlas' },
  },
  {
    id: 'smr',
    date: '2010 – 2015',
    title: 'Ciclo Formativo de Grado Medio en Sistemas Microinformáticos y Redes (SMR)',
    subtitle: 'IES Julio Verne · Bargas, Toledo',
    points: [
      'Prácticas formativas como técnico informático en RFMSoft.bat, de marzo a junio de 2015.',
    ],
  },
  {
    id: 'aprendizaje',
    date: 'Actualidad',
    title: 'Desarrollo web Full Stack',
    subtitle: 'Aprendizaje continuo',
    points: [
      'Profundización en Angular, TypeScript, Java, Spring Boot, APIs REST y MySQL.',
      'Aplicación de los conocimientos a proyectos propios y mejora de aplicaciones existentes.',
    ],
  },
];

export const LANGUAGES = [
  { name: 'Español', level: 'Nativo' },
  { name: 'Inglés', level: 'Intermedio' },
] as const;
