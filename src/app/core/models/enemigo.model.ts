// =====================================================================
// MODELO DE ENEMIGO
// Rivales de los nodos de combate del mapa
// (se cargan de public/data/enemigos.json).
// =====================================================================

import { TipoNodo } from './mapa.model';
import { Animacion, Movimiento, Stats } from './personaje.model';

export interface Enemigo {
  id: string;
  nombre: string;
  /** Tipo de nodo del mapa en el que aparece (saibaman, minijefe o jefe). */
  nodo: TipoNodo;
  /**
   * Nivel fijo del enemigo. Es opcional: si no lo tiene (los Saibamen),
   * su nivel depende de la fila del mapa en la que está.
   */
  nivel?: number;
  /** Escala con la que se dibuja en el combate. */
  escala: number;
  /** Estadísticas en el nivel 1 (crecen con el nivel, igual que las del jugador). */
  stats: Stats;
  /** Su técnica de combate. */
  habilidad: Movimiento;
  /** Sus animaciones (idle, proyectil...). */
  animaciones?: Record<string, Animacion>;
  /** Si existe, usa las animaciones de ese personaje jugable (por ejemplo "vegeta"). */
  personaje?: string;
  /** true si su sprite mira a la derecha y hay que darle la vuelta para que mire al jugador. */
  espejo?: boolean;
}
