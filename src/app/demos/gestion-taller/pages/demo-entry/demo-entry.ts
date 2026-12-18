import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Navbar } from '../../../../layout/navbar/navbar';
import { Footer } from '../../../../layout/footer/footer';

@Component({
  selector: 'app-workshop-demo-entry',
  imports: [RouterLink, Navbar, Footer],
  templateUrl: './demo-entry.html',
  styleUrl: './demo-entry.css',
})
export class DemoEntry {}
