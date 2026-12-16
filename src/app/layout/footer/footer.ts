import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PROFESSIONAL_PROFILE } from '../../data/profile';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  readonly profile = PROFESSIONAL_PROFILE;
  readonly year = new Date().getFullYear();
}
