import { Component } from '@angular/core';
import { PRICE_SECTIONS, formatDemoPrice } from '../../models/demo-prices';

@Component({
  selector: 'app-workshop-prices',
  templateUrl: './workshop-prices.html',
  styleUrl: './workshop-prices.css',
})
export class WorkshopPrices {
  readonly sections = PRICE_SECTIONS;
  readonly formatPrice = formatDemoPrice;
}
