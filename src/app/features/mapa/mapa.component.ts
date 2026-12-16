// =====================================================================
// PANTALLA DEL MAPA
// Muestra el mapa de la partida: los nodos, los caminos entre ellos,
// el jugador, su equipo y su bolsa. Al pulsar un nodo, el jugador
// avanza hasta él y se lanza su evento (objeto, recuperación...).
// =====================================================================

import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { INFO_NODOS, InfoNodo } from '../../core/data/nodos';
import { NIVELES_ENTRENAMIENTO } from '../../core/data/progreso';
import { MapaGenerado, NodoMapa } from '../../core/models/mapa.model';
import { Personaje } from '../../core/models/personaje.model';
import { DatosService } from '../../core/services/datos.service';
import { CombateService } from '../../core/services/combate.service';
import { PartidaService } from '../../core/services/partida.service';
import { AvisoComponent } from '../../shared/components/aviso/aviso.component';
import { PanelObjetosComponent } from '../../shared/components/panel-objetos/panel-objetos.component';
import { SpriteComponent } from '../../shared/components/sprite/sprite.component';
import { VideoOverlayComponent } from '../../shared/components/video-overlay/video-overlay.component';

/**
 * Cómo se dibuja un camino (arista) entre dos nodos:
 * - recorrida: el jugador ya pasó por él.
 * - disponible: sale del nodo donde está el jugador (se puede tomar).
 * - bloqueada: cualquier otro.
 */
type EstadoArista = 'recorrida' | 'disponible' | 'bloqueada';

/** Una línea del mapa que une dos nodos: de (x1, y1) a (x2, y2), en %. */
interface Arista {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  estado: EstadoArista;
}

/** Ventanita que se enseña al llegar a un nodo (entrenamiento, combate, en obras...). */
interface AvisoMapa {
  titulo: string;
  /** Cada texto va en su propia línea. */
  lineas: string[];
}

/** Fondos del mapa por mundo (de momento solo existe la Tierra). */
const FONDOS: Record<string, string> = {
  tierra: 'images/mapas/tierra.png',
};

/** Vídeo que se reproduce al entrar en la cápsula de recuperación (dura 1 minuto). */
const VIDEO_RECUPERACION = 'video/heal.mp4';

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
  private combate = inject(CombateService);

  // ---------------------------------------------------------------
  // VALORES CALCULADOS (computed)
  // computed() crea un valor que se recalcula solo cuando cambian los
  // signals que usa. Angular necesita que le pasemos una función, por eso
  // se escribe "computed(() => ...)": "() => ..." es una función corta
  // (función flecha) que devuelve lo que hay a la derecha de la flecha.
  // Cuando el cálculo es largo, la flecha solo llama a un método privado
  // que está más abajo, en la sección CÁLCULOS.
  // ---------------------------------------------------------------

  /** Mapa de la partida en curso. */
  readonly mapa = computed(() => this.calcularMapa());
  /** Imagen de fondo del mapa según el mundo. */
  readonly fondo = computed(() => this.calcularFondo());
  /** Id del nodo donde está el jugador. */
  readonly actual = this.partida.actual;
  /** Ids de los nodos por los que ya ha pasado el jugador (un Set permite usar .has(id)). */
  readonly recorrido = computed(() => new Set(this.partida.recorrido()));
  /** Ids de los nodos a los que el jugador puede ir ahora. */
  readonly disponibles = computed(() => this.calcularDisponibles());
  /** Nodo donde está el jugador. */
  readonly nodoActual = computed(() => this.calcularNodoActual());
  /** Nivel del personaje en esta partida. */
  readonly nivel = this.partida.nivel;
  /** PS máximos del personaje en su nivel. */
  readonly psMax = computed(() => this.calcularPsMax());
  /** PS que le quedan (los máximos menos el daño recibido). */
  readonly ps = computed(() => Math.max(0, this.psMax() - this.partida.danoRecibido()));
  /** Técnica que usa ahora el personaje. */
  readonly habilidad = computed(() => this.personaje()?.habilidades[this.partida.nivelHabilidad() - 1]);
  /** Nodo de inicio (el único de la primera fila). */
  readonly inicio = computed(() => this.mapa().filas[0][0]);

  /**
   * Lista de personajes. toSignal() convierte el Observable del servicio en un
   * signal: empieza valiendo [] (initialValue) y se rellena cuando llegan los datos.
   */
  private readonly personajes = toSignal(this.datos.getPersonajes(), { initialValue: [] });
  /** Personaje elegido por el jugador (o el primero, si no eligió ninguno). */
  readonly personaje = computed(() => this.calcularPersonaje());

  /** Todos los caminos que se dibujan entre los nodos. */
  readonly aristas = computed(() => this.calcularAristas());

  /** Nodos que se dibujan como botones (todos menos el inicio). */
  readonly nodos = computed(() => this.calcularNodos());

  // ---------------------------------------------------------------
  // ESTADO DE LA PANTALLA (signals)
  // ---------------------------------------------------------------

  /** Aviso que se enseña al llegar a un nodo (null = sin aviso). */
  readonly aviso = signal<AvisoMapa | null>(null);

  /** Vídeo que se está reproduciendo a pantalla completa (null si no hay ninguno). */
  readonly video = signal<string | null>(null);

  constructor() {
    // Si se entra al mapa sin partida (o de otro mundo), se crea una nueva.
    this.partida.asegurarPartida();
  }

  // ---------------------------------------------------------------
  // MÉTODOS QUE USA LA PLANTILLA (HTML)
  // ---------------------------------------------------------------

  /** Nombre, descripción e icono de un nodo según su tipo. */
  infoDe(n: NodoMapa): InfoNodo {
    return INFO_NODOS[n.tipo];
  }

  /** Se ejecuta al pulsar un nodo: mueve al jugador y lanza el evento del nodo. */
  visitar(n: NodoMapa): void {
    // Si el nodo no está conectado con el actual, no se hace nada.
    if (!this.partida.mover(n.id)) {
      return;
    }
    switch (n.tipo) {
      case 'objeto':
        this.router.navigate(['/objeto']);
        break;
      case 'bolasDragon':
        // La pantalla del deseo reproduce primero el vídeo de Shenron.
        this.router.navigate(['/deseo']);
        break;
      case 'recuperacion':
        this.video.set(VIDEO_RECUPERACION);
        break;
      case 'entrenamiento':
        this.entrenar();
        break;
      case 'saibaman':
      case 'minijefe':
      case 'jefe':
        // Combate automático contra el enemigo del nodo.
        this.router.navigate(['/batalla']);
        break;
      case 'habilidad':
        this.evolucionar();
        break;
      default:
        // El resto de eventos aún no existen: se muestra el aviso "en obras".
        this.aviso.set({
          titulo: 'WORK IN PROGRESS',
          lineas: [INFO_NODOS[n.tipo].nombre + ' todavía está en construcción.'],
        });
    }
  }

  /**
   * Cierra el aviso y da el evento del nodo por terminado.
   * Si el jugador acaba de reunir las 7 Bolas de Dragón, va a pedir el deseo
   * (el evento se termina allí).
   */
  cerrarAviso(): void {
    this.aviso.set(null);
    if (this.partida.bolasCompletas()) {
      this.router.navigate(['/deseo']);
      return;
    }
    this.partida.resolverEvento();
  }

  /** Se ejecuta cuando termina el vídeo de la cápsula de recuperación. */
  finVideo(): void {
    this.video.set(null);
    this.partida.curar();
    this.partida.resolverEvento();
  }

  /** Vuelve a la pantalla de mundos. */
  atras(): void {
    this.router.navigate(['/mundos']);
  }

  // ---------------------------------------------------------------
  // EVENTOS DE LOS NODOS
  // ---------------------------------------------------------------

  /** Nodo de entrenamiento: sube un nivel. */
  private entrenar(): void {
    const subidos = this.partida.subirNiveles(NIVELES_ENTRENAMIENTO);
    let texto: string;
    if (subidos > 0) {
      texto = 'Has entrenado duro: subes a Nv. ' + this.nivel() + '.';
    } else {
      texto = 'Ya estás en el nivel máximo.';
    }
    this.aviso.set({ titulo: 'ENTRENAMIENTO', lineas: [texto] });
  }

  /** Nodo de evolución de habilidad: la técnica sube al siguiente nivel (1 → 2 → 3). */
  private evolucionar(): void {
    const habilidades = this.personaje().habilidades;
    const antes = habilidades[this.partida.nivelHabilidad() - 1];
    if (!this.partida.evolucionarHabilidad()) {
      this.aviso.set({
        titulo: 'EVOLUCIÓN DE HABILIDAD',
        lineas: [antes.nombre + ' ya está en su nivel máximo.'],
      });
      return;
    }
    const despues = habilidades[this.partida.nivelHabilidad() - 1];
    this.aviso.set({
      titulo: 'EVOLUCIÓN DE HABILIDAD',
      lineas: [
        '¡' + antes.nombre + ' evoluciona a ' + despues.nombre + '!',
        'Técnica de nivel ' + this.partida.nivelHabilidad() + ': potencia ' + despues.potencia + '.',
      ],
    });
  }

  // ---------------------------------------------------------------
  // CÁLCULOS (los usan los computed de arriba)
  // ---------------------------------------------------------------

  private calcularPsMax(): number {
    const p = this.personaje();
    if (p === undefined) {
      return 0; // los personajes todavía no han llegado
    }
    return this.combate.statsEnNivel(p.stats, this.nivel()).ps;
  }

  private calcularMapa(): MapaGenerado {
    // El "!" del final le dice a TypeScript "confía en mí, no es null".
    // Es así porque el constructor ya se asegura de que haya partida.
    return this.partida.mapa()!;
  }

  private calcularFondo(): string {
    const fondo = FONDOS[this.mapa().mundoId];
    // Si el mundo no tiene fondo propio, se usa el de la Tierra.
    if (fondo === undefined || fondo === null) {
      return FONDOS['tierra'];
    }
    return fondo;
  }

  private calcularDisponibles(): Set<string> {
    const actual = this.actual();
    if (actual) {
      // Los disponibles son los hijos del nodo actual.
      return new Set(this.mapa().nodos[actual].hijos);
    }
    return new Set();
  }

  private calcularNodoActual(): NodoMapa {
    // "!" igual que en calcularMapa(): siempre hay un nodo actual.
    return this.mapa().nodos[this.actual()!];
  }

  private calcularPersonaje(): Personaje {
    const lista = this.personajes();
    const elegido = this.partida.personajeId();
    // Buscar el personaje elegido en la lista.
    for (const p of lista) {
      if (p.id === elegido) {
        return p;
      }
    }
    // Si no se encuentra, se usa el primero.
    return lista[0];
  }

  private calcularAristas(): Arista[] {
    const mapa = this.mapa();
    const camino = this.partida.recorrido();
    const actual = this.actual();

    const aristas: Arista[] = [];
    // Recorrer todos los nodos, fila por fila...
    for (const fila of mapa.filas) {
      for (const n of fila) {
        // ...y crear una arista por cada hijo del nodo.
        for (const id of n.hijos) {
          const hijo = mapa.nodos[id];

          let estado: EstadoArista;
          if (this.esTramoRecorrido(camino, n.id, id)) {
            estado = 'recorrida';
          } else if (n.id === actual) {
            estado = 'disponible';
          } else {
            estado = 'bloqueada';
          }

          aristas.push({ x1: n.x, y1: n.y, x2: hijo.x, y2: hijo.y, estado: estado });
        }
      }
    }
    return aristas;
  }

  /** Dice si en el camino del jugador se fue directamente del nodo "a" al nodo "b". */
  private esTramoRecorrido(camino: string[], a: string, b: string): boolean {
    for (let i = 0; i < camino.length; i++) {
      if (camino[i] === a && camino[i + 1] === b) {
        return true;
      }
    }
    return false;
  }

  private calcularNodos(): NodoMapa[] {
    const resultado: NodoMapa[] = [];
    for (const fila of this.mapa().filas) {
      for (const n of fila) {
        // El inicio no se dibuja como botón (se marca aparte en el HTML).
        if (n.tipo !== 'inicio') {
          resultado.push(n);
        }
      }
    }
    return resultado;
  }
}
