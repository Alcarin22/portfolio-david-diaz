import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Navbar } from '../../layout/navbar/navbar';
import { Footer } from '../../layout/footer/footer';
import { TechBadge } from '../../shared/tech-badge/tech-badge';
import { CASE_STUDIES } from '../../data/project-case-studies';
import { PROJECTS, ProjectKey } from '../../data/projects';

@Component({
  selector: 'app-project-detail',
  imports: [Navbar, Footer, RouterLink, TechBadge],
  templateUrl: './project-detail.html',
  styleUrl: './project-detail.css',
})
export class ProjectDetail {
  readonly projectKey = inject(ActivatedRoute).snapshot.data['project'] as ProjectKey;
  // Cada ruta de proyecto de app.routes.ts tiene una entrada en PROJECTS.
  readonly project = PROJECTS.find(item => item.key === this.projectKey)!;
  readonly caseStudy = CASE_STUDIES[this.projectKey];
  readonly privateProject = this.projectKey === 'private-simracing';
  readonly preciatlasProject = this.projectKey === 'preciatlas';
}
