import { TestBed } from '@angular/core/testing';
import { PartidaService } from './partida.service';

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
});
