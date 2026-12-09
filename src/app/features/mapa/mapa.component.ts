import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { INFO_NODOS, InfoNodo } from '../../core/data/nodos';
import { NodoMapa } from '../../core/models/mapa.model';
import { DatosService } from '../../core/services/datos.service';
import { PartidaService } from '../../core/services/partida.service';
import { AvisoComponent } from '../../shared/components/aviso/aviso.component';
import { PanelObjetosComponent } from '../../shared/components/panel-objetos/panel-objetos.component';
import { SpriteComponent } from '../../shared/components/sprite/sprite.component';
import { VideoOverlayComponent } from '../../shared/components/video-overlay/video-overlay.component';

type EstadoArista = 'recorrida' | 'disponible' | 'bloqueada';

interface Arista {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  estado: EstadoArista;
}

/** Fondos del mapa por mundo (de momento solo existe la Tierra). */
const FONDOS: Record<string, string> = {
  tierra: 'images/mapas/tierra.png',
};

/** Vídeo que se reproduce al entrar en la cápsula de recuperación (dura 1 minuto). */
const VIDEO_RECUPERACION = 'video/video.mp4';

@Component({
  imports: [SpriteComponent, PanelObjetosComponent, AvisoComponent, VideoOverlayComponent],
  selector: 'app-mapa',
  styleUrl: './mapa.component.scss',
  templateUrl: './mapa.component.html',
})
export class MapaComponent {
  private router = inject(Router);
  private datos = inject(DatosService);
  private partida = inject(PartidaService);

  readonly mapa = computed(() => this.partida.mapa()!);
  readonly fondo = computed(() => FONDOS[this.mapa().mundoId] ?? FONDOS['tierra']);
  readonly actual = this.partida.actual;
  readonly recorrido = computed(() => new Set(this.partida.recorrido()));
  readonly disponibles = computed(() => {
    const actual = this.actual();
    return new Set(actual ? this.mapa().nodos[actual].hijos : []);
  });
  readonly nodoActual = computed(() => this.mapa().nodos[this.actual()!]);
  readonly inicio = computed(() => this.mapa().filas[0][0]);

  private readonly personajes = toSignal(this.datos.getPersonajes(), { initialValue: [] });
  readonly personaje = computed(() => {
    const lista = this.personajes();
    return lista.find((p) => p.id === this.partida.personajeId()) ?? lista[0];
  });

  readonly aristas = computed<Arista[]>(() => {
    const { filas, nodos } = this.mapa();
    const camino = this.partida.recorrido();
    const actual = this.actual();
    const tramo = (a: string, b: string) => camino.some((id, i) => id === a && camino[i + 1] === b);
    return filas.flat().flatMap((n) =>
      n.hijos.map((id) => {
        const h = nodos[id];
        const estado: EstadoArista = tramo(n.id, id) ? 'recorrida' : n.id === actual ? 'disponible' : 'bloqueada';
        return { x1: n.x, y1: n.y, x2: h.x, y2: h.y, estado };
      }),
    );
  });

  readonly nodos = computed(() =>
    this.mapa()
      .filas.flat()
      .filter((n) => n.tipo !== 'inicio'),
  );

  /** Aviso para los nodos cuyo evento todavía no está hecho. */
  readonly enObras = signal<InfoNodo | null>(null);

  constructor() {
    this.partida.asegurarPartida();
  }

  infoDe(n: NodoMapa): InfoNodo {
    return INFO_NODOS[n.tipo];
  }

  /** Vídeo que se está reproduciendo a pantalla completa (null si no hay ninguno). */
  readonly video = signal<string | null>(null);

  visitar(n: NodoMapa): void {
    if (!this.partida.mover(n.id)) return;
    switch (n.tipo) {
      case 'objeto':
        this.router.navigate(['/objeto']);
        break;
      case 'recuperacion':
        this.video.set(VIDEO_RECUPERACION);
        break;
      default:
        this.enObras.set(INFO_NODOS[n.tipo]);
    }
  }

  cerrarAviso(): void {
    this.enObras.set(null);
    this.partida.resolverEvento();
  }

  finVideo(): void {
    this.video.set(null);
    this.partida.resolverEvento();
    // TODO: recuperar todos los PS del equipo cuando exista el sistema de PS.
  }

  atras(): void {
    this.router.navigate(['/mundos']);
  }
}
