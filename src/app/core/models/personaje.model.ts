/** Una tira horizontal de fotogramas (public/sprites/<id>/<animacion>.png). */
export interface Animacion {
  src: string;
  frames: number;
  /** Tamaño de cada fotograma en píxeles (sin escalar). */
  ancho: number;
  alto: number;
  /** Punto de apoyo (los pies) dentro del fotograma. */
  anclaX: number;
  anclaY: number;
  fps: number;
  loop: boolean;
}

export type CategoriaMovimiento = 'KI' | 'FISICO';

export interface Movimiento {
  id: string;
  nombre: string;
  categoria: CategoriaMovimiento;
  potencia: number;
  precision: number;
  costeKi: number;
  /** Clave dentro de Personaje.animaciones que se reproduce al usarlo. */
  animacion: string;
  descripcion: string;
}

export interface Stats {
  ps: number;
  ataque: number;
  ki: number;
  defensa: number;
  velocidad: number;
}

export interface Personaje {
  id: string;
  nombre: string;
  raza: string;
  clase: string;
  nivel: number;
  /** Estrellas de la bola de dragón que acompaña a la tarjeta. */
  estrellas: number;
  color: string;
  stats: Stats;
  movimientoInicial: Movimiento;
  /** idle, correr, dash, salto, defensa, golpe, ataque, dano, aura, victoria, derrota... */
  animaciones: Record<string, Animacion>;
}
