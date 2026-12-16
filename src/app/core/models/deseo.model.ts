// =====================================================================
// MODELO DE DESEO
// Deseos que concede Shenron en el nodo de las Bolas de Dragón
// (se cargan de public/data/deseos.json).
// =====================================================================

/**
 * Qué da el deseo al elegirlo:
 * - zenis: suma "cantidad" zenis.
 * - niveles: sube "cantidad" niveles al personaje.
 * - objeto: da "cantidad" objetos al azar del catálogo.
 * Tipo unión: solo puede valer uno de esos tres textos.
 */
export type EfectoDeseo = 'zenis' | 'niveles' | 'objeto';

export interface Deseo {
  /** Identificador único, por ejemplo "millonario". */
  id: string;
  /** Lo que se le pide a Shenron, por ejemplo "¡Deseo ser millonario!". */
  nombre: string;
  /** Texto que explica el deseo. */
  descripcion: string;
  /** Ruta de la imagen del deseo. */
  icono: string;
  /** Qué da el deseo. */
  efecto: EfectoDeseo;
  /** Cuánto da (zenis, niveles u objetos). */
  cantidad: number;
}
