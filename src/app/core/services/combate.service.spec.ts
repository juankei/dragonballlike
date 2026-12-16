import { TestBed } from '@angular/core/testing';
import { Luchador } from '../models/combate.model';
import { Enemigo } from '../models/enemigo.model';
import { CombateService } from './combate.service';

/** Aleatorio con semilla para que los tests sean reproducibles. */
function semilla(s: number) {
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const golpe = { id: 'g', nombre: 'Golpe', categoria: 'FISICO' as const, potencia: 50, precision: 100, animacion: 'idle', descripcion: '' };

function luchador(nombre: string, ps: number, ataque: number, velocidad: number): Luchador {
  return { nombre, nivel: 1, stats: { ps, ataque, velocidad }, ps, habilidad: golpe };
}

describe('CombateService', () => {
  let combate: CombateService;

  beforeEach(() => {
    combate = TestBed.inject(CombateService);
  });

  it('las estadísticas crecen un 12 % por nivel', () => {
    expect(combate.statsEnNivel({ ps: 10, ataque: 10, velocidad: 10 }, 1)).toEqual({ ps: 10, ataque: 10, velocidad: 10 });
    expect(combate.statsEnNivel({ ps: 10, ataque: 10, velocidad: 10 }, 11)).toEqual({ ps: 22, ataque: 22, velocidad: 22 });
  });

  it('los Saibamen suben de nivel con la fila; Nappa y Vegeta tienen nivel fijo', () => {
    const saibaman = { nivel: undefined } as Enemigo;
    expect(combate.nivelEnemigo(saibaman, 1)).toBe(2);
    expect(combate.nivelEnemigo(saibaman, 6)).toBe(10);
    expect(combate.nivelEnemigo({ nivel: 8 } as Enemigo, 7)).toBe(8);
  });

  it('el daño es ATQ × potencia / 100, entre el 85 % y el 100 %', () => {
    expect(combate.calcularDano(20, 50, () => 0.999)).toBe(10);
    expect(combate.calcularDano(20, 50, () => 0)).toBe(9); // 8,5 redondeado
    expect(combate.calcularDano(1, 1, () => 0)).toBe(1); // como mínimo 1
  });

  it('ataca primero el más rápido y termina cuando uno llega a 0 PS', () => {
    const r = combate.simular(luchador('Lento', 30, 10, 5), luchador('Rápido', 30, 10, 9), semilla(3));
    expect(r.turnos[0].atacante).toBe('rival');
    const ultimo = r.turnos[r.turnos.length - 1];
    expect(Math.min(ultimo.psJugador, ultimo.psRival)).toBe(0);
    // Los turnos se alternan.
    for (let i = 1; i < r.turnos.length; i++) {
      expect(r.turnos[i].atacante).not.toBe(r.turnos[i - 1].atacante);
    }
  });

  it('el jugador conserva los PS que le quedan', () => {
    const r = combate.simular(luchador('Goku', 40, 30, 10), luchador('Saibaman', 10, 4, 5), semilla(7));
    expect(r.ganador).toBe('jugador');
    expect(r.psFinalJugador).toBe(r.turnos[r.turnos.length - 1].psJugador);
    expect(r.psFinalJugador).toBeGreaterThan(0);
  });

  it('un rival mucho más fuerte gana', () => {
    const r = combate.simular(luchador('Goku', 10, 3, 5), luchador('Vegeta', 80, 40, 20), semilla(1));
    expect(r.ganador).toBe('rival');
    expect(r.psFinalJugador).toBe(0);
  });

  it('un ataque fallado no hace daño', () => {
    const fallon = { ...luchador('Fallón', 30, 10, 20), habilidad: { ...golpe, precision: 0 } };
    const r = combate.simular(fallon, luchador('Rival', 30, 10, 1), semilla(2));
    expect(r.turnos[0].acierto).toBe(false);
    expect(r.turnos[0].dano).toBe(0);
    expect(r.turnos[0].psRival).toBe(30);
  });
});
