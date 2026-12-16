// =====================================================================
// MODELO DE PERSONAJE
// Datos de los personajes jugables (se cargan de public/data/personajes.json),
// junto con sus animaciones, movimientos y estadísticas.
// =====================================================================

/**
 * Una animación del personaje.
 * La imagen es una tira horizontal de fotogramas (dibujos) puestos uno al
 * lado del otro: public/sprites/<id>/<animacion>.png
 */
export interface Animacion {
  /** Ruta de la imagen con todos los fotogramas. */
  src: string;
  /** Cuántos fotogramas tiene la tira. */
  frames: number;
  /** Tamaño de cada fotograma en píxeles (sin escalar). */
  ancho: number;
  alto: number;
  /** Punto de apoyo (los pies) dentro del fotograma. */
  anclaX: number;
  anclaY: number;
  /** Fotogramas por segundo (velocidad de la animación). */
  fps: number;
  /** true si la animación vuelve a empezar al terminar. */
  loop: boolean;
}

/** Tipo de ataque: de energía (KI) o cuerpo a cuerpo (FISICO). */
export type CategoriaMovimiento = 'KI' | 'FISICO';

/** Un ataque o técnica del personaje. */
export interface Movimiento {
  id: string;
  nombre: string;
  categoria: CategoriaMovimiento;
  /** Fuerza del ataque. */
  potencia: number;
  /** Probabilidad de acertar. */
  precision: number;
  /** Clave dentro de Personaje.animaciones que se reproduce al usarlo. */
  animacion: string;
  /**
   * Clave de la animación del proyectil que sale volando hacia el rival.
   * Es opcional ("?"): las técnicas de rayo o de cuerpo a cuerpo no tienen.
   */
  proyectil?: string;
  descripcion: string;
}

/** Estadísticas de combate (en el nivel 1). */
export interface Stats {
  /** Puntos de salud: cuánto daño aguanta antes de caer. */
  ps: number;
  /** Daño que hace con cada golpe o técnica. */
  ataque: number;
  /** Decide quién ataca primero en cada turno. */
  velocidad: number;
}

export interface Personaje {
  id: string;
  nombre: string;
  raza: string;
  clase: string;
  /** Estrellas de la bola de dragón que acompaña a la tarjeta. */
  estrellas: number;
  /** Color principal del personaje (para la tarjeta). */
  color: string;
  stats: Stats;
  /**
   * Las 3 versiones de su técnica: habilidades[0] es la de nivel 1 (con la que empieza),
   * habilidades[1] la de nivel 2 y habilidades[2] la de nivel 3 (la más fuerte).
   * Se sube de nivel en los nodos de "Evolución de habilidad".
   */
  habilidades: Movimiento[];
  /**
   * Todas las animaciones del personaje, guardadas por nombre:
   * animaciones['idle'], animaciones['correr'], animaciones['golpe']...
   * Record<string, Animacion> = objeto con claves de texto y valores Animacion.
   * Nombres posibles: idle, correr, dash, salto, defensa, golpe, ataque,
   * dano, aura, victoria, derrota...
   */
  animaciones: Record<string, Animacion>;
}
