import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.component.html',
  styleUrls: ['./inicio.component.scss'],
  host: { '(document:keydown.enter)': 'comenzar()' },
})
export class InicioComponent {
  private router = inject(Router);

  readonly version = '0.2';

  comenzar() {
    this.router.navigate(['/mundos']);
  }
}
