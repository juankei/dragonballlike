// =====================================================================
// MINIJUEGO: GOLPE PERFECTO
// Un indicador va y viene por una barra. Hay que pararlo dentro de la
// zona verde para golpear al Saibaman de prácticas. En cada ronda la
// zona es más pequeña y el indicador va más rápido.
// =====================================================================

import { Component, input, output, signal } from '@angular/core';
import { INFO_NODOS } from '../../../core/data/nodos';
import { Personaje } from '../../../core/models/personaje.model';
import { SpriteComponent } from '../../../shared/components/sprite/sprite.component';
import { Luchador, Reloj } from './comun';

/** Cada ronda: tamaño de la zona verde (parte de la barra) y velocidad (barras por segundo). */
const RONDAS = [
  { zona: 0.26, velocidad: 0.9 },
  { zona: 0.18, velocidad: 1.25 },
  { zona: 0.12, velocidad: 1.6 },
];

@Component({
  selector: 'app-minijuego-golpe-perfecto',
  imports: [SpriteComponent],
  styleUrl: './minijuego.scss',
  styles: `
    .luchador { left: 40%; }
    .rival { left: 60%; }
    .rival.golpeado { animation: temblar 0.3s linear; }
    @keyframes temblar {
      25% { translate: 6px 0; filter: brightness(2); }
      50% { translate: -6px 0; }
      75% { translate: 4px 0; filter: brightness(2); }
    }
    .medidor { height: 30px; }
    .zona { position: absolute; top: 0; bottom: 0; background: #22c55e; }
    .aguja {
      position: absolute;
      top: -6px;
      bottom: -6px;
      width: 6px;
      margin-left: -3px;
      background: #fff;
      border: 2px solid #1f1f1f;
    }
  `,
  template: `
    <div class="hud">
      <span>RONDA {{ ronda() + 1 }}/{{ rondas.length }}</span>
      <span>GOLPES {{ aciertos() }}</span>
    </div>

    <div class="escenario">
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
      <div class="rival mirar-izquierda" [class.golpeado]="golpeado()">
        <app-sprite [animacion]="saibaman" [escala]="3" />
      </div>
    </div>

    <div class="barra medidor">
      <span class="zona" [style.left.%]="zonaInicio() * 100" [style.width.%]="rondas[ronda()].zona * 100"></span>
      <span class="aguja" [style.left.%]="posicion() * 100"></span>
    </div>

    <div class="controles">
      <button type="button" (pointerdown)="golpear()">¡GOLPEAR!</button>
    </div>
    <p class="ayuda">Espacio, Enter o el botón cuando la aguja esté en verde</p>
  `,
  host: { '(document:keydown)': 'tecla($event)' },
})
export class GolpePerfectoComponent {
  readonly personaje = input.required<Personaje>();
  /** Se emite al acabar, con la nota de 0 a 1. */
  readonly terminado = output<number>();

  readonly luchador = new Luchador(this.personaje);
  readonly saibaman = INFO_NODOS.saibaman.sprite!;
  readonly rondas = RONDAS;
  private reloj = new Reloj();

  readonly ronda = signal(0);
  readonly aciertos = signal(0);
  /** Dónde está la aguja (0 = izquierda, 1 = derecha). */
  readonly posicion = signal(0);
  /** Dónde empieza la zona verde. */
  readonly zonaInicio = signal(0);
  readonly golpeado = signal(false);
  readonly mensaje = signal<{ texto: string; mal: boolean } | null>(null);

  /** true mientras la aguja se mueve y se puede golpear. */
  private moviendo = false;
  private sentido = 1;

  constructor() {
    this.prepararRonda();
    this.reloj.cadaFotograma((dt) => this.avanzar(dt));
  }

  tecla(e: KeyboardEvent): void {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      this.golpear();
    }
  }

  /** Para la aguja: si está en la zona verde, golpe. */
  golpear(): void {
    if (!this.moviendo) {
      return;
    }
    this.moviendo = false;
    const zona = RONDAS[this.ronda()].zona;
    const p = this.posicion();
    const dentro = p >= this.zonaInicio() && p <= this.zonaInicio() + zona;

    if (dentro) {
      this.aciertos.update((n) => n + 1);
      this.luchador.hacer('golpe');
      this.mensaje.set({ texto: '¡GOLPE PERFECTO!', mal: false });
      this.golpeado.set(true);
      this.reloj.despues(300, () => this.golpeado.set(false));
    } else {
      this.luchador.hacer('dano');
      this.mensaje.set({ texto: '¡FALLO!', mal: true });
    }
    this.reloj.despues(1100, () => this.siguienteRonda());
  }

  private avanzar(dt: number): void {
    if (!this.moviendo) {
      return;
    }
    let p = this.posicion() + this.sentido * RONDAS[this.ronda()].velocidad * dt;
    // Rebota en los extremos.
    if (p >= 1) {
      p = 1;
      this.sentido = -1;
    } else if (p <= 0) {
      p = 0;
      this.sentido = 1;
    }
    this.posicion.set(p);
  }

  private siguienteRonda(): void {
    if (this.ronda() + 1 >= RONDAS.length) {
      const nota = this.aciertos() / RONDAS.length;
      this.luchador.celebrar('golpe', nota);
      this.reloj.despues(1500, () => this.terminado.emit(nota));
      return;
    }
    this.ronda.update((n) => n + 1);
    this.prepararRonda();
  }

  /** Coloca la zona verde en un sitio al azar y pone la aguja a moverse. */
  private prepararRonda(): void {
    const zona = RONDAS[this.ronda()].zona;
    // La zona no se pega a los bordes, para que no sea demasiado fácil.
    this.zonaInicio.set(0.15 + Math.random() * (0.7 - zona));
    this.posicion.set(0);
    this.sentido = 1;
    this.mensaje.set(null);
    this.moviendo = true;
  }
}
