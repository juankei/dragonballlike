import { Component, DestroyRef, ElementRef, afterNextRender, inject, input, output, viewChild } from '@angular/core';
import { MusicaService } from '../../../core/services/musica.service';

/**
 * Reproduce un vídeo a pantalla completa por encima de todo, con un botón para saltarlo.
 * Emite `terminado` cuando el vídeo acaba, al pulsar Saltar o al pulsar Escape.
 */
@Component({
  selector: 'app-video-overlay',
  templateUrl: './video-overlay.component.html',
  styleUrl: './video-overlay.component.scss',
  host: { '(document:keydown.escape)': 'cerrar()' },
})
export class VideoOverlayComponent {
  readonly src = input.required<string>();
  readonly terminado = output<void>();

  private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>('video');
  private cerrado = false;

  constructor() {
    // La música de fondo se calla mientras suena el vídeo y vuelve al cerrarlo.
    const musica = inject(MusicaService);
    musica.pausar();
    inject(DestroyRef).onDestroy(() => musica.reanudar());

    afterNextRender(() => {
      const v = this.video().nativeElement;
      // Si el navegador bloquea el sonido, se reproduce en silencio antes que no reproducirse.
      v.play().catch(() => {
        v.muted = true;
        v.play().catch(() => this.cerrar());
      });
    });
  }

  cerrar(): void {
    if (this.cerrado) return;
    this.cerrado = true;
    this.video().nativeElement.pause();
    this.terminado.emit();
  }
}
