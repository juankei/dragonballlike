import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { INFO_NODOS, InfoNodo } from '../../core/data/nodos';
import { NodoMapa } from '../../core/models/mapa.model';
import { DatosService } from '../../core/services/datos.service';
import { MapaService } from '../../core/services/mapa.service';
import { PartidaService } from '../../core/services/partida.service';
import { SpriteComponent } from '../../shared/components/sprite/sprite.component';
import { VideoOverlayComponent } from '../../shared/components/video-overlay/video-overlay.component';

interface Arista {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Camino que sale del nodo actual hacia un nodo al que puedes ir. */
  disponible: boolean;
}

/** Fondos del mapa por mundo (de momento solo existe la Tierra). */
const FONDOS: Record<string, string> = {
  tierra: 'images/mapas/tierra.png',
};

/** Vídeo que se reproduce al entrar en la cápsula de recuperación (dura 1 minuto). */
const VIDEO_RECUPERACION = 'video/video.mp4';

@Component({
  imports: [SpriteComponent, VideoOverlayComponent],
  selector: 'app-mapa',
  styleUrl: './mapa.component.scss',
  templateUrl: './mapa.component.html',
})
export class MapaComponent {
  private router = inject(Router);
  private datos = inject(DatosService);
  private partida = inject(PartidaService);
  private generador = inject(MapaService);

  readonly info = INFO_NODOS;
  readonly bolas = [1, 2, 3, 4, 5, 6, 7];

  /** Cada vez que entras al mapa se genera uno nuevo. */
  readonly mapa = signal(this.generador.generar(this.partida.mundoId()));
  readonly fondo = computed(() => FONDOS[this.mapa().mundoId] ?? FONDOS['tierra']);

  private readonly personajes = toSignal(this.datos.getPersonajes(), { initialValue: [] });
  readonly personaje = computed(() => {
    const lista = this.personajes();
    return lista.find((p) => p.id === this.partida.personajeId()) ?? lista[0];
  });

  /** Nodo en el que está el jugador (de momento siempre el inicio). */
  readonly actual = signal('f0-0');
  readonly disponibles = computed(() => new Set(this.mapa().nodos[this.actual()].hijos));

  readonly aristas = computed<Arista[]>(() => {
    const { filas, nodos } = this.mapa();
    const actual = this.actual();
    return filas.flat().flatMap((n) =>
      n.hijos.map((id) => {
        const h = nodos[id];
        return { x1: n.x, y1: n.y, x2: h.x, y2: h.y, disponible: n.id === actual };
      }),
    );
  });

  readonly nodos = computed(() =>
    this.mapa()
      .filas.flat()
      .filter((n) => n.tipo !== 'inicio'),
  );

  infoDe(n: NodoMapa): InfoNodo {
    return INFO_NODOS[n.tipo];
  }

  /** Vídeo que se está reproduciendo a pantalla completa (null si no hay ninguno). */
  readonly video = signal<string | null>(null);

  visitar(n: NodoMapa): void {
    if (!this.disponibles().has(n.id)) return;
    if (n.tipo === 'recuperacion') {
      this.video.set(VIDEO_RECUPERACION);
      return;
    }
    // TODO: moverse al nodo y abrir su evento (combate, tienda, entrenamiento...).
  }

  finVideo(): void {
    this.video.set(null);
    // TODO: recuperar todos los PS del equipo cuando exista el sistema de PS.
  }

  atras(): void {
    this.router.navigate(['/mundos']);
  }
}
