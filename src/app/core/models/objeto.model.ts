// =====================================================================
// MODELO DE OBJETO
// Objetos que el jugador puede llevar en la bolsa
// (se cargan de public/data/objetos.json).
// =====================================================================

/**
 * Usable: se gasta al usarlo.
 * Equipable: da su efecto mientras lo llevas.
 * Tipo unión: solo puede valer uno de esos dos textos.
 */
export type TipoObjeto = 'usable' | 'equipable';

export interface Objeto {
  /** Identificador único, por ejemplo "manzana". */
  id: string;
  /** Nombre que se muestra en pantalla. */
  nombre: string;
  /** Si es usable o equipable. */
  tipo: TipoObjeto;
  /** Texto que explica qué hace el objeto. */
  descripcion: string;
  /** Ruta de la imagen del objeto. */
  icono: string;
}
