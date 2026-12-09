/** Usable: se gasta al usarlo. Equipable: da su efecto mientras lo llevas. */
export type TipoObjeto = 'usable' | 'equipable';

export interface Objeto {
  id: string;
  nombre: string;
  tipo: TipoObjeto;
  descripcion: string;
  icono: string;
}
