import { Service } from '@angular/core';
import { MapaGenerado, NodoMapa, TipoNodo } from '../models/mapa.model';

/** Generador de números aleatorios en [0, 1). Inyectable para tests. */
export type Aleatorio = () => number;

/** Filas totales del mapa: inicio + 8 intermedias + jefe. */
const FILAS = 10;
const Y_INICIO = 92;
const Y_JEFE = 17;

/**
 * Genera el mapa de un mundo siguiendo estas pautas:
 * - Inicio abajo y jefe (Vegeta) arriba, en el centro.
 * - La fila anterior al jefe tiene 2 nodos: la cápsula de recuperación y Nappa
 *   (minijefe), cada uno a un lado al azar.
 * - Capsule Corp. aparece una vez, hacia la mitad.
 * - Las Bolas de Dragón aparecen una vez, en un lateral, con un único camino
 *   de entrada y custodiadas por un Saibaman.
 * - 2 evoluciones de habilidad (una temprana y otra tardía) y 2-3 cápsulas misteriosas.
 * - El resto se reparte entre entrenamientos y Saibamen.
 * - Las conexiones nunca se cruzan y todo nodo tiene entrada y salida.
 */
@Service()
export class MapaService {
  generar(mundoId: string, rnd: Aleatorio = Math.random): MapaGenerado {
    const filas = this.crearFilas(rnd);
    for (let f = 0; f < filas.length - 1; f++) this.conectar(filas[f], filas[f + 1], rnd);
    this.asignarTipos(filas, rnd);

    const nodos: Record<string, NodoMapa> = {};
    filas.flat().forEach((n) => (nodos[n.id] = n));
    return { mundoId, filas, nodos };
  }

  private crearFilas(rnd: Aleatorio): NodoMapa[][] {
    const filas: NodoMapa[][] = [];
    for (let f = 0; f < FILAS; f++) {
      const extremo = f === 0 || f === FILAS - 1;
      const cantidad = extremo ? 1 : f === FILAS - 2 ? 2 : f === 1 ? elegir([2, 3], rnd) : elegir([3, 4, 4], rnd);
      const yBase = Y_INICIO - ((Y_INICIO - Y_JEFE) * f) / (FILAS - 1);
      const fila: NodoMapa[] = [];
      for (let i = 0; i < cantidad; i++) {
        const ancho = cantidad === 2 ? 46 : 70;
        const x = cantidad === 1 ? 50 : 50 - ancho / 2 + (ancho * i) / (cantidad - 1);
        fila.push({
          id: `f${f}-${i}`,
          fila: f,
          tipo: f === 0 ? 'inicio' : f === FILAS - 1 ? 'jefe' : 'entrenamiento',
          x: extremo ? x : x + (rnd() - 0.5) * 5,
          y: extremo ? yBase : yBase + (rnd() - 0.5) * 2,
          hijos: [],
        });
      }
      filas.push(fila);
    }
    return filas;
  }

  /** Une dos filas con una "escalera" monótona: así las líneas nunca se cruzan. */
  private conectar(a: NodoMapa[], b: NodoMapa[], rnd: Aleatorio): void {
    const pos = (i: number, n: number) => (i + 0.5) / n;
    const unir = (i: number, j: number) => {
      if (!a[i].hijos.includes(b[j].id)) a[i].hijos.push(b[j].id);
    };
    let i = 0;
    let j = 0;
    unir(0, 0);
    while (i < a.length - 1 || j < b.length - 1) {
      if (i === a.length - 1) j++;
      else if (j === b.length - 1) i++;
      else {
        const pi = pos(i + 1, a.length);
        const pj = pos(j + 1, b.length);
        if (Math.abs(pi - pj) < 0.1) {
          // Avance en diagonal: a veces añadimos un enlace extra (sigue sin cruzarse).
          if (rnd() < 0.35) rnd() < 0.5 ? unir(i, j + 1) : unir(i + 1, j);
          i++;
          j++;
        } else if (pi < pj) i++;
        else j++;
      }
      unir(i, j);
    }
  }

  private asignarTipos(filas: NodoMapa[][], rnd: Aleatorio): void {
    const ultima = filas.length - 2; // fila justo antes del jefe
    const libres = (desde: number, hasta: number) =>
      filas
        .slice(desde, hasta + 1)
        .flat()
        .filter((n) => !asignados.has(n.id));
    const asignados = new Set<string>();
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

    // Bolas de Dragón: en un lateral y con un único camino de entrada.
    const fDragon = 4 + Math.floor(rnd() * 2);
    const laterales = [filas[fDragon][0], filas[fDragon][filas[fDragon].length - 1]].filter(
      (n) => !asignados.has(n.id),
    );
    const dragon = elegir(laterales, rnd);
    if (dragon) {
      poner(dragon, 'bolasDragon');
      const padres = filas[fDragon - 1].filter((p) => p.hijos.includes(dragon.id));
      const guardian = padres.find((p) => p.hijos.length === 1) ?? padres[0];
      for (const p of padres) {
        if (p !== guardian && p.hijos.length > 1) p.hijos = p.hijos.filter((h) => h !== dragon.id);
      }
      if (!asignados.has(guardian.id)) poner(guardian, 'saibaman');
    }

    // Capsule Corp.: hacia la mitad.
    poner(elegir(libres(3, 5), rnd), 'tienda');

    // Evoluciones de habilidad: una temprana y otra tardía.
    poner(elegir(libres(2, 3), rnd), 'habilidad');
    poner(elegir(libres(5, ultima - 1), rnd), 'habilidad');

    // Cápsulas misteriosas.
    const objetos = 2 + Math.floor(rnd() * 2);
    for (let k = 0; k < objetos; k++) poner(elegir(libres(1, ultima - 1), rnd), 'objeto');

    // Resto: entrenamientos y Saibamen (la primera fila, más suave).
    for (const n of libres(1, ultima)) {
      const probCombate = n.fila === 1 ? 0.3 : 0.42;
      poner(n, rnd() < probCombate ? 'saibaman' : 'entrenamiento');
    }
  }
}

function elegir<T>(lista: T[], rnd: Aleatorio): T {
  return lista[Math.floor(rnd() * lista.length)];
}
