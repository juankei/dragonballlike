// =====================================================================
// PANEL DE OBJETOS
// Panel lateral del mapa: muestra la bolsa del jugador (cada objeto una
// vez, con cuántos tiene) y las 7 Bolas de Dragón (iluminadas las conseguidas).
// =====================================================================

import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Objeto } from '../../../core/models/objeto.model';
import { DatosService } from '../../../core/services/datos.service';
import { PartidaService } from '../../../core/services/partida.service';

/** Una línea de la bolsa: un objeto y cuántas unidades tiene el jugador. */
interface ObjetoEnBolsa {
  objeto: Objeto;
  cantidad: number;
}

/** Panel con la bolsa de objetos y las Bolas de Dragón de la partida. */
@Component({
  selector: 'app-panel-objetos',
  templateUrl: './panel-objetos.component.html',
  styleUrl: './panel-objetos.component.scss',
})
export class PanelObjetosComponent {
  private partida = inject(PartidaService);

  /**
   * Catálogo de todos los objetos. toSignal() convierte el Observable del servicio
   * en un signal: empieza valiendo [] y se rellena cuando llegan los datos.
   */
  private objetos = toSignal(inject(DatosService).getObjetos(), { initialValue: [] });

  /** Número de estrellas de cada Bola de Dragón. */
  readonly bolas = [1, 2, 3, 4, 5, 6, 7];

  // computed(() => ...) recalcula el valor cuando cambian los signals que usa.
  // "() => ..." es una función corta (función flecha) que devuelve lo que hay
  // a la derecha de la flecha.

  /** Bolas conseguidas. Es un Set para poder preguntar .has(numero) en el HTML. */
  readonly conseguidas = computed(() => new Set(this.partida.bolasDragon()));

  /** Cada objeto una vez, con cuántos tienes. */
  readonly bolsa = computed(() => this.calcularBolsa());

  /**
   * Agrupa el inventario: si el jugador tiene ['manzana', 'semilla', 'manzana'],
   * devuelve [{ manzana, cantidad: 2 }, { semilla, cantidad: 1 }],
   * en el orden en que se consiguió cada objeto por primera vez.
   */
  private calcularBolsa(): ObjetoEnBolsa[] {
    const resultado: ObjetoEnBolsa[] = [];

    for (const id of this.partida.inventario()) {
      // ¿Ya hay una línea para este objeto? Entonces se suma 1.
      let encontrado = false;
      for (const linea of resultado) {
        if (linea.objeto.id === id) {
          linea.cantidad = linea.cantidad + 1;
          encontrado = true;
          break;
        }
      }

      // Si no, se busca el objeto en el catálogo y se añade una línea nueva.
      // (Si el id no existe en el catálogo, el objeto no se muestra).
      if (!encontrado) {
        const objeto = this.buscarObjeto(id);
        if (objeto !== undefined) {
          resultado.push({ objeto: objeto, cantidad: 1 });
        }
      }
    }

    return resultado;
  }

  /** Busca un objeto del catálogo por su id. Devuelve undefined si no existe. */
  private buscarObjeto(id: string): Objeto | undefined {
    for (const objeto of this.objetos()) {
      if (objeto.id === id) {
        return objeto;
      }
    }
    return undefined;
  }
}
