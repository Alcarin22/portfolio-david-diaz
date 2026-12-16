export interface ProfessionalProfile {
  name: string;
  role: string;
  location: string;
  githubUrl: string;
  linkedinUrl: string;
  /** Ruta relativa a public/ del PDF aprobado para publicación, o null. */
  cvPath: string | null;
}

export const PROFESSIONAL_PROFILE: Readonly<ProfessionalProfile> = {
  name: 'David Díaz Guerra',
  role: 'Desarrollador web Full Stack',
  location: 'Toledo, España',
  githubUrl: 'https://github.com/Alcarin22',
  linkedinUrl: 'https://www.linkedin.com/in/daviddiazguerra/',
  cvPath: 'cv/david-diaz-guerra.pdf',
};
