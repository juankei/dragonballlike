import { Component, ElementRef, computed, effect, input, output, viewChild } from '@angular/core';
import { Animacion } from '../../../core/models/personaje.model';

/**
 * Dibuja una animación de sprite. El propio componente es un punto de tamaño 0
 * que coincide con los pies del personaje: colócalo donde quieras que pise.
 */
@Component({
  selector: 'app-sprite',
  templateUrl: './sprite.component.html',
  styleUrl: './sprite.component.scss',
})
export class SpriteComponent {
  readonly animacion = input.required<Animacion>();
  readonly escala = input(2);
  /** Cámbialo para volver a reproducir una animación que no es en bucle. */
  readonly reproduccion = input(0);
  readonly terminada = output<void>();

  private readonly lienzo = viewChild.required<ElementRef<HTMLElement>>('lienzo');

  protected readonly estilo = computed(() => {
    const a = this.animacion();
    const s = this.escala();
    return {
      width: `${a.ancho * s}px`,
      height: `${a.alto * s}px`,
      left: `${-a.anclaX * s}px`,
      top: `${-a.anclaY * s}px`,
      'background-image': `url('${a.src}')`,
      'background-size': `${a.ancho * a.frames * s}px ${a.alto * s}px`,
      '--fin': `${-a.ancho * a.frames * s}px`,
      '--n': a.frames,
      '--dur': `${a.frames / a.fps}s`,
      '--rep': a.loop ? 'infinite' : '1',
    };
  });

  constructor() {
    // Reinicia la animación CSS cuando cambia de animación o se pide repetirla.
    effect(() => {
      this.animacion();
      this.reproduccion();
      const el = this.lienzo().nativeElement;
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
    });
  }
}
