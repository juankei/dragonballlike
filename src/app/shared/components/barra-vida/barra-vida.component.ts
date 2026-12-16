// =====================================================================
// BARRA DE VIDA
// Recuadro del combate con el nombre, el nivel y los PS de un luchador.
// La barra baja poco a poco y cambia de color: verde, amarillo y rojo.
// =====================================================================

import { Component, computed, input } from '@angular/core';

/** Recuadro con nombre, nivel y barra de PS. */
@Component({
  selector: 'app-barra-vida',
  template: `
    <div class="caja">
      <div class="cabecera">
        <b>{{ nombre() }}</b>
        <span>Nv. {{ nivel() }}</span>
      </div>
      <div class="barra">
        <span class="etiqueta">PS</span>
        <span class="fondo"><i [class]="color()" [style.width.%]="porcentaje()"></i></span>
      </div>
      <small>{{ ps() }}/{{ psMax() }}</small>
    </div>
  `,
  styleUrl: './barra-vida.component.scss',
})
export class BarraVidaComponent {
  readonly nombre = input.required<string>();
  readonly nivel = input.required<number>();
  readonly ps = input.required<number>();
  readonly psMax = input.required<number>();

  /** Ancho de la barra en % (entre 0 y 100). */
  readonly porcentaje = computed(() => this.calcularPorcentaje());
  /** Color de la barra según los PS que quedan. */
  readonly color = computed(() => this.calcularColor());

  private calcularPorcentaje(): number {
    if (this.psMax() <= 0) {
      return 0;
    }
    return Math.max(0, Math.min(100, (this.ps() / this.psMax()) * 100));
  }

  private calcularColor(): string {
    const p = this.porcentaje();
    if (p > 50) {
      return 'verde';
    } else if (p > 20) {
      return 'amarillo';
    }
    return 'rojo';
  }
}
