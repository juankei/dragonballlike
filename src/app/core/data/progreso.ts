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

/** Minijuegos del nodo de entrenamiento. */
export type TipoMinijuego = 'golpe' | 'esquivar' | 'combo' | 'ki';

/**
 * Nota mínima (de 0 a 1) de cada minijuego de entrenamiento para subir
 * 2 niveles ("dos") o 1 nivel ("uno"). Por debajo de "uno" no se sube nada.
 */
export const NIVELES_ENTRENAMIENTO: Record<TipoMinijuego, { dos: number; uno: number }> = {
  golpe: { dos: 1, uno: 0.5 }, //    3/3 → 2 · 2/3 → 1 · 1/3 o 0/3 → 0
  esquivar: { dos: 1, uno: 0.5 }, // 10/10 → 2 · 5-9 → 1 · 0-4 → 0
  combo: { dos: 1, uno: 0.5 }, //    12/12 → 2 · 6-11 → 1 · 0-5 → 0
  ki: { dos: 0.9, uno: 0.5 }, //     90-100 % → 2 · 50-89 % → 1 · menos de 50 % → 0
};

/** Niveles que sube un minijuego de entrenamiento con la nota "nota". */
export function nivelesEntrenamiento(tipo: TipoMinijuego, nota: number): number {
  const regla = NIVELES_ENTRENAMIENTO[tipo];
  if (nota >= regla.dos) {
    return 2;
  }
  if (nota >= regla.uno) {
    return 1;
  }
  return 0;
}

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
