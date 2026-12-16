import { Component } from '@angular/core';

@Component({
  selector: 'app-batalla',
  templateUrl: './batalla.component.html',
  styleUrl: './batalla.component.scss',
})
export class BatallaComponent {
  // Solo para maquetar: cuántas tarjetas vacías se ven en cada panel.
  // Esto lo sustituirá tu compañero por el equipo y los enemigos reales.
  readonly huecosEquipo = [0, 1, 2];
  readonly huecosRival = [0, 1];

  readonly mensaje = '¡El rival quiere combatir!';
}