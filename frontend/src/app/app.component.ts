import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <router-outlet></router-outlet>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }

    router-outlet ~ * {
      display: block;
      margin-top: 64px; /* Account for navbar height */
    }
  `]
})
export class AppComponent {
  title = 'collabspace-frontend';
}
