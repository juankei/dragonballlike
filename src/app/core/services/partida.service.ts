// =====================================================================
// SERVICIO DE PARTIDA
// Guarda el estado de la partida en curso: mundo, personaje, mapa,
// por dónde ha pasado el jugador, su bolsa y sus Bolas de Dragón.
// Como es un servicio, todas las pantallas comparten estos mismos datos.
// =====================================================================

import { Service, computed, inject, signal } from '@angular/core';
import { MapaGenerado } from '../models/mapa.model';
import { MapaService } from './mapa.service';

/** Zenis con los que empieza cada partida. */
export const ZENIS_INICIALES = 100;

/** Estado de la partida en curso. */
@Service()
export class PartidaService {
  /** Servicio que crea los mapas. inject() nos da la instancia que maneja Angular. */
  private generador = inject(MapaService);

  // ---------------------------------------------------------------
  // ESTADO (signals)
  // Un signal guarda un valor: se lee con nombre() y se cambia con
  // nombre.set(valor). Cuando cambia, Angular actualiza la pantalla.
  // Lo que va entre < > indica qué tipo de dato guarda el signal.
  // ---------------------------------------------------------------

  /** Mundo elegido. */
  readonly mundoId = signal('tierra');
  /** Personaje elegido (null = todavía ninguno). */
  readonly personajeId = signal<string | null>(null);

  /** Mapa de la partida (null = todavía no hay partida). */
  readonly mapa = signal<MapaGenerado | null>(null);
  /** Ids de los nodos visitados, en orden; el último es donde está el jugador. */
  readonly recorrido = signal<string[]>([]);
  /**
   * Nodo donde está el jugador ahora mismo (null si no ha empezado).
   * computed() crea un valor que se recalcula solo cada vez que cambia "recorrido".
   * Angular necesita que le pasemos una función: "() => this.calcularActual()"
   * es una función corta (función flecha) que simplemente llama a calcularActual().
   */
  readonly actual = computed(() => this.calcularActual());
  /** Nodo al que acabas de llegar y cuyo evento (p. ej. elegir objeto) está sin resolver. */
  readonly nodoPendiente = signal<string | null>(null);

  /** Ids de los objetos de la bolsa (se pueden repetir). */
  readonly inventario = signal<string[]>([]);
  /** Bolas de Dragón conseguidas (1 a 7). */
  readonly bolasDragon = signal<number[]>([]);

  /** Dinero de la partida (zenis). */
  readonly zenis = signal(ZENIS_INICIALES);
  /**
   * Niveles que ha ganado el personaje en esta partida.
   * El nivel que se muestra es el de personajes.json más estos niveles.
   */
  readonly nivelesGanados = signal(0);

  // ---------------------------------------------------------------
  // MÉTODOS
  // ---------------------------------------------------------------

  /** Empieza una partida nueva: mapa recién generado, bolsa vacía y 100 zenis. */
  nuevaPartida(): void {
    const mapa = this.generador.generar(this.mundoId());
    this.mapa.set(mapa);
    // El jugador empieza en el único nodo de la primera fila (el inicio).
    this.recorrido.set([mapa.filas[0][0].id]);
    this.nodoPendiente.set(null);
    this.inventario.set([]);
    this.bolasDragon.set([]);
    this.zenis.set(ZENIS_INICIALES);
    this.nivelesGanados.set(0);
  }

  /** Si no hay partida en curso (o es de otro mundo), crea una. */
  asegurarPartida(): void {
    const mapa = this.mapa();
    if (mapa === null || mapa.mundoId !== this.mundoId()) {
      this.nuevaPartida();
    }
  }

  /** Dice si el jugador puede moverse al nodo "id" desde donde está. */
  puedeIr(id: string): boolean {
    const mapa = this.mapa();
    const actual = this.actual();
    if (mapa === null || actual === null) {
      return false; // no hay partida o el jugador no está en ningún nodo
    }
    // Solo se puede ir a los "hijos" del nodo actual (los conectados en la fila de arriba).
    return mapa.nodos[actual].hijos.includes(id);
  }

  /** Avanza a un nodo conectado con el actual. Devuelve false si no se puede. */
  mover(id: string): boolean {
    if (!this.puedeIr(id)) {
      return false;
    }
    // Hacemos una copia del recorrido y le añadimos el nuevo nodo.
    // Hay que crear un array nuevo (no modificar el viejo) para que el signal
    // se dé cuenta del cambio y Angular actualice la pantalla.
    const nuevoRecorrido = this.recorrido().slice(); // slice() sin argumentos = copia
    nuevoRecorrido.push(id);
    this.recorrido.set(nuevoRecorrido);

    this.nodoPendiente.set(id);
    return true;
  }

  /** Marca como terminado el evento del nodo al que se acaba de llegar. */
  resolverEvento(): void {
    this.nodoPendiente.set(null);
  }

  /** Añade un objeto a la bolsa (igual que en mover(), con un array nuevo). */
  anadirObjeto(id: string): void {
    const nuevoInventario = this.inventario().slice();
    nuevoInventario.push(id);
    this.inventario.set(nuevoInventario);
  }

  /** Suma zenis al dinero de la partida (con un número negativo, los resta). */
  anadirZenis(cantidad: number): void {
    // update() cambia el valor a partir del anterior: recibe el valor actual
    // y guarda lo que devuelva la función.
    this.zenis.update((actuales) => actuales + cantidad);
  }

  /** Sube de nivel al personaje "cantidad" niveles. */
  subirNiveles(cantidad: number): void {
    this.nivelesGanados.update((actuales) => actuales + cantidad);
  }

  /** Devuelve el último nodo del recorrido, o null si el recorrido está vacío. */
  private calcularActual(): string | null {
    const recorrido = this.recorrido();
    if (recorrido.length === 0) {
      return null;
    }
    return recorrido[recorrido.length - 1];
  }
}
