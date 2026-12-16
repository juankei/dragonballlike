// =====================================================================
// PANTALLA DE ENTRENAMIENTO
// Aparece al entrar en un nodo de pesas del mapa. Sortea uno de los
// minijuegos, enseña cómo se juega y, al terminar, sube de nivel:
// siempre 1 nivel y uno más si se hace bien (ver core/data/progreso.ts).
// =====================================================================

import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { TipoMinijuego, nivelesEntrenamiento } from '../../core/data/progreso';
import { Personaje } from '../../core/models/personaje.model';
import { DatosService } from '../../core/services/datos.service';
import { PartidaService } from '../../core/services/partida.service';
import { AvisoComponent } from '../../shared/components/aviso/aviso.component';
import { CargarKiComponent } from './minijuegos/cargar-ki.component';
import { ComboComponent } from './minijuegos/combo.component';
import { azar } from './minijuegos/comun';
import { EsquivarComponent } from './minijuegos/esquivar.component';
import { GolpePerfectoComponent } from './minijuegos/golpe-perfecto.component';

/** Lo que se enseña de cada minijuego antes de empezar y al terminar. */
interface InfoMinijuego {
  nombre: string;
  instrucciones: string;
  /** Qué hay que conseguir para subir 2, 1 o 0 niveles (ver NIVELES_ENTRENAMIENTO). */
  reglas: string[];
  /** Cuántos intentos tiene (para enseñar "8/10"); null si se mide en %. */
  total: number | null;
}

export const MINIJUEGOS: Record<TipoMinijuego, InfoMinijuego> = {
  golpe: {
    nombre: 'Golpe perfecto',
    instrucciones: 'Para la aguja dentro de la zona verde para golpear al Saibaman. Tienes 3 intentos.',
    reglas: ['3/3: +2 niveles', '2/3: +1 nivel', '1/3 o menos: nada'],
    total: 3,
  },
  esquivar: {
    nombre: 'Esquivar ráfagas',
    instrucciones: 'Un Saibaman te lanza 10 bolas de energía: salta las bajas y bloquea las altas.',
    reglas: ['10/10: +2 niveles', '5-9: +1 nivel', '0-4: nada'],
    total: 10,
  },
  combo: {
    nombre: 'Combo de entrenamiento',
    instrucciones: 'Pulsa las 12 flechas antes de que se acabe el tiempo. ¡Cada vez van más rápido!',
    reglas: ['12/12: +2 niveles', '6-11: +1 nivel', '0-5: nada'],
    total: 12,
  },
  ki: {
    nombre: 'Cargar el ki',
    instrucciones: 'Pulsa lo más rápido que puedas para llenar la barra de ki antes de que se acabe el tiempo.',
    reglas: ['90-100 %: +2 niveles', '50-89 %: +1 nivel', 'Menos del 50 %: nada'],
    total: null,
  },
};

/** Fases de la pantalla: instrucciones, jugando y resultado. */
type Fase = 'intro' | 'jugando' | 'resultado';

@Component({
  imports: [AvisoComponent, ComboComponent, GolpePerfectoComponent, CargarKiComponent, EsquivarComponent],
  selector: 'app-entrenamiento',
  templateUrl: './entrenamiento.component.html',
  styleUrl: './entrenamiento.component.scss',
  host: { '(document:keydown.enter)': 'empezarConTecla($event)' },
})
export class EntrenamientoComponent {
  private router = inject(Router);
  private partida = inject(PartidaService);

  private personajes = toSignal(inject(DatosService).getPersonajes(), { initialValue: [] });

  /** Personaje con el que se juega (null mientras se cargan los datos). */
  readonly personaje = computed(() => this.calcularPersonaje());

  /** Minijuego que ha tocado (se sortea al entrar). */
  readonly tipo = signal<TipoMinijuego>(this.sortear());
  readonly info = computed(() => MINIJUEGOS[this.tipo()]);

  readonly fase = signal<Fase>('intro');
  /** Lo que se ha conseguido al terminar. */
  readonly resultado = signal<{ nota: number; niveles: number; subidos: number } | null>(null);

  constructor() {
    // Solo se llega aquí desde un nodo de entrenamiento del mapa.
    if (!this.partida.nodoPendiente()) {
      this.router.navigate(['/mapa']);
    }
  }

  empezar(): void {
    if (this.fase() === 'intro' && this.personaje()) {
      this.fase.set('jugando');
    }
  }

  /** Enter también vale para empezar (solo en la pantalla de instrucciones). */
  empezarConTecla(e: Event): void {
    if (this.fase() === 'intro') {
      e.preventDefault();
      this.empezar();
    }
  }

  /** El minijuego ha terminado con una nota de 0 a 1: se sube 0, 1 o 2 niveles. */
  fin(nota: number): void {
    const niveles = nivelesEntrenamiento(this.tipo(), nota);
    // subirNiveles() devuelve los que ha subido de verdad (no pasa del máximo).
    const subidos = niveles > 0 ? this.partida.subirNiveles(niveles) : 0;
    this.resultado.set({ nota, niveles, subidos });
    this.fase.set('resultado');
  }

  /** Nivel actual del personaje (para el mensaje final). */
  nivel(): number {
    return this.partida.nivel();
  }

  /** Título del aviso final según los niveles conseguidos. */
  tituloResultado(niveles: number): string {
    if (niveles >= 2) {
      return '¡ENTRENAMIENTO PERFECTO!';
    }
    return niveles === 1 ? 'ENTRENAMIENTO' : 'SIGUE ENTRENANDO';
  }

  /** La nota como la cuenta el minijuego: "8/10" o "85 %". */
  marcador(nota: number): string {
    const total = this.info().total;
    if (total === null) {
      return Math.floor(nota * 100) + ' %';
    }
    return Math.round(nota * total) + '/' + total;
  }

  /** Da el evento por terminado y vuelve al mapa. */
  volver(): void {
    this.partida.resolverEvento();
    this.router.navigate(['/mapa']);
  }

  private sortear(): TipoMinijuego {
    const tipos = Object.keys(MINIJUEGOS) as TipoMinijuego[];
    return tipos[azar(tipos.length)];
  }

  private calcularPersonaje(): Personaje | null {
    const lista = this.personajes();
    const elegido = this.partida.personajeId();
    for (const p of lista) {
      if (p.id === elegido) {
        return p;
      }
    }
    return lista[0] ?? null;
  }
}
