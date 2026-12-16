import { TestBed } from '@angular/core/testing';
import { MapaGenerado, TipoNodo } from '../models/mapa.model';
import { ESTRUCTURA, MapaService, PROB_BOLAS_DRAGON } from './mapa.service';

/** Aleatorio con semilla para que los tests sean reproducibles. */
function semilla(s: number) {
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const contar = (m: MapaGenerado, t: TipoNodo) => Object.values(m.nodos).filter((n) => n.tipo === t).length;

describe('MapaService', () => {
  let service: MapaService;
  const mapas: MapaGenerado[] = [];

  beforeEach(() => {
    service = TestBed.inject(MapaService);
    if (!mapas.length) for (let i = 1; i <= 300; i++) mapas.push(service.generar('tierra', semilla(i)));
  });

  it('siempre tiene la misma estructura y las mismas conexiones', () => {
    const forma = (m: MapaGenerado) =>
      JSON.stringify(m.filas.map((f) => f.map((n) => [n.x, n.y, n.hijos])));
    for (const m of mapas) {
      expect(m.filas.map((f) => f.length)).toEqual(ESTRUCTURA);
      expect(forma(m)).toBe(forma(mapas[0]));
    }
  });

  it('tiene un inicio abajo y a Vegeta arriba', () => {
    for (const m of mapas) {
      expect(m.filas[0].map((n) => n.tipo)).toEqual(['inicio']);
      expect(m.filas.at(-1)!.map((n) => n.tipo)).toEqual(['jefe']);
    }
  });

  it('pone la cápsula de recuperación y a Nappa a los lados del jefe', () => {
    for (const m of mapas) {
      const previa = m.filas.at(-2)!;
      expect(previa.map((n) => n.tipo).sort()).toEqual(['minijefe', 'recuperacion']);
      expect(contar(m, 'recuperacion')).toBe(1);
    }
  });

  it('tiene exactamente un Nappa, una tienda y como mucho unas Bolas de Dragón', () => {
    for (const m of mapas) {
      expect(contar(m, 'minijefe')).toBe(1);
      expect(contar(m, 'tienda')).toBe(1);
      expect(contar(m, 'bolasDragon')).toBeLessThanOrEqual(1);
    }
  });

  it('las Bolas de Dragón son raras: solo salen en algunos mapas', () => {
    const conBolas = mapas.filter((m) => contar(m, 'bolasDragon') === 1).length;
    const proporcion = conBolas / mapas.length;
    expect(proporcion).toBeGreaterThan(PROB_BOLAS_DRAGON - 0.1);
    expect(proporcion).toBeLessThan(PROB_BOLAS_DRAGON + 0.1);
  });

  it('las Bolas de Dragón tienen un único camino de entrada, custodiado', () => {
    for (const m of mapas) {
      const dragon = Object.values(m.nodos).find((n) => n.tipo === 'bolasDragon');
      if (!dragon) continue; // este mapa no tiene Bolas de Dragón
      const padres = Object.values(m.nodos).filter((n) => n.hijos.includes(dragon.id));
      expect(padres.length).toBe(1);
      expect(padres[0].tipo).toBe('saibaman');
    }
  });

  it('cambia el contenido de los nodos entre partidas', () => {
    const contenido = (m: MapaGenerado) => Object.values(m.nodos).map((n) => n.tipo).join();
    expect(new Set(mapas.map(contenido)).size).toBeGreaterThan(250);
  });

  it('todos los nodos tienen entrada y salida', () => {
    for (const m of mapas) {
      const conPadre = new Set(Object.values(m.nodos).flatMap((n) => n.hijos));
      for (const n of Object.values(m.nodos)) {
        if (n.tipo !== 'jefe') expect(n.hijos.length).toBeGreaterThan(0);
        if (n.tipo !== 'inicio') expect(conPadre.has(n.id)).toBe(true);
      }
    }
  });
});
