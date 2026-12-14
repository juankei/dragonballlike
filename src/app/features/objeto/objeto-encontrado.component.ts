// =====================================================================
// PANTALLA "¡OBJETO ENCONTRADO!"
// Aparece al entrar en una cápsula misteriosa del mapa. Ofrece 3 objetos
// al azar: el jugador se queda con uno o se lo salta, y vuelve al mapa.
// =====================================================================

import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Objeto } from '../../core/models/objeto.model';
import { DatosService } from '../../core/services/datos.service';
import { PartidaService } from '../../core/services/partida.service';

/** Cuántos objetos se ofrecen a elegir. */
const OPCIONES = 3;

@Component({
  selector: 'app-objeto-encontrado',
  templateUrl: './objeto-encontrado.component.html',
  styleUrl: './objeto-encontrado.component.scss',
})
export class ObjetoEncontradoComponent {
  private router = inject(Router);
  private partida = inject(PartidaService);

  /**
   * Catálogo de todos los objetos. toSignal() convierte el Observable del servicio
   * en un signal: empieza valiendo [] y se rellena cuando llegan los datos.
   */
  private objetos = toSignal(inject(DatosService).getObjetos(), { initialValue: [] });

  /**
   * 3 objetos distintos al azar (se eligen una sola vez, al cargar el catálogo).
   * computed(() => ...) recalcula el valor cuando cambia el catálogo; "() => ..."
   * es una función corta (función flecha) que llama a calcularOpciones().
   */
  readonly opciones = computed(() => this.calcularOpciones());

  constructor() {
    // Solo se llega aquí desde un nodo de objeto del mapa.
    // Si no hay ningún nodo pendiente, se vuelve al mapa.
    if (!this.partida.nodoPendiente()) {
      this.router.navigate(['/mapa']);
    }
  }

  /** El jugador se queda con el objeto "o". */
  elegir(o: Objeto): void {
    this.partida.anadirObjeto(o.id);
    this.volver();
  }

  /** El jugador no quiere ningún objeto. */
  saltar(): void {
    this.volver();
  }

  /** Da el evento por terminado y vuelve al mapa. */
  private volver(): void {
    this.partida.resolverEvento();
    this.router.navigate(['/mapa']);
  }

  /** Baraja el catálogo y se queda con los primeros OPCIONES objetos. */
  private calcularOpciones(): Objeto[] {
    const barajados = barajar(this.objetos());
    return barajados.slice(0, OPCIONES); // slice(0, 3) = los 3 primeros
  }
}

/**
 * Devuelve una copia de la lista con los objetos en orden aleatorio
 * (algoritmo de Fisher-Yates). La lista original no se modifica.
 */
function barajar(lista: Objeto[]): Objeto[] {
  const copia = lista.slice(); // slice() sin argumentos = copia del array
  // Se recorre desde el final: cada posición i se intercambia con
  // una posición al azar j entre 0 e i.
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    // Intercambiar copia[i] y copia[j] usando una variable auxiliar.
    const aux = copia[i];
    copia[i] = copia[j];
    copia[j] = aux;
  }
  return copia;
}
