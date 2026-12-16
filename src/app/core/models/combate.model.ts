// =====================================================================
// MODELO DE COMBATE
// Datos que usa CombateService para simular un combate automático
// y que la pantalla de batalla reproduce turno a turno.
// =====================================================================

import { Movimiento, Stats } from './personaje.model';

/** Cada uno de los dos bandos del combate. */
export type Lado = 'jugador' | 'rival';

/** Un participante del combate, ya con sus estadísticas en su nivel. */
export interface Luchador {
  nombre: string;
  nivel: number;
  /** Estadísticas en su nivel actual (stats.ps son sus PS máximos). */
  stats: Stats;
  /** PS con los que empieza el combate (el jugador puede llegar herido). */
  ps: number;
  /** La técnica que usa en cada turno. */
  habilidad: Movimiento;
}

/** Lo que pasa en un ataque. */
export interface Turno {
  /** Quién ataca. */
  atacante: Lado;
  /** false si el ataque ha fallado. */
  acierto: boolean;
  /** Daño hecho (0 si falla). */
  dano: number;
  /** PS de cada uno después del ataque. */
  psJugador: number;
  psRival: number;
}

/** El combate completo, de principio a fin. */
export interface ResultadoSimulacion {
  turnos: Turno[];
  ganador: Lado;
  /** PS del jugador al terminar. */
  psFinalJugador: number;
}
