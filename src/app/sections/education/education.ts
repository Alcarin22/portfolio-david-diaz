import { Component } from '@angular/core';
import { EDUCATION_ITEMS, LANGUAGES } from '../../data/education';
import { CareerTimeline } from '../../shared/career-timeline/career-timeline';

@Component({
  selector: 'app-education',
  imports: [CareerTimeline],
  templateUrl: './education.html',
  styleUrl: './education.css',
})
export class Education {
  readonly items = EDUCATION_ITEMS;
  readonly languages = LANGUAGES;
}
