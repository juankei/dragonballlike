// =====================================================================
// MINIJUEGO: COMBO DE ENTRENAMIENTO
// Aparece una flecha y hay que pulsarla antes de que se acabe el tiempo.
// Acierto = golpe o patada; fallo o tiempo agotado = el personaje recibe
// el golpe. Cada flecha da un poco menos de tiempo que la anterior.
// =====================================================================

import { Component, input, output, signal } from '@angular/core';
import { Personaje } from '../../../core/models/personaje.model';
import { SpriteComponent } from '../../../shared/components/sprite/sprite.component';
import { Luchador, Reloj, azar } from './comun';

/** Cuántas flechas salen en total. */
const TOTAL = 12;
/** Tiempo para pulsar la primera flecha y la última (en ms). */
const TIEMPO_INICIAL = 1500;
const TIEMPO_FINAL = 750;

/** Las 4 direcciones, con su dibujo y las teclas que valen. */
const FLECHAS = [
  { dibujo: '←', teclas: ['ArrowLeft', 'a', 'A'] },
  { dibujo: '↑', teclas: ['ArrowUp', 'w', 'W'] },
  { dibujo: '→', teclas: ['ArrowRight', 'd', 'D'] },
  { dibujo: '↓', teclas: ['ArrowDown', 's', 'S'] },
];

/** Animaciones de ataque que se van alternando con cada acierto. */
const ATAQUES = ['golpe', 'patada'];

@Component({
  selector: 'app-minijuego-combo',
  imports: [SpriteComponent],
  styleUrl: './minijuego.scss',
  styles: `
    .flecha {
      position: absolute;
      top: 5%;
      left: 58%;
      transform: translateX(-50%);
      display: grid;
      place-items: center;
      width: 96px;
      height: 96px;
      font-size: 60px;
      color: #1f1f1f;
      background: #fde047;
      border: 4px solid #1f1f1f;
      box-shadow: 4px 4px 0 #1f1f1f;
      animation: aparecer 0.12s ease-out;
    }
    @keyframes aparecer { from { transform: translateX(-50%) scale(0.4); } }
    /* La fuente pixelada no tiene bien las flechas: se usa una normal y gruesa. */
    .flecha, .controles button { font-family: system-ui, sans-serif; font-weight: 900; }
    .controles button { font-size: 26px; padding: 6px 14px; }
  `,
  template: `
    <div class="hud">
      <span>FLECHA {{ numero() }}/{{ total }}</span>
      <span>ACIERTOS {{ aciertos() }}</span>
    </div>

    <div class="escenario">
      @if (flecha(); as f) {
        <div class="flecha">{{ f.dibujo }}</div>
      }
      @if (mensaje(); as m) {
        <span class="mensaje" [class.mal]="m.mal">{{ m.texto }}</span>
      }
      <div class="luchador">
        <app-sprite
          [animacion]="luchador.animacion()"
          [reproduccion]="luchador.reproduccion()"
          [escala]="3"
          (terminada)="luchador.descansar()"
        />
      </div>
    </div>

    <div class="barra"><i [style.width.%]="restante() * 100"></i></div>

    <div class="controles">
      @for (f of flechas; track $index) {
        <button type="button" (pointerdown)="pulsar($index)">{{ f.dibujo }}</button>
      }
    </div>
    <p class="ayuda">Flechas del teclado o W A S D</p>
  `,
  host: { '(document:keydown)': 'tecla($event)' },
})
export class ComboComponent {
  readonly personaje = input.required<Personaje>();
  /** Se emite al acabar, con la nota de 0 a 1. */
  readonly terminado = output<number>();

  readonly luchador = new Luchador(this.personaje);
  readonly flechas = FLECHAS;
  readonly total = TOTAL;
  private reloj = new Reloj();

  /** Flecha que hay que pulsar ahora (null = esperando a la siguiente). */
  readonly flecha = signal<(typeof FLECHAS)[number] | null>(null);
  /** Parte del tiempo que queda para pulsarla (1 = todo, 0 = nada). */
  readonly restante = signal(1);
  readonly numero = signal(0);
  readonly aciertos = signal(0);
  readonly mensaje = signal<{ texto: string; mal: boolean } | null>(null);

  private indiceFlecha = 0;
  private transcurrido = 0;

  constructor() {
    this.reloj.despues(700, () => this.siguiente());
    this.reloj.cadaFotograma((dt) => this.avanzar(dt));
  }

  /** Teclas del teclado. */
  tecla(e: KeyboardEvent): void {
    const i = FLECHAS.findIndex((f) => f.teclas.includes(e.key));
    if (i >= 0) {
      e.preventDefault();
      this.pulsar(i);
    }
  }

  /** El jugador pulsa la dirección "i". */
  pulsar(i: number): void {
    if (!this.flecha()) {
      return;
    }
    if (i === this.indiceFlecha) {
      this.aciertos.update((n) => n + 1);
      this.luchador.hacer(ATAQUES[this.aciertos() % ATAQUES.length]);
      this.mensaje.set({ texto: '¡BIEN!', mal: false });
    } else {
      this.fallar('¡FALLO!');
      return;
    }
    this.flecha.set(null);
    this.reloj.despues(350, () => this.siguiente());
  }

  private avanzar(dt: number): void {
    if (!this.flecha()) {
      return;
    }
    this.transcurrido += dt * 1000;
    const limite = this.tiempoLimite();
    this.restante.set(Math.max(0, 1 - this.transcurrido / limite));
    if (this.transcurrido >= limite) {
      this.fallar('¡TARDE!');
    }
  }

  private fallar(texto: string): void {
    this.luchador.hacer('dano');
    this.mensaje.set({ texto, mal: true });
    this.flecha.set(null);
    this.reloj.despues(500, () => this.siguiente());
  }

  /** Saca la siguiente flecha o, si ya han salido todas, termina. */
  private siguiente(): void {
    if (this.numero() >= TOTAL) {
      const nota = this.aciertos() / TOTAL;
      this.luchador.celebrar('combo', nota);
      this.reloj.despues(1500, () => this.terminado.emit(nota));
      return;
    }
    this.numero.update((n) => n + 1);
    this.indiceFlecha = azar(FLECHAS.length);
    this.transcurrido = 0;
    this.restante.set(1);
    this.mensaje.set(null);
    this.flecha.set(FLECHAS[this.indiceFlecha]);
  }

  /** Tiempo para la flecha actual: baja poco a poco de TIEMPO_INICIAL a TIEMPO_FINAL. */
  private tiempoLimite(): number {
    const avance = (this.numero() - 1) / (TOTAL - 1);
    return TIEMPO_INICIAL - (TIEMPO_INICIAL - TIEMPO_FINAL) * avance;
  }
}
