import { Component } from '@angular/core';
import { PROFESSIONAL_PROFILE } from '../../data/profile';

@Component({
  selector: 'app-hero',
  imports: [],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
})
export class Hero {
  readonly profile = PROFESSIONAL_PROFILE;
  readonly codePreview = `const developer = {
  name: 'David Díaz Guerra',
  role: 'Full Stack Developer',
  focus: 'Soluciones mantenibles'
};

const stack = {
  frontend: ['Angular', 'TypeScript'],
  backend: ['Java', 'Spring Boot'],
  api: 'REST',
  database: 'MySQL'
};`;
}
