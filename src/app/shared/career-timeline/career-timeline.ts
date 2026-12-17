import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TimelineItem } from '../../data/experience';

@Component({
  selector: 'app-career-timeline',
  imports: [RouterLink],
  templateUrl: './career-timeline.html',
  styleUrl: './career-timeline.css',
})
export class CareerTimeline {
  readonly items = input.required<readonly TimelineItem[]>();
  readonly label = input.required<string>();
}
