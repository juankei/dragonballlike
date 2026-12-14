// =====================================================================
// MODELO DEL MAPA
// Describe cómo son los datos del mapa de cada mundo: los nodos
// (casillas) y el mapa completo que genera MapaService.
// =====================================================================

/**
 * Tipos de nodo que pueden aparecer en el mapa.
 * Es un "tipo unión": una variable de tipo TipoNodo solo puede valer
 * uno de estos textos exactos (si escribes otro, TypeScript da error).
 */
export type TipoNodo =
  | 'inicio' // casilla de salida (abajo del todo)
  | 'entrenamiento' // entrenar para subir de nivel
  | 'saibaman' // combate contra un Saibaman
  | 'minijefe' // combate contra Nappa
  | 'jefe' // combate final contra Vegeta (arriba del todo)
  | 'bolasDragon' // las Bolas de Dragón
  | 'tienda' // Capsule Corp.
  | 'recuperacion' // cápsula que recupera los PS
  | 'objeto' // cápsula misteriosa con objetos
  | 'habilidad'; // mejora de la técnica del personaje

/** Una casilla del mapa. */
export interface NodoMapa {
  /** Identificador único, por ejemplo "f3-1" (fila 3, posición 1). */
  id: string;
  /** 0 = inicio (abajo); la última fila es el jefe (arriba). */
  fila: number;
  /** Qué hay en esta casilla. */
  tipo: TipoNodo;
  /** Posición dentro del mapa, en % del ancho y del alto. */
  x: number;
  y: number;
  /** Ids de los nodos de la fila siguiente a los que se puede avanzar. */
  hijos: string[];
}

/** El mapa completo de una partida. */
export interface MapaGenerado {
  /** Mundo al que pertenece este mapa (por ejemplo "tierra"). */
  mundoId: string;
  /**
   * Los nodos organizados por filas: filas[0] es la fila de inicio,
   * filas[1] la siguiente, etc. Es un array de arrays.
   */
  filas: NodoMapa[][];
  /**
   * Los mismos nodos, pero guardados por su id para encontrarlos rápido:
   * nodos['f3-1'] devuelve el nodo con id "f3-1".
   * Record<string, NodoMapa> significa "objeto cuyas claves son textos
   * y cuyos valores son NodoMapa".
   */
  nodos: Record<string, NodoMapa>;
}
