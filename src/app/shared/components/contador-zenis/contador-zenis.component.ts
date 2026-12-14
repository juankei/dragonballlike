// =====================================================================
// CONTADOR DE ZENIS
// Recuadro de la esquina superior derecha con el dinero de la partida.
// Lo coloca App solo en las pantallas de la partida (mapa, objeto...).
// =====================================================================

import { Component, inject } from '@angular/core';
import { PartidaService } from '../../../core/services/partida.service';

/** Moneda de zenis con la cantidad que tiene el jugador. */
@Component({
  selector: 'app-contador-zenis',
  template: `
    <div class="contador" [attr.aria-label]="zenis() + ' zenis'">
      <img src="images/zenis.png" alt="" />
      <span>{{ zenis() }}</span>
    </div>
  `,
  styleUrl: './contador-zenis.component.scss',
})
export class ContadorZenisComponent {
  /** Zenis de la partida en curso (se actualiza solo cuando cambian). */
  readonly zenis = inject(PartidaService).zenis;
}
