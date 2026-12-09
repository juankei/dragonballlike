export type TipoNodo =
  | 'inicio'
  | 'entrenamiento'
  | 'saibaman'
  | 'minijefe'
  | 'jefe'
  | 'bolasDragon'
  | 'tienda'
  | 'recuperacion'
  | 'objeto'
  | 'habilidad';

export interface NodoMapa {
  id: string;
  /** 0 = inicio (abajo); la última fila es el jefe (arriba). */
  fila: number;
  tipo: TipoNodo;
  /** Posición dentro del mapa, en % del ancho y del alto. */
  x: number;
  y: number;
  /** Nodos de la fila siguiente a los que se puede avanzar. */
  hijos: string[];
}

export interface MapaGenerado {
  mundoId: string;
  filas: NodoMapa[][];
  nodos: Record<string, NodoMapa>;
}
