import { Component, inject } from '@angular/core';
import { DemoAdminState } from '../../services/demo-admin-state.service';
import { priceSections, formatDemoPrice } from '../../models/demo-prices';

@Component({
  selector: 'app-workshop-prices',
  templateUrl: './workshop-prices.html',
  styleUrl: './workshop-prices.css',
})
export class WorkshopPrices {
  private readonly admin=inject(DemoAdminState);
  get sections(){return priceSections(this.admin.items());}
  readonly formatPrice = formatDemoPrice;
}
