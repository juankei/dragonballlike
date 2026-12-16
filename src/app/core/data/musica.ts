// =====================================================================
// MÚSICA DE FONDO
// Qué canciones suenan en cada zona del juego. Los archivos van en
// public/audio/. Si un archivo no existe, se salta y suena el siguiente.
// =====================================================================

/** Zonas con su propia música. */
export type ZonaMusica = 'lobby' | 'mapa';

/** Canciones de cada zona (se reproducen en orden y vuelven a empezar). */
export const LISTAS_MUSICA: Record<ZonaMusica, string[]> = {
  lobby: ['audio/lobby-1.mp3', 'audio/lobby-2.mp3'],
  mapa: ['audio/mapa-1.mp3', 'audio/mapa-2.mp3', 'audio/mapa-3.mp3'],
};

/** Qué zona de música corresponde a cada ruta. Las rutas que no están aquí van en silencio. */
export const ZONA_POR_RUTA: Record<string, ZonaMusica> = {
  inicio: 'lobby',
  equipo: 'lobby',
  mundos: 'lobby',
  'seleccion-personaje': 'lobby',
  mapa: 'mapa',
  objeto: 'mapa',
  deseo: 'mapa',
  entrenamiento: 'mapa',
};

/** Volumen de la música (0 a 1). */
export const VOLUMEN_MUSICA = 0.2;
