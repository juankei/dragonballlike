// =====================================================================
// PROGRESO DEL PERSONAJE
// Reglas de subida de nivel y recompensas de cada combate.
// Lo usan PartidaService y la pantalla del mapa.
// =====================================================================

import { TipoNodo } from '../models/mapa.model';

/** Nivel con el que empiezan todos los personajes. */
export const NIVEL_INICIAL = 1;
/** Nivel máximo: por mucho que se gane, no se pasa de aquí. */
export const NIVEL_MAXIMO = 100;

/**
 * Cuánto crecen las estadísticas por cada nivel (0.12 = un 12 % de las del nivel 1).
 * Por ejemplo, ATQ 10 en el nivel 1 es ATQ 22 en el nivel 11.
 */
export const CRECIMIENTO_POR_NIVEL = 0.12;

/** Nivel máximo de la técnica (1 = básica, 3 = definitiva). */
export const NIVEL_HABILIDAD_MAXIMO = 3;

/** Niveles que sube el nodo de entrenamiento. */
export const NIVELES_ENTRENAMIENTO = 1;

/** Lo que se gana al vencer un combate. */
export interface RecompensaCombate {
  /** Niveles que sube el personaje. */
  niveles: number;
  /** Probabilidad de que el enemigo suelte una Bola de Dragón (0.01 = 1 %). */
  probBola: number;
}

/**
 * Recompensa de cada tipo de nodo de combate.
 * Partial<Record<TipoNodo, ...>> = objeto que puede tener (o no) una clave
 * por cada TipoNodo: solo ponemos los nodos que son combates.
 */
export const RECOMPENSAS_COMBATE: Partial<Record<TipoNodo, RecompensaCombate>> = {
  saibaman: { niveles: 2, probBola: 0.01 },
  minijefe: { niveles: 3, probBola: 0.05 },
  jefe: { niveles: 4, probBola: 0.1 },
};
