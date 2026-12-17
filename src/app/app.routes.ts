import { Routes } from '@angular/router';
import { SITE_SEO } from './core/seo';
import { PROJECTS } from './data/projects';
import { Home } from './pages/home/home';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: SITE_SEO.pages.home.title,
    data: { seo: 'home' },
  },
  ...PROJECTS.map(project => ({
    path: project.detailUrl.slice(1),
    loadComponent: () => import('./pages/project-detail/project-detail').then(m => m.ProjectDetail),
    data: { project: project.key, seo: project.key },
    title: SITE_SEO.pages[project.key].title,
  })),
  {
    path: 'demo/fivem-gestion-taller',
    redirectTo: 'proyectos/fivem-gestion-taller',
    pathMatch: 'full',
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then(m => m.NotFound),
    title: SITE_SEO.pages.notFound.title,
    data: { seo: 'notFound' },
  },
];
