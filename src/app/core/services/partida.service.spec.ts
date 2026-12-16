import { TestBed } from '@angular/core/testing';
import { NIVEL_MAXIMO } from '../data/progreso';
import { PartidaService, TOTAL_BOLAS, ZENIS_INICIALES } from './partida.service';

describe('PartidaService', () => {
  let partida: PartidaService;

  beforeEach(() => {
    partida = TestBed.inject(PartidaService);
    partida.nuevaPartida();
  });

  it('empieza en el nodo de inicio con la bolsa vacía', () => {
    expect(partida.actual()).toBe('f0-0');
    expect(partida.inventario()).toEqual([]);
  });

  it('solo deja moverse a nodos conectados con el actual', () => {
    expect(partida.mover('f3-0')).toBe(false);
    expect(partida.mover('f1-1')).toBe(true);
    expect(partida.actual()).toBe('f1-1');
    expect(partida.recorrido()).toEqual(['f0-0', 'f1-1']);
    // No se puede volver atrás ni saltar filas.
    expect(partida.mover('f1-0')).toBe(false);
    expect(partida.mover('f0-0')).toBe(false);
  });

  it('marca el nodo como pendiente hasta resolver su evento', () => {
    partida.mover('f1-0');
    expect(partida.nodoPendiente()).toBe('f1-0');
    partida.resolverEvento();
    expect(partida.nodoPendiente()).toBeNull();
  });

  it('guarda los objetos en la bolsa', () => {
    partida.anadirObjeto('manzana');
    partida.anadirObjeto('manzana');
    expect(partida.inventario()).toEqual(['manzana', 'manzana']);
  });

  it('empieza con 100 zenis y en el nivel 1', () => {
    expect(partida.zenis()).toBe(ZENIS_INICIALES);
    expect(partida.zenis()).toBe(100);
    expect(partida.nivel()).toBe(1);
  });

  it('suma zenis y niveles, y los reinicia en cada partida nueva', () => {
    partida.anadirZenis(1000);
    partida.subirNiveles(10);
    expect(partida.zenis()).toBe(1100);
    expect(partida.nivel()).toBe(11);
    partida.nuevaPartida();
    expect(partida.zenis()).toBe(100);
    expect(partida.nivel()).toBe(1);
  });

  it('no pasa del nivel 100', () => {
    partida.subirNiveles(95);
    expect(partida.subirNiveles(10)).toBe(4);
    expect(partida.nivel()).toBe(NIVEL_MAXIMO);
  });

  it('cada combate sube sus niveles: Saibaman 2, Nappa 3 y Vegeta 4', () => {
    const nuncaBola = () => 0.99;
    expect(partida.ganarCombate('saibaman', nuncaBola)).toEqual({ niveles: 2, bola: null });
    expect(partida.ganarCombate('minijefe', nuncaBola)).toEqual({ niveles: 3, bola: null });
    expect(partida.ganarCombate('jefe', nuncaBola)).toEqual({ niveles: 4, bola: null });
    expect(partida.nivel()).toBe(1 + 2 + 3 + 4);
    expect(partida.bolasDragon()).toEqual([]);
  });

  it('suelta una Bola de Dragón con un 1 %, un 5 % y un 10 %', () => {
    // Justo por debajo de la probabilidad: suelta bola. Justo por encima: no.
    expect(partida.ganarCombate('saibaman', () => 0.009).bola).not.toBeNull();
    expect(partida.ganarCombate('saibaman', () => 0.011).bola).toBeNull();
    expect(partida.ganarCombate('minijefe', () => 0.049).bola).not.toBeNull();
    expect(partida.ganarCombate('minijefe', () => 0.051).bola).toBeNull();
    expect(partida.ganarCombate('jefe', () => 0.099).bola).not.toBeNull();
    expect(partida.ganarCombate('jefe', () => 0.101).bola).toBeNull();
    expect(partida.bolasDragon().length).toBe(3);
  });

  it('la técnica evoluciona de nivel 1 a 3 y no pasa de ahí', () => {
    expect(partida.nivelHabilidad()).toBe(1);
    expect(partida.evolucionarHabilidad()).toBe(true);
    expect(partida.evolucionarHabilidad()).toBe(true);
    expect(partida.nivelHabilidad()).toBe(3);
    expect(partida.evolucionarHabilidad()).toBe(false);
    expect(partida.nivelHabilidad()).toBe(3);
    partida.nuevaPartida();
    expect(partida.nivelHabilidad()).toBe(1);
  });

  it('guarda el daño de un combate y la cápsula de recuperación lo cura', () => {
    partida.guardarPs(15, 24);
    expect(partida.danoRecibido()).toBe(9);
    partida.curar();
    expect(partida.danoRecibido()).toBe(0);
  });

  it('terminar la partida borra el mapa', () => {
    partida.terminarPartida();
    expect(partida.mapa()).toBeNull();
    expect(partida.actual()).toBeNull();
  });

  it('no repite bolas y avisa al reunir las 7', () => {
    for (let i = 0; i < TOTAL_BOLAS; i++) {
      expect(partida.bolasCompletas()).toBe(false);
      partida.conseguirBola();
    }
    expect(partida.bolasDragon().slice().sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(partida.bolasCompletas()).toBe(true);
    expect(partida.conseguirBola()).toBeNull();
    partida.vaciarBolas();
    expect(partida.bolasDragon()).toEqual([]);
  });
});
