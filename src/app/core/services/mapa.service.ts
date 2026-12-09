import { Service } from '@angular/core';
import { MapaGenerado, NodoMapa, TipoNodo } from '../models/mapa.model';

/** Generador de números aleatorios en [0, 1). Inyectable para tests. */
export type Aleatorio = () => number;

/**
 * Estructura fija del mapa, de abajo (inicio) a arriba (jefe), igual que en PokeLike.
 * Lo único aleatorio es qué hay en cada nodo.
 */
export const ESTRUCTURA = [1, 2, 3, 4, 3, 4, 3, 2, 1];

/** Posición horizontal (%) de los nodos según cuántos hay en la fila. */
const COLUMNAS: Record<number, number[]> = {
  1: [50],
  2: [28, 72],
  3: [18, 50, 82],
  4: [12, 37, 63, 88],
};

const Y_INICIO = 92;
const Y_JEFE = 17;

/**
 * Genera el mapa de un mundo. La forma y las conexiones son siempre las mismas
 * (rombos entre filas, como en PokeLike); el contenido sigue estas pautas:
 * - Inicio abajo y jefe (Vegeta) arriba.
 * - La fila anterior al jefe: la cápsula de recuperación a un lado y Nappa al otro.
 * - Las Bolas de Dragón aparecen una vez, en un extremo de una fila de 4: a esos nodos
 *   solo llega un camino, y lo custodia un Saibaman.
 * - Capsule Corp. aparece una vez, hacia la mitad.
 * - 2 evoluciones de habilidad (una temprana y otra tardía) y 2-3 cápsulas misteriosas.
 * - El resto se reparte entre entrenamientos y Saibamen.
 */
@Service()
export class MapaService {
  generar(mundoId: string, rnd: Aleatorio = Math.random): MapaGenerado {
    const filas = ESTRUCTURA.map((cantidad, f) => this.crearFila(f, cantidad));
    for (let f = 0; f < filas.length - 1; f++) this.conectar(filas[f], filas[f + 1]);
    this.asignarTipos(filas, rnd);

    const nodos: Record<string, NodoMapa> = {};
    filas.flat().forEach((n) => (nodos[n.id] = n));
    return { mundoId, filas, nodos };
  }

  private crearFila(f: number, cantidad: number): NodoMapa[] {
    const ultima = ESTRUCTURA.length - 1;
    const y = Y_INICIO - ((Y_INICIO - Y_JEFE) * f) / ultima;
    return COLUMNAS[cantidad].map((x, i) => ({
      id: `f${f}-${i}`,
      fila: f,
      tipo: f === 0 ? 'inicio' : f === ultima ? 'jefe' : 'entrenamiento',
      x,
      y,
      hijos: [],
    }));
  }

  /**
   * Conexiones en rombo: cada nodo se une con los vecinos de la fila siguiente
   * que tiene justo a su izquierda y a su derecha (o con todos, si es inicio/jefe).
   */
  private conectar(a: NodoMapa[], b: NodoMapa[]): void {
    a.forEach((nodo, i) => {
      let destinos: number[];
      if (a.length === 1 || b.length === 1) destinos = b.map((_, j) => j);
      else if (b.length === a.length + 1) destinos = [i, i + 1];
      else destinos = [i - 1, i].filter((j) => j >= 0 && j < b.length);
      nodo.hijos = destinos.map((j) => b[j].id);
    });
  }

  private asignarTipos(filas: NodoMapa[][], rnd: Aleatorio): void {
    const ultima = filas.length - 2; // fila justo antes del jefe
    const asignados = new Set<string>();
    const libres = (desde: number, hasta: number) =>
      filas
        .slice(desde, hasta + 1)
        .flat()
        .filter((n) => !asignados.has(n.id));
    const poner = (n: NodoMapa | undefined, tipo: TipoNodo) => {
      if (!n) return;
      n.tipo = tipo;
      asignados.add(n.id);
    };

    // Antes del jefe: cápsula de recuperación a un lado y Nappa al otro.
    const previa = filas[ultima];
    const lado = Math.floor(rnd() * 2);
    poner(previa[lado], 'recuperacion');
    poner(previa[1 - lado], 'minijefe');

    // Bolas de Dragón: extremo de una fila de 4 (un único camino de entrada).
    const filasDe4 = filas.map((fila, f) => f).filter((f) => f > 0 && f < ultima && filas[f].length === 4);
    const fDragon = elegir(filasDe4, rnd);
    const extremos = [filas[fDragon][0], filas[fDragon].at(-1)!];
    const dragon = elegir(extremos, rnd);
    poner(dragon, 'bolasDragon');
    const guardian = filas[fDragon - 1].find((p) => p.hijos.includes(dragon.id));
    poner(guardian, 'saibaman');

    // Capsule Corp.: hacia la mitad.
    poner(elegir(libres(2, 4), rnd), 'tienda');

    // Evoluciones de habilidad: una temprana y otra tardía.
    poner(elegir(libres(1, 3), rnd), 'habilidad');
    poner(elegir(libres(4, ultima - 1), rnd), 'habilidad');

    // Cápsulas misteriosas.
    const objetos = 2 + Math.floor(rnd() * 2);
    for (let k = 0; k < objetos; k++) poner(elegir(libres(1, ultima - 1), rnd), 'objeto');

    // Resto: entrenamientos y Saibamen (la primera fila, más suave).
    for (const n of libres(1, ultima)) {
      const probCombate = n.fila === 1 ? 0.3 : 0.45;
      poner(n, rnd() < probCombate ? 'saibaman' : 'entrenamiento');
    }
  }
}

function elegir<T>(lista: T[], rnd: Aleatorio): T {
  return lista[Math.floor(rnd() * lista.length)];
}
