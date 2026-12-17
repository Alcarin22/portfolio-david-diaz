import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TechBadge } from '../../shared/tech-badge/tech-badge';
import { TECH_GROUPS } from '../../data/tech-stack';

@Component({
  selector: 'app-stack',
  imports: [RouterLink, TechBadge],
  templateUrl: './stack.html',
  styleUrl: './stack.css',
})
export class Stack {
  readonly groups = TECH_GROUPS;
}
