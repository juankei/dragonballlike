// =====================================================================
// INFORMACIÓN DE LOS NODOS DEL MAPA
// Para cada tipo de nodo: su nombre, su descripción y qué dibujo se usa.
// Lo usa la pantalla del mapa (features/mapa).
// =====================================================================

import { Animacion } from '../models/personaje.model';
import { TipoNodo } from '../models/mapa.model';

/**
 * Datos de un tipo de nodo.
 * Las propiedades con "?" (por ejemplo "icono?") son opcionales:
 * un nodo puede tenerlas o no.
 */
export interface InfoNodo {
  nombre: string;
  descripcion: string;
  /** Icono estático (public/images/...). */
  icono?: string;
  /** O bien un sprite animado, como los enemigos. */
  sprite?: Animacion;
  /** Escala de dibujado del sprite (pixel art). */
  escala: number;
  /** Tamaño de la caja del icono en px: la imagen se ajusta dentro, sea cual sea su resolución. */
  tamano?: number;
  /** Los nodos de combate se marcan en rojo al pasar el ratón. */
  combate?: boolean;
}

/**
 * Qué se dibuja y qué se cuenta de cada tipo de nodo del mapa.
 * Record<TipoNodo, InfoNodo> = objeto que tiene una clave por cada TipoNodo
 * (inicio, entrenamiento, saibaman...) y cuyo valor es un InfoNodo.
 * Si falta algún tipo, TypeScript da error.
 */
export const INFO_NODOS: Record<TipoNodo, InfoNodo> = {
  inicio: { nombre: 'Inicio', descripcion: 'Aquí empieza tu aventura.', escala: 1 },
  entrenamiento: {
    nombre: 'Entrenamiento',
    descripcion: 'Entrena para ganar nivel y poder.',
    icono: 'images/pesas.png',
    escala: 1,
    tamano: 56,
  },
  saibaman: {
    nombre: 'Saibaman',
    descripcion: 'Un Saibaman te cierra el paso.',
    sprite: { src: "sprites/mapa/saibaman.png", frames: 2, ancho: 35, alto: 31, anclaX: 17, anclaY: 30, fps: 3, loop: true },
    escala: 2,
    combate: true,
  },
  minijefe: {
    nombre: 'Nappa',
    descripcion: 'Minijefe: la mano derecha de Vegeta.',
    sprite: { src: "sprites/mapa/nappa.png", frames: 2, ancho: 38, alto: 45, anclaX: 19, anclaY: 44, fps: 3, loop: true },
    escala: 2,
    combate: true,
  },
  jefe: {
    nombre: 'Vegeta',
    descripcion: 'Jefe final: el príncipe Saiyan.',
    sprite: { src: "sprites/mapa/vegeta.png", frames: 2, ancho: 28, alto: 46, anclaX: 14, anclaY: 45, fps: 2, loop: true },
    escala: 2.2,
    combate: true,
  },
  bolasDragon: {
    nombre: 'Bolas de Dragón',
    descripcion: 'Shenron te concederá un deseo.',
    icono: 'images/dragonBalls.png',
    escala: 1,
    tamano: 50,
  },
  tienda: {
    nombre: 'Capsule Corp.',
    descripcion: 'Compra objetos con tus zenis.',
    icono: 'images/nodos/capsuleCorp.png',
    escala: 1,
    tamano: 56,
  },
  recuperacion: {
    nombre: 'Cápsula de recuperación',
    descripcion: 'Recupera todos tus PS.',
    icono: 'images/nodos/recuperacion.png',
    escala: 1,
    tamano: 56,
  },
  objeto: {
    nombre: 'Cápsula misteriosa',
    descripcion: 'Elige uno de los objetos que guarda.',
    icono: 'images/nodos/objeto.png',
    escala: 1,
    tamano: 50,
  },
  habilidad: {
    nombre: 'Evolución de habilidad',
    descripcion: 'Tu técnica sube al siguiente nivel.',
    icono: 'images/nodos/habilidad.png',
    escala: 1,
    tamano: 50,
  },
};
