// =====================================================================
// SERVICIO DE PARTIDA
// Guarda el estado de la partida en curso: mundo, personaje, mapa,
// por dónde ha pasado el jugador, su bolsa y sus Bolas de Dragón.
// Como es un servicio, todas las pantallas comparten estos mismos datos.
// =====================================================================

import { Service, computed, inject, signal } from '@angular/core';
import { NIVEL_HABILIDAD_MAXIMO, NIVEL_INICIAL, NIVEL_MAXIMO, RECOMPENSAS_COMBATE } from '../data/progreso';
import { MapaGenerado, TipoNodo } from '../models/mapa.model';
import { Aleatorio, MapaService } from './mapa.service';

/** Zenis con los que empieza cada partida. */
export const ZENIS_INICIALES = 100;

/** Cuántas Bolas de Dragón hay que reunir para pedir un deseo. */
export const TOTAL_BOLAS = 7;

/** Lo que ha pasado al ganar un combate (para contárselo al jugador). */
export interface ResultadoCombate {
  /** Niveles que ha subido de verdad (menos si ha llegado al nivel máximo). */
  niveles: number;
  /** Bola de Dragón que ha soltado el enemigo (sus estrellas), o null si ninguna. */
  bola: number | null;
}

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
  /** Bolas de Dragón conseguidas (sus estrellas, de 1 a 7). */
  readonly bolasDragon = signal<number[]>([]);
  /** true cuando se han reunido las 7 Bolas de Dragón (toca pedir un deseo). */
  readonly bolasCompletas = computed(() => this.bolasDragon().length >= TOTAL_BOLAS);

  /** Dinero de la partida (zenis). */
  readonly zenis = signal(ZENIS_INICIALES);
  /** Nivel del personaje en esta partida (de NIVEL_INICIAL a NIVEL_MAXIMO). */
  readonly nivel = signal(NIVEL_INICIAL);
  /** Nivel de la técnica del personaje (1, 2 o 3): habilidades[nivelHabilidad - 1]. */
  readonly nivelHabilidad = signal(1);
  /**
   * Daño que ha recibido el personaje y todavía no ha recuperado.
   * Sus PS actuales son sus PS máximos (que crecen con el nivel) menos este daño:
   * así, al subir de nivel también gana los PS que le sube el nivel.
   */
  readonly danoRecibido = signal(0);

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
    this.nivel.set(NIVEL_INICIAL);
    this.nivelHabilidad.set(1);
    this.danoRecibido.set(0);
  }

  /** Termina la partida en curso (por ejemplo, al perder un combate). */
  terminarPartida(): void {
    this.mapa.set(null);
    this.recorrido.set([]);
    this.nodoPendiente.set(null);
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

  /**
   * Sube de nivel al personaje "cantidad" niveles, sin pasar de NIVEL_MAXIMO.
   * Devuelve cuántos niveles ha subido de verdad.
   */
  subirNiveles(cantidad: number): number {
    const antes = this.nivel();
    // Math.min se queda con el más pequeño de los dos: así nunca pasa del máximo.
    const despues = Math.min(NIVEL_MAXIMO, antes + cantidad);
    this.nivel.set(despues);
    return despues - antes;
  }

  /**
   * El jugador ha ganado el combate del nodo de tipo "tipo" (saibaman, minijefe o jefe):
   * sube los niveles de la recompensa y puede que el enemigo suelte una Bola de Dragón.
   * Si no se pasa "rnd", se usa Math.random (en los tests se usa otro para controlar el azar).
   */
  ganarCombate(tipo: TipoNodo, rnd: Aleatorio = Math.random): ResultadoCombate {
    const recompensa = RECOMPENSAS_COMBATE[tipo];
    if (recompensa === undefined) {
      return { niveles: 0, bola: null }; // no es un nodo de combate
    }

    const niveles = this.subirNiveles(recompensa.niveles);

    let bola: number | null = null;
    if (rnd() < recompensa.probBola) {
      bola = this.conseguirBola(rnd);
    }
    return { niveles: niveles, bola: bola };
  }

  /**
   * Da al jugador una Bola de Dragón al azar de las que le faltan.
   * Devuelve sus estrellas, o null si ya las tenía todas.
   */
  conseguirBola(rnd: Aleatorio = Math.random): number | null {
    // Apuntar qué bolas faltan (de 1 a 7 estrellas).
    const tiene = this.bolasDragon();
    const faltan: number[] = [];
    for (let estrellas = 1; estrellas <= TOTAL_BOLAS; estrellas++) {
      if (!tiene.includes(estrellas)) {
        faltan.push(estrellas);
      }
    }
    if (faltan.length === 0) {
      return null;
    }

    const bola = faltan[Math.floor(rnd() * faltan.length)];
    const nuevasBolas = tiene.slice();
    nuevasBolas.push(bola);
    this.bolasDragon.set(nuevasBolas);
    return bola;
  }

  /**
   * Sube la técnica al siguiente nivel (1 → 2 → 3).
   * Devuelve false si ya estaba en el nivel máximo.
   */
  evolucionarHabilidad(): boolean {
    if (this.nivelHabilidad() >= NIVEL_HABILIDAD_MAXIMO) {
      return false;
    }
    this.nivelHabilidad.update((actual) => actual + 1);
    return true;
  }

  /** Guarda los PS con los que ha acabado un combate (de un máximo de "psMaximos"). */
  guardarPs(psFinales: number, psMaximos: number): void {
    this.danoRecibido.set(Math.max(0, psMaximos - psFinales));
  }

  /** La cápsula de recuperación cura todo el daño. */
  curar(): void {
    this.danoRecibido.set(0);
  }

  /** Tras pedir el deseo con las 7 bolas, se dispersan: el jugador se queda sin ninguna. */
  vaciarBolas(): void {
    this.bolasDragon.set([]);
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
