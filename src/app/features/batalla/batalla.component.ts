// =====================================================================
// PANTALLA DE BATALLA
// Combate automático contra el enemigo del nodo (Saibaman, Nappa o
// Vegeta). CombateService simula el combate entero al empezar y esta
// pantalla lo reproduce turno a turno con animaciones: el atacante usa
// su técnica (acercándose si no llega), el proyectil vuela, el golpe
// hace temblar al rival y su barra de PS baja.
// Al terminar se aplica el resultado: los PS que le quedan al jugador,
// los niveles y la posible Bola de Dragón (o el fin de la partida).
// =====================================================================

import { Component, DestroyRef, ElementRef, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Lado, Luchador, ResultadoSimulacion, Turno } from '../../core/models/combate.model';
import { Enemigo } from '../../core/models/enemigo.model';
import { NodoMapa } from '../../core/models/mapa.model';
import { Animacion, Movimiento, Personaje } from '../../core/models/personaje.model';
import { CombateService } from '../../core/services/combate.service';
import { DatosService } from '../../core/services/datos.service';
import { PartidaService } from '../../core/services/partida.service';
import { AvisoComponent } from '../../shared/components/aviso/aviso.component';
import { BarraVidaComponent } from '../../shared/components/barra-vida/barra-vida.component';
import { SpriteComponent } from '../../shared/components/sprite/sprite.component';

/** Fondos de combate por mundo (de momento solo existe la Tierra). */
const FONDOS: Record<string, string> = {
  tierra: 'images/pelea/tierra.png',
};

/** Posición horizontal (en % del recuadro) de cada luchador. */
const POSICION: Record<Lado, number> = { jugador: 22, rival: 78 };

/** Lo que se necesita para dibujar a un luchador. */
interface VistaLuchador {
  nombre: string;
  nivel: number;
  psMax: number;
  escala: number;
  /** true si hay que darle la vuelta al sprite para que mire al otro lado. */
  espejo: boolean;
  animaciones: Record<string, Animacion>;
  habilidad: Movimiento;
}

/** Cómo está ahora mismo un luchador en pantalla. */
interface EstadoLuchador {
  animacion: Animacion;
  /** Sube para volver a reproducir la animación desde el principio. */
  reproduccion: number;
  /** Posición horizontal en %. */
  x: number;
  golpeado: boolean;
  caido: boolean;
}

/** Proyectil que vuela de un luchador al otro. */
interface Proyectil {
  animacion: Animacion;
  x: number;
  espejo: boolean;
}

/** Texto que sale flotando al recibir un golpe ("-12" o "FALLA"). */
interface TextoGolpe {
  id: number;
  lado: Lado;
  texto: string;
}

/** Ventana final del combate. */
interface Resultado {
  titulo: string;
  lineas: string[];
  boton: string;
  bola: number | null;
}

@Component({
  imports: [SpriteComponent, BarraVidaComponent, AvisoComponent],
  selector: 'app-batalla',
  templateUrl: './batalla.component.html',
  styleUrl: './batalla.component.scss',
})
export class BatallaComponent {
  private router = inject(Router);
  private datos = inject(DatosService);
  private partida = inject(PartidaService);
  private combate = inject(CombateService);

  private personajes = toSignal(this.datos.getPersonajes(), { initialValue: [] });
  private enemigos = toSignal(this.datos.getEnemigos(), { initialValue: [] });

  /** Recuadro del combate (para medir su ancho). */
  private arena = viewChild<ElementRef<HTMLElement>>('arena');

  // ---------------------------------------------------------------
  // ESTADO DE LA PANTALLA (signals)
  // ---------------------------------------------------------------

  readonly fondo = FONDOS[this.partida.mundoId()] ?? FONDOS['tierra'];
  readonly jugador = signal<VistaLuchador | null>(null);
  readonly rival = signal<VistaLuchador | null>(null);
  readonly estadoJugador = signal<EstadoLuchador | null>(null);
  readonly estadoRival = signal<EstadoLuchador | null>(null);
  readonly psJugador = signal(0);
  readonly psRival = signal(0);
  readonly proyectil = signal<Proyectil | null>(null);
  readonly golpes = signal<TextoGolpe[]>([]);
  readonly mensaje = signal('');
  readonly resultado = signal<Resultado | null>(null);
  /** false cuando el combate ya ha terminado (se oculta SALTAR). */
  readonly enCurso = signal(true);

  /** Datos del combate que no se dibujan. */
  private nodo: NodoMapa | null = null;
  private luchadorJugador: Luchador | null = null;
  private simulacion: ResultadoSimulacion | null = null;
  private preparado = false;
  private terminado = false;
  /** true al pulsar SALTAR (o al salir de la pantalla): las esperas dejan de esperar. */
  private saltando = false;
  private contadorGolpes = 0;

  constructor() {
    // Solo se llega aquí desde un nodo de combate del mapa.
    if (!this.partida.nodoPendiente()) {
      this.router.navigate(['/mapa']);
    }
    // Si se sale de la pantalla a mitad de combate, se corta la reproducción.
    inject(DestroyRef).onDestroy(() => (this.saltando = true));

    // effect() se ejecuta cada vez que cambian los signals que lee. Aquí espera
    // a que lleguen personajes y enemigos; untracked() hace que lo de dentro
    // no cuente como dependencia, para que el combate se prepare una sola vez.
    effect(() => {
      const personajes = this.personajes();
      const enemigos = this.enemigos();
      if (personajes.length > 0 && enemigos.length > 0) {
        untracked(() => this.preparar(personajes, enemigos));
      }
    });
  }

  // ---------------------------------------------------------------
  // MÉTODOS QUE USA LA PLANTILLA (HTML)
  // ---------------------------------------------------------------

  /** Posición horizontal del texto de un golpe. */
  xDe(lado: Lado): number {
    return POSICION[lado];
  }

  /** SALTAR: muestra directamente el final del combate. */
  saltar(): void {
    this.saltando = true;
    this.terminar();
  }

  /** Cierra la ventana final y sigue según el resultado. */
  cerrarResultado(): void {
    const sim = this.simulacion;
    if (sim === null || this.nodo === null) {
      return;
    }
    if (sim.ganador === 'rival') {
      // Derrota: se acaba la partida.
      this.partida.terminarPartida();
      this.router.navigate(['/mundos']);
      return;
    }
    if (this.partida.bolasCompletas()) {
      // Con las 7 Bolas de Dragón se pide el deseo (el evento se termina allí).
      this.router.navigate(['/deseo']);
      return;
    }
    this.partida.resolverEvento();
    if (this.nodo.tipo === 'jefe') {
      // TODO: desbloquear el siguiente mundo (Namek) al vencer a Vegeta.
      this.router.navigate(['/mundos']);
    } else {
      this.router.navigate(['/mapa']);
    }
  }

  // ---------------------------------------------------------------
  // PREPARACIÓN
  // ---------------------------------------------------------------

  /** Crea los dos luchadores, simula el combate y empieza a reproducirlo. */
  private preparar(personajes: Personaje[], enemigos: Enemigo[]): void {
    if (this.preparado) {
      return;
    }
    const mapa = this.partida.mapa();
    const nodoId = this.partida.nodoPendiente();
    if (mapa === null || nodoId === null) {
      return;
    }
    const nodo = mapa.nodos[nodoId];
    let enemigo: Enemigo | undefined = undefined;
    for (const e of enemigos) {
      if (e.nodo === nodo.tipo) {
        enemigo = e;
      }
    }
    if (enemigo === undefined) {
      // No es un nodo de combate: se vuelve al mapa.
      this.router.navigate(['/mapa']);
      return;
    }
    this.preparado = true;
    this.nodo = nodo;

    // --- Jugador: su personaje, en su nivel y con los PS que le queden ---
    let personaje = personajes[0];
    for (const p of personajes) {
      if (p.id === this.partida.personajeId()) {
        personaje = p;
      }
    }
    const statsJugador = this.combate.statsEnNivel(personaje.stats, this.partida.nivel());
    const habilidad = personaje.habilidades[this.partida.nivelHabilidad() - 1];
    const jugador: Luchador = {
      nombre: personaje.nombre,
      nivel: this.partida.nivel(),
      stats: statsJugador,
      ps: Math.max(1, statsJugador.ps - this.partida.danoRecibido()),
      habilidad: habilidad,
    };

    // --- Rival: el enemigo del nodo, con todos sus PS ---
    const nivelRival = this.combate.nivelEnemigo(enemigo, nodo.fila);
    const statsRival = this.combate.statsEnNivel(enemigo.stats, nivelRival);
    const rival: Luchador = {
      nombre: enemigo.nombre,
      nivel: nivelRival,
      stats: statsRival,
      ps: statsRival.ps,
      habilidad: enemigo.habilidad,
    };
    // Animaciones del rival: las suyas o las de un personaje jugable (Vegeta).
    let animacionesRival = enemigo.animaciones ?? {};
    if (enemigo.personaje) {
      for (const p of personajes) {
        if (p.id === enemigo.personaje) {
          animacionesRival = p.animaciones;
        }
      }
    }

    this.luchadorJugador = jugador;
    this.simulacion = this.combate.simular(jugador, rival);

    this.jugador.set({
      nombre: jugador.nombre,
      nivel: jugador.nivel,
      psMax: statsJugador.ps,
      escala: 2,
      espejo: false,
      animaciones: personaje.animaciones,
      habilidad: habilidad,
    });
    this.rival.set({
      nombre: rival.nombre,
      nivel: nivelRival,
      psMax: statsRival.ps,
      escala: enemigo.escala,
      espejo: enemigo.espejo === true,
      animaciones: animacionesRival,
      habilidad: enemigo.habilidad,
    });
    this.psJugador.set(jugador.ps);
    this.psRival.set(rival.ps);
    this.estadoJugador.set(this.estadoInicial(personaje.animaciones['idle'], 'jugador'));
    this.estadoRival.set(this.estadoInicial(animacionesRival['idle'], 'rival'));

    this.reproducir();
  }

  private estadoInicial(idle: Animacion, lado: Lado): EstadoLuchador {
    return { animacion: idle, reproduccion: 0, x: POSICION[lado], golpeado: false, caido: false };
  }

  // ---------------------------------------------------------------
  // REPRODUCCIÓN DEL COMBATE
  // "async" permite usar "await esperar(ms)": la función se pausa ese
  // tiempo sin bloquear la página, y luego sigue por donde iba.
  // ---------------------------------------------------------------

  private async reproducir(): Promise<void> {
    this.mensaje.set('¡' + this.rival()!.nombre + ' te corta el paso!');
    await this.esperar(1400);
    for (const turno of this.simulacion!.turnos) {
      if (this.saltando) {
        break;
      }
      await this.jugarTurno(turno);
    }
    this.terminar();
  }

  /** Reproduce un ataque: acercarse, técnica, proyectil, golpe y volver. */
  private async jugarTurno(t: Turno): Promise<void> {
    const atacante = t.atacante;
    let objetivo: Lado;
    if (atacante === 'jugador') {
      objetivo = 'rival';
    } else {
      objetivo = 'jugador';
    }
    const vista = this.vistaDe(atacante);
    const hab = vista.habilidad;
    const idle = vista.animaciones['idle'];
    const anim = vista.animaciones[hab.animacion] ?? idle;

    this.mensaje.set(vista.nombre + ' usa ' + hab.nombre + '.');
    // Las animaciones en bucle (los enemigos del mapa) no tienen final: se dejan medio segundo.
    let duracion: number;
    if (anim.loop) {
      duracion = 500;
    } else {
      duracion = (anim.frames / anim.fps) * 1000;
    }

    // Si la técnica no es un proyectil y no llega al rival, el atacante se acerca.
    let avance = 0;
    if (!hab.proyectil) {
      avance = this.avanceNecesario(anim, vista.escala);
    }
    if (avance > 0) {
      this.cambiarEstado(atacante, { x: this.xConAvance(atacante, avance) });
      await this.esperar(260);
    }

    this.cambiarEstado(atacante, { animacion: anim, reproduccion: this.estadoDe(atacante).reproduccion + 1 });
    if (hab.proyectil) {
      await this.esperar(duracion * 0.55);
      await this.lanzarProyectil(atacante, vista.animaciones[hab.proyectil]);
      this.impacto(t, objetivo);
      await this.esperar(duracion * 0.45);
    } else {
      await this.esperar(duracion * 0.65);
      this.impacto(t, objetivo);
      await this.esperar(duracion * 0.35);
    }

    // Vuelta a la posición inicial.
    this.cambiarEstado(atacante, { animacion: idle, x: POSICION[atacante] });
    await this.esperar(500);
    this.cambiarEstado(objetivo, { golpeado: false });
  }

  /** El golpe llega: el objetivo tiembla, sale el daño y baja su barra de PS. */
  private impacto(t: Turno, objetivo: Lado): void {
    if (this.saltando) {
      return;
    }
    let texto: string;
    if (t.acierto) {
      texto = '-' + t.dano;
      this.cambiarEstado(objetivo, { golpeado: true });
    } else {
      texto = 'FALLA';
    }
    this.psJugador.set(t.psJugador);
    this.psRival.set(t.psRival);

    this.contadorGolpes++;
    const golpe: TextoGolpe = { id: this.contadorGolpes, lado: objetivo, texto: texto };
    const lista = this.golpes().slice();
    lista.push(golpe);
    this.golpes.set(lista);
    // El texto desaparece al cabo de un segundo.
    setTimeout(() => this.golpes.set(this.golpes().filter((g) => g.id !== golpe.id)), 1000);
  }

  /** Hace volar el proyectil desde el atacante hasta el objetivo. */
  private async lanzarProyectil(atacante: Lado, animacion: Animacion | undefined): Promise<void> {
    if (animacion === undefined || this.saltando) {
      return;
    }
    let desde: number;
    let hasta: number;
    if (atacante === 'jugador') {
      desde = POSICION.jugador + 6;
      hasta = POSICION.rival - 4;
    } else {
      desde = POSICION.rival - 6;
      hasta = POSICION.jugador + 4;
    }
    this.proyectil.set({ animacion: animacion, x: desde, espejo: atacante === 'rival' });
    await this.esperar(30); // un instante para que el navegador lo dibuje antes de moverlo
    this.proyectil.set({ animacion: animacion, x: hasta, espejo: atacante === 'rival' });
    await this.esperar(380);
    this.proyectil.set(null);
  }

  /** Final del combate: quién cae, quién celebra y la ventana con el resultado. */
  private terminar(): void {
    if (this.terminado || this.simulacion === null) {
      return;
    }
    this.terminado = true;
    this.enCurso.set(false);
    this.proyectil.set(null);

    const sim = this.simulacion;
    const ultimo = sim.turnos[sim.turnos.length - 1];
    this.psJugador.set(ultimo.psJugador);
    this.psRival.set(ultimo.psRival);

    let ganador: Lado;
    let perdedor: Lado;
    if (sim.ganador === 'jugador') {
      ganador = 'jugador';
      perdedor = 'rival';
    } else {
      ganador = 'rival';
      perdedor = 'jugador';
    }
    const vGanador = this.vistaDe(ganador);
    const vPerdedor = this.vistaDe(perdedor);
    this.cambiarEstado(ganador, {
      animacion: vGanador.animaciones['victoria'] ?? vGanador.animaciones['idle'],
      reproduccion: this.estadoDe(ganador).reproduccion + 1,
      x: POSICION[ganador],
      golpeado: false,
    });
    this.cambiarEstado(perdedor, {
      animacion: vPerdedor.animaciones['derrota'] ?? vPerdedor.animaciones['idle'],
      reproduccion: this.estadoDe(perdedor).reproduccion + 1,
      x: POSICION[perdedor],
      golpeado: false,
      caido: vPerdedor.animaciones['derrota'] === undefined, // sin animación de derrota, cae con CSS
    });
    this.mensaje.set(vPerdedor.nombre + ' ha caído.');

    this.aplicarResultado();
  }

  /** Guarda en la partida lo que ha pasado y prepara la ventana final. */
  private aplicarResultado(): void {
    const sim = this.simulacion!;
    const rival = this.rival()!;
    if (sim.ganador === 'rival') {
      this.mostrarResultado({
        titulo: '¡DERROTA!',
        lineas: [rival.nombre + ' te ha derrotado.', 'Tu aventura termina aquí.'],
        boton: 'VOLVER',
        bola: null,
      });
      return;
    }

    // Victoria: se guardan los PS que quedan y se dan las recompensas.
    this.partida.guardarPs(sim.psFinalJugador, this.luchadorJugador!.stats.ps);
    const recompensa = this.partida.ganarCombate(this.nodo!.tipo);
    const lineas: string[] = [];
    lineas.push('Has derrotado a ' + rival.nombre + '.');
    if (recompensa.niveles > 0) {
      lineas.push('Subes ' + recompensa.niveles + ' niveles: ahora eres Nv. ' + this.partida.nivel() + '.');
    }
    if (recompensa.bola !== null) {
      lineas.push('¡Ha soltado la Bola de Dragón de ' + recompensa.bola + ' estrellas!');
    }
    let titulo = '¡VICTORIA!';
    if (this.nodo!.tipo === 'jefe') {
      titulo = '¡MUNDO COMPLETADO!';
    }
    this.mostrarResultado({ titulo: titulo, lineas: lineas, boton: 'CONTINUAR', bola: recompensa.bola });
  }

  /** Enseña la ventana final después de un momento (o al instante si se ha saltado). */
  private async mostrarResultado(r: Resultado): Promise<void> {
    if (!this.saltando) {
      await this.esperar(1400);
    }
    this.resultado.set(r);
  }

  // ---------------------------------------------------------------
  // AYUDAS
  // ---------------------------------------------------------------

  /** Espera "ms" milisegundos (o nada, si se ha pulsado SALTAR). */
  private esperar(ms: number): Promise<void> {
    if (this.saltando) {
      return Promise.resolve();
    }
    return new Promise((resolver) => setTimeout(resolver, ms));
  }

  private vistaDe(lado: Lado): VistaLuchador {
    if (lado === 'jugador') {
      return this.jugador()!;
    }
    return this.rival()!;
  }

  private estadoDe(lado: Lado): EstadoLuchador {
    if (lado === 'jugador') {
      return this.estadoJugador()!;
    }
    return this.estadoRival()!;
  }

  /**
   * Cambia algunas propiedades del estado de un luchador.
   * Partial<EstadoLuchador> = un EstadoLuchador en el que todas las propiedades son opcionales.
   * { ...a, ...b } crea un objeto nuevo con lo de "a" y, encima, lo de "b".
   */
  private cambiarEstado(lado: Lado, cambios: Partial<EstadoLuchador>): void {
    const nuevo = { ...this.estadoDe(lado), ...cambios };
    if (lado === 'jugador') {
      this.estadoJugador.set(nuevo);
    } else {
      this.estadoRival.set(nuevo);
    }
  }

  /**
   * Cuánto (en % del ancho) tiene que avanzar el atacante para que su técnica
   * llegue al rival. El alcance de una animación es lo que mide por delante de los pies.
   */
  private avanceNecesario(anim: Animacion, escala: number): number {
    const ancho = this.arena()?.nativeElement.clientWidth ?? 900;
    const distancia = ((POSICION.rival - POSICION.jugador) / 100) * ancho;
    const alcance = (anim.ancho - anim.anclaX) * escala;
    const falta = distancia - alcance + 20; // +20 px para que el golpe se "meta" un poco
    if (falta <= 0) {
      return 0;
    }
    // Nunca más cerca que un 10 % del rival.
    return Math.min((falta / ancho) * 100, POSICION.rival - POSICION.jugador - 10);
  }

  /** Posición del atacante después de avanzar "avance" % hacia el rival. */
  private xConAvance(lado: Lado, avance: number): number {
    if (lado === 'jugador') {
      return POSICION.jugador + avance;
    }
    return POSICION.rival - avance;
  }
}
