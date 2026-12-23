import { Component } from '@angular/core';
import { DEMO_MANUAL } from '../../models/demo-manual';
import { WorkshopDocumentReader } from '../workshop-document-reader/workshop-document-reader';

@Component({
  selector:'app-workshop-manual',
  imports:[WorkshopDocumentReader],
  templateUrl:'./workshop-manual.html',
  styleUrl:'./workshop-manual.css',
})
export class WorkshopManual {
  readonly manual=DEMO_MANUAL;
}
