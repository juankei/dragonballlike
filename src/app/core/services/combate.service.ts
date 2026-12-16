// =====================================================================
// SERVICIO DE COMBATE
// Calcula las estadísticas según el nivel y simula un combate
// automático de principio a fin. La pantalla de batalla solo tiene
// que reproducir los turnos que devuelve simular().
// =====================================================================

import { Service } from '@angular/core';
import { CRECIMIENTO_POR_NIVEL } from '../data/progreso';
import { Lado, Luchador, ResultadoSimulacion, Turno } from '../models/combate.model';
import { Enemigo } from '../models/enemigo.model';
import { Stats } from '../models/personaje.model';
import { Aleatorio } from './mapa.service';

/** Tope de turnos, por si un combate no terminara nunca (no debería pasar). */
const MAX_TURNOS = 100;

@Service()
export class CombateService {
  /**
   * Estadísticas de un luchador en el nivel "nivel", a partir de las del nivel 1.
   * Cada nivel suma un CRECIMIENTO_POR_NIVEL (12 %) de las estadísticas base.
   */
  statsEnNivel(base: Stats, nivel: number): Stats {
    const factor = 1 + CRECIMIENTO_POR_NIVEL * (nivel - 1);
    return {
      ps: Math.round(base.ps * factor),
      ataque: Math.round(base.ataque * factor),
      velocidad: Math.round(base.velocidad * factor),
    };
  }

  /**
   * Nivel de un enemigo. Nappa y Vegeta tienen un nivel fijo; los Saibamen
   * son más fuertes cuanto más arriba están en el mapa (fila 1 = nivel 2,
   * fila 3 = nivel 5, fila 6 = nivel 10).
   */
  nivelEnemigo(enemigo: Enemigo, fila: number): number {
    if (enemigo.nivel !== undefined) {
      return enemigo.nivel;
    }
    return fila + 1 + Math.floor(fila / 2);
  }

  /**
   * Daño que hace un ataque: ATQ × potencia / 100, con una pequeña
   * variación al azar (entre el 85 % y el 100 %). Como mínimo, 1.
   */
  calcularDano(ataque: number, potencia: number, rnd: Aleatorio): number {
    const variacion = 0.85 + rnd() * 0.15;
    return Math.max(1, Math.round(((ataque * potencia) / 100) * variacion));
  }

  /**
   * Simula el combate completo entre el jugador y el rival.
   * En cada ronda ataca primero el que tenga más VEL (si empatan, el jugador),
   * y el combate acaba en cuanto alguno se queda a 0 PS.
   * Si no se pasa "rnd", se usa Math.random (en los tests se usa otro).
   */
  simular(jugador: Luchador, rival: Luchador, rnd: Aleatorio = Math.random): ResultadoSimulacion {
    // Orden de ataque de cada ronda según la velocidad.
    let orden: Lado[];
    if (jugador.stats.velocidad >= rival.stats.velocidad) {
      orden = ['jugador', 'rival'];
    } else {
      orden = ['rival', 'jugador'];
    }

    let psJugador = jugador.ps;
    let psRival = rival.ps;
    const turnos: Turno[] = [];

    while (turnos.length < MAX_TURNOS) {
      for (const atacante of orden) {
        // Quién ataca y quién recibe en este turno.
        let quienAtaca: Luchador;
        if (atacante === 'jugador') {
          quienAtaca = jugador;
        } else {
          quienAtaca = rival;
        }

        // ¿Acierta? La precisión es un porcentaje (100 = nunca falla).
        const acierto = rnd() * 100 < quienAtaca.habilidad.precision;
        let dano = 0;
        if (acierto) {
          dano = this.calcularDano(quienAtaca.stats.ataque, quienAtaca.habilidad.potencia, rnd);
        }

        // Restar el daño sin bajar de 0.
        if (atacante === 'jugador') {
          psRival = Math.max(0, psRival - dano);
        } else {
          psJugador = Math.max(0, psJugador - dano);
        }
        turnos.push({ atacante: atacante, acierto: acierto, dano: dano, psJugador: psJugador, psRival: psRival });

        if (psRival === 0) {
          return { turnos: turnos, ganador: 'jugador', psFinalJugador: psJugador };
        }
        if (psJugador === 0) {
          return { turnos: turnos, ganador: 'rival', psFinalJugador: 0 };
        }
      }
    }
    // Si se llega al tope de turnos, gana quien tenga más PS en proporción.
    let ganador: Lado;
    if (psJugador / jugador.stats.ps >= psRival / rival.stats.ps) {
      ganador = 'jugador';
    } else {
      ganador = 'rival';
    }
    return { turnos: turnos, ganador: ganador, psFinalJugador: psJugador };
  }
}
