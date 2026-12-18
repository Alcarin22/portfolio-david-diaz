import { ProjectKey } from './projects';

interface ArchitectureNode {
  label: string;
  name: string;
  description: string;
}

interface TechnicalDecision {
  title: string;
  description: string;
}

export interface CaseStudy {
  context: string;
  solution: string;
  contribution: string;
  featuresTitle: string;
  features: string[];
  architectureTitle: string;
  architecture: ArchitectureNode[];
  architectureNote: string;
  decisions: TechnicalDecision[];
  outcomeTitle: string;
  outcome: string;
  nextSteps?: string[];
}

// La información pública se distingue de lo previsto. El proyecto privado no
// tiene caso de estudio técnico ni datos de implementación en el portfolio.
export const CASE_STUDIES: Partial<Record<ProjectKey, CaseStudy>> = {
  workshop: {
    context: 'La actividad diaria de un taller en una comunidad de GTA Roleplay exige coordinar empleados, facturación, tiempos de trabajo, servicios y documentación. La aplicación nace para reunir estas tareas y evitar una gestión dispersa.',
    solution: 'Una aplicación web de gestión interna que unifica los flujos de facturación, control de empleados y administración, con un acceso vinculado a la identidad de Discord.',
    contribution: 'Desarrollo de la interfaz, la lógica de negocio, la API REST y la persistencia relacional; integración de la autenticación y de los permisos de acceso.',
    featuresTitle: 'Funcionalidades de la aplicación',
    features: [
      'Creación de facturas individuales y por lotes, e historial con filtros y paginación.',
      'Gestión de empleados, rangos y permisos.',
      'Registro de fichajes y tiempo trabajado.',
      'Gestión de primas semanales, convenios y tasaciones.',
      'Consulta de precios, servicios, vehículos y documentación interna.',
      'Autenticación mediante Discord OAuth2.',
    ],
    architectureTitle: 'Arquitectura de la aplicación',
    architecture: [
      { label: 'Frontend', name: 'Angular', description: 'Interfaz de gestión con TypeScript y Tailwind CSS.' },
      { label: 'Backend', name: 'Spring Boot', description: 'API REST, reglas de negocio y autorización.' },
      { label: 'Datos', name: 'MySQL', description: 'Persistencia relacional de facturas, empleados y registros.' },
    ],
    architectureNote: 'Discord OAuth2 proporciona la autenticación. Las sesiones protegidas utilizan JWT y el backend vuelve a validar los permisos mediante Spring Security.',
    decisions: [
      { title: 'Separación de responsabilidades', description: 'La interfaz consume la API REST. La lógica de negocio y la validación de las operaciones sensibles se mantienen en el backend.' },
      { title: 'Identidad y permisos', description: 'Discord OAuth2 permite vincular el acceso a la identidad de la comunidad; la autorización se valida en el servidor, no únicamente en la interfaz.' },
      { title: 'Gestión de información relacionada', description: 'El modelo relacional facilita vincular facturas, empleados, rangos, fichajes y los demás registros de gestión.' },
      { title: 'Evolución y consulta de registros', description: 'Los filtros y la paginación ayudan a consultar los históricos sin mostrar todos los registros en una única vista.' },
    ],
    outcomeTitle: 'Resultado y acceso',
    outcome: 'El proyecto reúne varios procesos de gestión en una misma aplicación destinada al uso interno de la comunidad. Su código fuente es público en GitHub. La demo pública dispone de un acceso simulado; los módulos de gestión se incorporarán progresivamente. No se muestran datos operativos reales del taller.',
  },
  preciatlas: {
    context: 'PreciAtlas nace como proyecto final del Ciclo Formativo de Grado Superior en Desarrollo de Aplicaciones Web (DAW). Comparar un mismo producto entre distintos comercios obliga a consultar precios dispersos y dificulta identificar ofertas reales respecto a las variaciones habituales.',
    solution: 'Una plataforma Full Stack de comparación y seguimiento de precios para videojuegos y componentes informáticos, con un catálogo común, ofertas e historial de precios. El proyecto académico continúa evolucionando como desarrollo propio.',
    contribution: 'Diseño del alcance, de la interfaz y del modelo de datos; planteamiento de los servicios backend y de la integración con fuentes externas de precios.',
    featuresTitle: 'Funcionalidades previstas',
    features: [
      'Catálogo de videojuegos y componentes informáticos.',
      'Comparación de ofertas de distintos comercios.',
      'Historial de precios para consultar su evolución.',
      'Filtros por categoría y estado de producto.',
      'Interfaz adaptable con modo claro y oscuro.',
    ],
    architectureTitle: 'Arquitectura prevista',
    architecture: [
      { label: 'Frontend', name: 'Angular', description: 'Catálogo e interfaz de comparación con TypeScript y Tailwind CSS.' },
      { label: 'Backend', name: 'Spring Boot', description: 'Servicios Java para catálogo, ofertas y lógica de comparación.' },
      { label: 'Datos', name: 'MySQL', description: 'Productos, ofertas e históricos de precios.' },
    ],
    architectureNote: 'La arquitectura contempla integraciones autorizadas con comercios para obtener la información de precios. Los elementos del esquema representan el diseño previsto, no una versión final operativa.',
    decisions: [
      { title: 'Un catálogo común', description: 'El diseño separa la identidad del producto de las ofertas de cada comercio para poder comparar referencias equivalentes.' },
      { title: 'Historial frente a precio puntual', description: 'El alcance incluye guardar precios a lo largo del tiempo para ayudar a valorar las variaciones, además de la comparación actual.' },
      { title: 'Integraciones autorizadas', description: 'Las fuentes externas deben permitir la obtención de precios. Su selección y validación forman parte del desarrollo.' },
      { title: 'Interfaz orientada a la consulta', description: 'Se plantea una experiencia adaptable, con filtros, comparación y modos claro y oscuro.' },
    ],
    outcomeTitle: 'Estado actual',
    outcome: 'En desarrollo. Las funcionalidades anteriores representan el alcance previsto; no se presenta una versión pública finalizada ni se proporciona acceso al repositorio privado.',
    nextSteps: [
      'Consolidar el catálogo y su modelo de datos.',
      'Integrar las primeras fuentes de precios autorizadas.',
      'Desarrollar la comparación de ofertas y los históricos.',
      'Validar la experiencia de usuario y preparar el despliegue.',
    ],
  },
  'gt7-daily-bot': {
    context: 'Las Carreras Diarias de Gran Turismo 7 cambian semanalmente y sus datos pueden aparecer en distintos momentos y fuentes públicas. Consultarlas y comunicar las novedades de forma manual dentro de una comunidad requiere trabajo recurrente.',
    solution: 'Un bot de Discord que obtiene, procesa y publica información de las Carreras Diarias, con actualizaciones programadas y una opción de consulta manual.',
    contribution: 'Desarrollo de la automatización con Node.js, integración con Discord, extracción de información pública y gestión del estado de las publicaciones.',
    featuresTitle: 'Funcionalidades actuales',
    features: [
      'Publicación de las Carreras Diarias A, B y C.',
      'Comando /daily para solicitar una actualización manual.',
      'Mensajes estructurados mediante embeds de Discord.',
      'Publicaciones provisionales si hay datos pendientes de confirmación.',
      'Actualización de mensajes existentes para evitar publicaciones duplicadas.',
      'Persistencia del estado semanal y comprobaciones programadas.',
    ],
    architectureTitle: 'Arquitectura de la automatización',
    architecture: [
      { label: 'Fuentes públicas', name: 'Axios + Cheerio', description: 'Obtención y procesamiento de información de carreras.' },
      { label: 'Procesamiento', name: 'Node.js', description: 'JavaScript, programación de tareas y gestión del estado.' },
      { label: 'Publicación', name: 'Discord.js', description: 'Comando manual, embeds y actualización de mensajes.' },
    ],
    architectureNote: 'El bot utiliza Luxon para fechas y zonas horarias, node-cron para tareas programadas y combina información de GTSH-Rank y GT GridStats.',
    decisions: [
      { title: 'Automatización y consulta manual', description: 'Las comprobaciones programadas conviven con el comando /daily, que permite solicitar una actualización cuando sea necesario.' },
      { title: 'Datos parciales', description: 'Las publicaciones provisionales permiten comunicar los datos disponibles sin presentarlos como completamente confirmados.' },
      { title: 'Control de duplicados', description: 'La persistencia del estado semanal permite actualizar mensajes existentes en lugar de crear una publicación nueva en cada consulta.' },
      { title: 'Dependencia de fuentes externas', description: 'Los cambios de estructura de las páginas de origen pueden requerir adaptar la extracción. Es una limitación técnica explícita del proyecto.' },
    ],
    outcomeTitle: 'Estado actual y acceso',
    outcome: 'El bot cuenta con las funcionalidades descritas y continúa en desarrollo. Su repositorio público permite consultar el código fuente y la evolución del proyecto.',
  },
};
