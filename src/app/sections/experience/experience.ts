import { Component } from '@angular/core';
import { EXPERIENCE_ITEMS } from '../../data/experience';
import { CareerTimeline } from '../../shared/career-timeline/career-timeline';

@Component({
  selector: 'app-experience',
  imports: [CareerTimeline],
  templateUrl: './experience.html',
  styleUrl: './experience.css',
})
export class Experience {
  readonly items = EXPERIENCE_ITEMS;
}
