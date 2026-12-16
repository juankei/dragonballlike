// =====================================================================
// MINIJUEGO: CARGAR EL KI
// Hay que pulsar muy rápido para llenar la barra de ki antes de que se
// acabe el tiempo. Si dejas de pulsar, la energía se va escapando.
// =====================================================================

import { Component, input, output, signal } from '@angular/core';
import { Personaje } from '../../../core/models/personaje.model';
import { SpriteComponent } from '../../../shared/components/sprite/sprite.component';
import { Luchador, Reloj } from './comun';

/** Segundos que dura el minijuego. */
const DURACION = 6;
/** Ki que se gana con cada pulsación y el que se pierde por segundo (sobre 100). */
const KI_POR_PULSACION = 5;
const KI_PERDIDO_POR_SEGUNDO = 10;

@Component({
  selector: 'app-minijuego-cargar-ki',
  imports: [SpriteComponent],
  styleUrl: './minijuego.scss',
  styles: `
    .luchador { left: 50%; }
    .barra.ki i { background: linear-gradient(90deg, #38bdf8, #fde047); transition: width 0.08s linear; }
    .barra.ki.llena i { background: #fde047; box-shadow: 0 0 12px #fde047; }
    .controles button { min-width: 200px; }
  `,
  template: `
    <div class="hud">
      <span>KI {{ kiRedondeado() }}%</span>
      <span>TIEMPO {{ segundos() }}</span>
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
    </div>

    <div class="barra ki" [class.llena]="ki() >= 100"><i [style.width.%]="ki()"></i></div>

    <div class="controles">
      <button type="button" (pointerdown)="cargar()">¡CARGAR!</button>
    </div>
    <p class="ayuda">Pulsa Espacio (o el botón) lo más rápido que puedas</p>
  `,
  host: { '(document:keydown)': 'tecla($event)' },
})
export class CargarKiComponent {
  readonly personaje = input.required<Personaje>();
  /** Se emite al acabar, con la nota de 0 a 1. */
  readonly terminado = output<number>();

  readonly luchador = new Luchador(this.personaje);
  private reloj = new Reloj();

  /** Ki acumulado, de 0 a 100. */
  readonly ki = signal(0);
  readonly segundos = signal(DURACION);
  readonly mensaje = signal<{ texto: string; mal: boolean } | null>(null);

  private activo = true;
  /** true mientras el personaje tiene el aura encendida. */
  private conAura = false;
  private tiempo = DURACION;
  /** El ki más alto que se ha conseguido (es la nota). */
  private maximo = 0;

  constructor() {
    this.reloj.cadaFotograma((dt) => this.avanzar(dt));
  }

  kiRedondeado(): number {
    return Math.round(this.ki());
  }

  tecla(e: KeyboardEvent): void {
    // e.repeat: dejar la tecla pulsada no cuenta, hay que machacarla.
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      this.cargar();
    }
  }

  /** Cada pulsación suma ki; la primera enciende el aura. */
  cargar(): void {
    if (!this.activo) {
      return;
    }
    if (!this.conAura) {
      this.conAura = true;
      this.luchador.hacer('aura', true);
    }
    this.ki.update((k) => Math.min(100, k + KI_POR_PULSACION));
    this.maximo = Math.max(this.maximo, this.ki());
    if (this.ki() >= 100) {
      this.terminar();
    }
  }

  private avanzar(dt: number): void {
    if (!this.activo) {
      return;
    }
    this.tiempo -= dt;
    this.segundos.set(Math.max(0, Math.ceil(this.tiempo)));
    this.ki.update((k) => Math.max(0, k - KI_PERDIDO_POR_SEGUNDO * dt));
    if (this.ki() === 0 && this.conAura) {
      // Sin energía se apaga el aura.
      this.conAura = false;
      this.luchador.hacer('idle');
    }
    if (this.tiempo <= 0) {
      this.terminar();
    }
  }

  private terminar(): void {
    this.activo = false;
    const nota = this.maximo / 100;
    this.mensaje.set(nota >= 1 ? { texto: '¡KI AL MÁXIMO!', mal: false } : { texto: '¡SE ACABÓ EL TIEMPO!', mal: true });
    this.luchador.celebrar('ki', nota);
    this.reloj.despues(1600, () => this.terminado.emit(nota));
  }
}
