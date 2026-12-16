// =====================================================================
// PIEZAS COMUNES DE LOS MINIJUEGOS DE ENTRENAMIENTO
// - Reloj: temporizadores y bucle por fotograma que se limpian solos
//   al salir de la pantalla.
// - Luchador: el personaje del jugador y la animación que está haciendo.
// =====================================================================

import { DestroyRef, computed, inject, signal } from '@angular/core';
import { TipoMinijuego, nivelesEntrenamiento } from '../../../core/data/progreso';
import { Animacion, Personaje } from '../../../core/models/personaje.model';

/**
 * Temporizadores de un minijuego. Se crea como campo del componente
 * ("private reloj = new Reloj()") y al destruirse el componente se para todo.
 */
export class Reloj {
  private esperas = new Set<number>();
  private fotograma = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.parar());
  }

  /** Ejecuta "accion" dentro de "ms" milisegundos. */
  despues(ms: number, accion: () => void): void {
    const id = window.setTimeout(() => {
      this.esperas.delete(id);
      accion();
    }, ms);
    this.esperas.add(id);
  }

  /** Ejecuta "paso" en cada fotograma; dt = segundos desde el fotograma anterior. */
  cadaFotograma(paso: (dt: number) => void): void {
    let anterior = performance.now();
    const siguiente = (ahora: number) => {
      // Si la pestaña estuvo en segundo plano, no se da un salto enorme.
      const dt = Math.min((ahora - anterior) / 1000, 0.1);
      anterior = ahora;
      paso(dt);
      this.fotograma = requestAnimationFrame(siguiente);
    };
    this.fotograma = requestAnimationFrame(siguiente);
  }

  /** Para el bucle y todas las esperas pendientes. */
  parar(): void {
    cancelAnimationFrame(this.fotograma);
    for (const id of this.esperas) {
      clearTimeout(id);
    }
    this.esperas.clear();
  }
}

/**
 * El personaje del jugador dentro de un minijuego.
 * hacer('golpe') reproduce esa animación una vez; al terminar, la plantilla
 * llama a descansar() y vuelve a "idle".
 */
export class Luchador {
  /** Animación actual (una clave de Personaje.animaciones). */
  private readonly nombre = signal('idle');
  /** true si la animación actual se repite sin parar. */
  private readonly bucle = signal(false);
  /** Se incrementa para volver a reproducir la misma animación. */
  readonly reproduccion = signal(0);

  /** Animación que hay que dibujar (si el personaje no la tiene, "idle"). */
  readonly animacion = computed(() => this.calcularAnimacion());

  constructor(private readonly personaje: () => Personaje) {}

  /** Reproduce la animación "nombre" (en bucle si se pide). */
  hacer(nombre: string, bucle = false): void {
    this.nombre.set(nombre);
    this.bucle.set(bucle);
    this.reproduccion.update((n) => n + 1);
  }

  /** Vuelve a la animación de reposo (si la actual no es en bucle). */
  descansar(): void {
    if (!this.bucle()) {
      this.nombre.set('idle');
    }
  }

  /** Celebra si la nota da para subir de nivel; si no, se lamenta. */
  celebrar(tipo: TipoMinijuego, nota: number): void {
    this.hacer(nivelesEntrenamiento(tipo, nota) > 0 ? 'victoria' : 'derrota');
  }

  private calcularAnimacion(): Animacion {
    const animaciones = this.personaje().animaciones;
    const a = animaciones[this.nombre()] ?? animaciones['idle'];
    return this.bucle() ? { ...a, loop: true } : a;
  }
}

/** Número entero al azar entre 0 y max - 1. */
export function azar(max: number): number {
  return Math.floor(Math.random() * max);
}
