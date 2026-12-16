// =====================================================================
// SERVICIO GENERADOR DEL MAPA
// Crea el mapa de cada partida: las filas de nodos, cómo se conectan
// entre sí y qué hay en cada nodo (combates, tienda, objetos...).
// =====================================================================

import { Service } from '@angular/core';
import { MapaGenerado, NodoMapa, TipoNodo } from '../models/mapa.model';

/**
 * Tipo para el generador de números aleatorios.
 * "() => number" significa: una función que no recibe nada y devuelve un número.
 * Normalmente es Math.random (devuelve un número entre 0 y 1, sin llegar a 1).
 * En los tests se usa otra función para que el "azar" sea siempre igual.
 */
export type Aleatorio = () => number;

/**
 * Cuántos nodos hay en cada fila, de abajo (inicio) a arriba (jefe).
 * Esta forma es siempre la misma; lo único aleatorio es qué hay en cada nodo.
 */
export const ESTRUCTURA = [1, 2, 3, 4, 3, 4, 3, 2, 1];

/**
 * Posición horizontal (en % del ancho) de los nodos según cuántos hay en la fila.
 * Ejemplo: en una fila de 3 nodos, están en el 18 %, el 50 % y el 82 %.
 * Record<number, number[]> = objeto cuyas claves son números y cuyos valores son arrays de números.
 */
const COLUMNAS: Record<number, number[]> = {
  1: [50],
  2: [28, 72],
  3: [18, 50, 82],
  4: [12, 37, 63, 88],
};

/** Altura (en % del alto) de la fila de inicio y de la del jefe. */
const Y_INICIO = 92;
const Y_JEFE = 17;

/**
 * Probabilidad de que el mapa tenga Bolas de Dragón (0.3 = 30 % de los mapas).
 * Son raras: en la mayoría de partidas no aparecen.
 */
export const PROB_BOLAS_DRAGON = 0.3;

/**
 * Genera el mapa de un mundo. La forma y las conexiones son siempre las mismas
 * (rombos entre filas); el contenido sigue estas pautas:
 * - Inicio abajo y jefe (Vegeta) arriba.
 * - La fila anterior al jefe: la cápsula de recuperación a un lado y Nappa al otro.
 * - Las Bolas de Dragón son raras: solo aparecen en algunos mapas (PROB_BOLAS_DRAGON).
 *   Cuando aparecen, es una vez, en un extremo de una fila de 4: a esos nodos
 *   solo llega un camino, y lo custodia un Saibaman.
 * - Capsule Corp. aparece una vez, hacia la mitad.
 * - 2 evoluciones de habilidad (una temprana y otra tardía) y 2-3 cápsulas misteriosas.
 * - El resto se reparte entre entrenamientos y Saibamen.
 */
@Service()
export class MapaService {
  /**
   * Crea un mapa nuevo para el mundo indicado.
   * Si no se pasa "rnd", se usa Math.random (valor por defecto del parámetro).
   */
  generar(mundoId: string, rnd: Aleatorio = Math.random): MapaGenerado {
    // 1. Crear todas las filas con sus nodos.
    const filas: NodoMapa[][] = [];
    for (let f = 0; f < ESTRUCTURA.length; f++) {
      const cantidad = ESTRUCTURA[f];
      filas.push(this.crearFila(f, cantidad));
    }

    // 2. Conectar cada fila con la siguiente.
    for (let f = 0; f < filas.length - 1; f++) {
      this.conectar(filas[f], filas[f + 1]);
    }

    // 3. Decidir qué hay en cada nodo.
    this.asignarTipos(filas, rnd);

    // 4. Guardar también todos los nodos por su id, para buscarlos rápido.
    const nodos: Record<string, NodoMapa> = {};
    for (const fila of filas) {
      for (const nodo of fila) {
        nodos[nodo.id] = nodo;
      }
    }

    return { mundoId: mundoId, filas: filas, nodos: nodos };
  }

  /** Crea los nodos de la fila número "f", que tiene "cantidad" nodos. */
  private crearFila(f: number, cantidad: number): NodoMapa[] {
    const ultima = ESTRUCTURA.length - 1;

    // Altura de la fila: la 0 está en Y_INICIO y la última en Y_JEFE;
    // las demás quedan repartidas a la misma distancia entre ellas.
    const y = Y_INICIO - ((Y_INICIO - Y_JEFE) * f) / ultima;

    // Tipo provisional: la primera fila es el inicio, la última el jefe
    // y el resto "entrenamiento" (luego asignarTipos lo cambia).
    let tipo: TipoNodo;
    if (f === 0) {
      tipo = 'inicio';
    } else if (f === ultima) {
      tipo = 'jefe';
    } else {
      tipo = 'entrenamiento';
    }

    const posicionesX = COLUMNAS[cantidad];
    const fila: NodoMapa[] = [];
    for (let i = 0; i < posicionesX.length; i++) {
      fila.push({
        id: 'f' + f + '-' + i, // por ejemplo "f3-1"
        fila: f,
        tipo: tipo,
        x: posicionesX[i],
        y: y,
        hijos: [], // se rellenan en conectar()
      });
    }
    return fila;
  }

  /**
   * Conecta los nodos de la fila "a" con los de la fila siguiente "b".
   * Conexiones en rombo: cada nodo se une con los vecinos de la fila siguiente
   * que tiene justo a su izquierda y a su derecha (o con todos, si es inicio/jefe).
   */
  private conectar(a: NodoMapa[], b: NodoMapa[]): void {
    for (let i = 0; i < a.length; i++) {
      // Posiciones (índices) de la fila "b" a las que se une el nodo a[i].
      const destinos: number[] = [];

      if (a.length === 1 || b.length === 1) {
        // Una de las dos filas tiene un solo nodo: se conecta con todos.
        for (let j = 0; j < b.length; j++) {
          destinos.push(j);
        }
      } else if (b.length === a.length + 1) {
        // La fila siguiente tiene un nodo más: se abre hacia i e i + 1.
        destinos.push(i);
        destinos.push(i + 1);
      } else {
        // La fila siguiente tiene un nodo menos: se cierra hacia i - 1 e i,
        // pero solo si esas posiciones existen en la fila "b".
        if (i - 1 >= 0 && i - 1 < b.length) {
          destinos.push(i - 1);
        }
        if (i >= 0 && i < b.length) {
          destinos.push(i);
        }
      }

      // Convertir las posiciones en ids de nodos.
      const hijos: string[] = [];
      for (const j of destinos) {
        hijos.push(b[j].id);
      }
      a[i].hijos = hijos;
    }
  }

  /**
   * Decide qué hay en cada nodo (combate, tienda, objeto...).
   * IMPORTANTE: el orden en que se llama a rnd() no se debe cambiar,
   * porque los tests dependen de él para obtener siempre el mismo mapa.
   */
  private asignarTipos(filas: NodoMapa[][], rnd: Aleatorio): void {
    const ultima = filas.length - 2; // fila justo antes del jefe
    const asignados: string[] = []; // ids de los nodos que ya tienen tipo

    // --- Antes del jefe: cápsula de recuperación a un lado y Nappa al otro ---
    const previa = filas[ultima];
    const lado = numeroAleatorio(2, rnd); // 0 o 1
    this.ponerTipo(previa[lado], 'recuperacion', asignados);
    this.ponerTipo(previa[1 - lado], 'minijefe', asignados);

    // --- Bolas de Dragón (raras): extremo de una fila de 4 (un único camino de entrada) ---
    // Primero se decide si este mapa las tiene; si no, ese hueco queda para el resto.
    if (rnd() < PROB_BOLAS_DRAGON) {
      this.ponerBolasDragon(filas, asignados, rnd);
    }

    // --- Capsule Corp.: hacia la mitad (filas 2 a 4) ---
    const libresTienda = this.nodosLibres(filas, asignados, 2, 4);
    this.ponerTipo(libresTienda[numeroAleatorio(libresTienda.length, rnd)], 'tienda', asignados);

    // --- Evoluciones de habilidad: una temprana y otra tardía ---
    const libresTemprana = this.nodosLibres(filas, asignados, 1, 3);
    this.ponerTipo(libresTemprana[numeroAleatorio(libresTemprana.length, rnd)], 'habilidad', asignados);

    const libresTardia = this.nodosLibres(filas, asignados, 4, ultima - 1);
    this.ponerTipo(libresTardia[numeroAleatorio(libresTardia.length, rnd)], 'habilidad', asignados);

    // --- Cápsulas misteriosas: 2 o 3 ---
    const objetos = 2 + numeroAleatorio(2, rnd);
    for (let k = 0; k < objetos; k++) {
      const libres = this.nodosLibres(filas, asignados, 1, ultima - 1);
      this.ponerTipo(libres[numeroAleatorio(libres.length, rnd)], 'objeto', asignados);
    }

    // --- Resto: entrenamientos y Saibamen (la primera fila, más suave) ---
    const restantes = this.nodosLibres(filas, asignados, 1, ultima);
    for (const nodo of restantes) {
      // Probabilidad de que sea un combate: 30 % en la fila 1, 45 % en las demás.
      let probCombate: number;
      if (nodo.fila === 1) {
        probCombate = 0.3;
      } else {
        probCombate = 0.45;
      }

      if (rnd() < probCombate) {
        this.ponerTipo(nodo, 'saibaman', asignados);
      } else {
        this.ponerTipo(nodo, 'entrenamiento', asignados);
      }
    }
  }

  /**
   * Pone las Bolas de Dragón en un extremo de una fila de 4 nodos
   * y un Saibaman en el único nodo que lleva hasta ellas.
   */
  private ponerBolasDragon(filas: NodoMapa[][], asignados: string[], rnd: Aleatorio): void {
    const ultima = filas.length - 2; // fila justo antes del jefe

    // Buscar las filas que tienen 4 nodos (sin contar inicio ni la fila previa al jefe).
    const filasDe4: number[] = [];
    for (let f = 0; f < filas.length; f++) {
      if (f > 0 && f < ultima && filas[f].length === 4) {
        filasDe4.push(f);
      }
    }
    const fDragon = filasDe4[numeroAleatorio(filasDe4.length, rnd)];

    // Elegir el nodo de la izquierda o el de la derecha de esa fila.
    const filaDragon = filas[fDragon];
    const extremos = [filaDragon[0], filaDragon[filaDragon.length - 1]];
    const dragon = extremos[numeroAleatorio(extremos.length, rnd)];
    this.ponerTipo(dragon, 'bolasDragon', asignados);

    // El nodo de la fila anterior que lleva a las Bolas de Dragón es un Saibaman.
    let guardian: NodoMapa | undefined = undefined;
    for (const posible of filas[fDragon - 1]) {
      if (posible.hijos.includes(dragon.id)) {
        guardian = posible;
        break; // nos quedamos con el primero que encontremos
      }
    }
    this.ponerTipo(guardian, 'saibaman', asignados);
  }

  /**
   * Devuelve los nodos de las filas "desde" a "hasta" (ambas incluidas)
   * que todavía no tienen un tipo asignado.
   */
  private nodosLibres(filas: NodoMapa[][], asignados: string[], desde: number, hasta: number): NodoMapa[] {
    const libres: NodoMapa[] = [];
    for (let f = desde; f <= hasta && f < filas.length; f++) {
      for (const nodo of filas[f]) {
        if (!asignados.includes(nodo.id)) {
          libres.push(nodo);
        }
      }
    }
    return libres;
  }

  /**
   * Le pone el tipo a un nodo y lo apunta como asignado.
   * Si el nodo no existe (undefined), no hace nada.
   */
  private ponerTipo(nodo: NodoMapa | undefined, tipo: TipoNodo, asignados: string[]): void {
    if (nodo === undefined) {
      return;
    }
    nodo.tipo = tipo;
    asignados.push(nodo.id);
  }
}

/**
 * Devuelve un número entero aleatorio entre 0 y cantidad - 1.
 * Sirve para elegir una posición al azar de un array: lista[numeroAleatorio(lista.length, rnd)].
 */
function numeroAleatorio(cantidad: number, rnd: Aleatorio): number {
  return Math.floor(rnd() * cantidad);
}
