// =====================================================================
// MINIJUEGO: ESQUIVAR RÁFAGAS
// Un Saibaman lanza bolas de energía. Las bajas se esquivan saltando y
// las altas se bloquean con la defensa. Cada bola es un poco más rápida.
// =====================================================================

import { Component, input, output, signal } from '@angular/core';
import { INFO_NODOS } from '../../../core/data/nodos';
import { Personaje } from '../../../core/models/personaje.model';
import { SpriteComponent } from '../../../shared/components/sprite/sprite.component';
import { Luchador, Reloj } from './comun';

/** Cuántas bolas lanza el Saibaman. */
const TOTAL = 10;
/** Segundos que tarda la primera bola y la última en llegar al jugador. */
const VIAJE_INICIAL = 1.6;
const VIAJE_FINAL = 0.9;
/** Segundos entre una bola y la siguiente. */
const SEPARACION = 1.3;
/** Cuánto duran el salto y la defensa (segundos). */
const DURACION_SALTO = 0.7;
const DURACION_DEFENSA = 0.5;
/** Dónde sale la bola y dónde está el jugador (% del ancho del escenario). */
const X_RIVAL = 70;
const X_JUGADOR = 30;

/** Una bola de energía en el aire. */
interface Bola {
  id: number;
  alta: boolean;
  /** Segundo en que se lanza y cuánto tarda en llegar. */
  salida: number;
  viaje: number;
  /** Posición actual (% del ancho). */
  x: number;
}

@Component({
  selector: 'app-minijuego-esquivar',
  imports: [SpriteComponent],
  styleUrl: './minijuego.scss',
  styles: `
    .luchador.saltando { animation: salto 0.7s ease-out; }
    @keyframes salto { 50% { translate: 0 -95px; } }
    .bola {
      position: absolute;
      width: 26px;
      height: 26px;
      margin: -13px 0 0 -13px;
      border-radius: 50%;
      background: radial-gradient(circle, #fff 20%, #a3e635 45%, #4d7c0f 80%);
      box-shadow: 0 0 12px #a3e635;
    }
    .bola.alta { top: 45%; }
    .bola.baja { top: 70%; }
  `,
  template: `
    <div class="hud">
      <span>BOLA {{ lanzadas() }}/{{ total }}</span>
      <span>ESQUIVADAS {{ esquivadas() }}</span>
    </div>

    <div class="escenario">
      @if (mensaje(); as m) {
        <span class="mensaje" [class.mal]="m.mal">{{ m.texto }}</span>
      }
      <div class="luchador" [class.saltando]="saltando()">
        <app-sprite
          [animacion]="luchador.animacion()"
          [reproduccion]="luchador.reproduccion()"
          [escala]="3"
          (terminada)="luchador.descansar()"
        />
      </div>
      <div class="rival mirar-izquierda">
        <app-sprite [animacion]="saibaman" [escala]="3" />
      </div>
      @for (b of bolas(); track b.id) {
        <span class="bola" [class.alta]="b.alta" [class.baja]="!b.alta" [style.left.%]="b.x"></span>
      }
    </div>

    <div class="controles">
      <button type="button" (pointerdown)="saltar()">↑ SALTAR</button>
      <button type="button" (pointerdown)="defender()">↓ BLOQUEAR</button>
    </div>
    <p class="ayuda">Bolas bajas: salta (↑ / W / Espacio). Bolas altas: bloquea (↓ / S)</p>
  `,
  host: { '(document:keydown)': 'tecla($event)' },
})
export class EsquivarComponent {
  readonly personaje = input.required<Personaje>();
  /** Se emite al acabar, con la nota de 0 a 1. */
  readonly terminado = output<number>();

  readonly luchador = new Luchador(this.personaje);
  readonly saibaman = INFO_NODOS.saibaman.sprite!;
  readonly total = TOTAL;
  private reloj = new Reloj();

  readonly bolas = signal<Bola[]>([]);
  readonly lanzadas = signal(0);
  readonly esquivadas = signal(0);
  readonly saltando = signal(false);
  readonly mensaje = signal<{ texto: string; mal: boolean } | null>(null);

  /** Segundos desde que empezó el minijuego. */
  private tiempo = 0;
  /** Hasta qué segundo dura el salto o la defensa actual. */
  private finSalto = 0;
  private finDefensa = 0;
  private resueltas = 0;
  private terminadoYa = false;

  constructor() {
    this.reloj.cadaFotograma((dt) => this.avanzar(dt));
  }

  tecla(e: KeyboardEvent): void {
    if (['ArrowUp', 'w', 'W', ' '].includes(e.key)) {
      e.preventDefault();
      this.saltar();
    } else if (['ArrowDown', 's', 'S'].includes(e.key)) {
      e.preventDefault();
      this.defender();
    }
  }

  saltar(): void {
    if (this.ocupado()) {
      return;
    }
    this.finSalto = this.tiempo + DURACION_SALTO;
    this.saltando.set(true);
    this.luchador.hacer('salto');
  }

  defender(): void {
    if (this.ocupado()) {
      return;
    }
    this.finDefensa = this.tiempo + DURACION_DEFENSA;
    this.luchador.hacer('defensa');
  }

  /** No se puede saltar y defender a la vez. */
  private ocupado(): boolean {
    return this.terminadoYa || this.tiempo < this.finSalto || this.tiempo < this.finDefensa;
  }

  private avanzar(dt: number): void {
    if (this.terminadoYa) {
      return;
    }
    this.tiempo += dt;
    if (this.saltando() && this.tiempo >= this.finSalto) {
      this.saltando.set(false);
    }
    this.lanzarSiToca();
    this.moverBolas();
  }

  /** Lanza la siguiente bola cuando le llega su momento. */
  private lanzarSiToca(): void {
    const n = this.lanzadas();
    if (n >= TOTAL || this.tiempo < 0.8 + n * SEPARACION) {
      return;
    }
    const viaje = VIAJE_INICIAL - ((VIAJE_INICIAL - VIAJE_FINAL) * n) / (TOTAL - 1);
    const bola: Bola = { id: n, alta: Math.random() < 0.5, salida: this.tiempo, viaje, x: X_RIVAL };
    this.bolas.update((lista) => [...lista, bola]);
    this.lanzadas.set(n + 1);
  }

  /** Mueve las bolas y comprueba las que llegan al jugador. */
  private moverBolas(): void {
    const quedan: Bola[] = [];
    for (const b of this.bolas()) {
      const avance = (this.tiempo - b.salida) / b.viaje;
      if (avance >= 1) {
        this.resolver(b);
      } else {
        quedan.push({ ...b, x: X_RIVAL - (X_RIVAL - X_JUGADOR) * avance });
      }
    }
    this.bolas.set(quedan);
  }

  /** La bola "b" llega al jugador: ¿la ha esquivado? */
  private resolver(b: Bola): void {
    const salvado = b.alta ? this.tiempo < this.finDefensa : this.tiempo < this.finSalto;
    if (salvado) {
      this.esquivadas.update((n) => n + 1);
      this.mensaje.set({ texto: b.alta ? '¡BLOQUEADA!' : '¡ESQUIVADA!', mal: false });
    } else {
      this.luchador.hacer('dano');
      this.mensaje.set({ texto: '¡AU!', mal: true });
    }
    this.resueltas++;
    if (this.resueltas >= TOTAL) {
      this.terminadoYa = true;
      const nota = this.esquivadas() / TOTAL;
      this.reloj.despues(600, () => this.luchador.celebrar('esquivar', nota));
      this.reloj.despues(2100, () => this.terminado.emit(nota));
    }
  }
}
