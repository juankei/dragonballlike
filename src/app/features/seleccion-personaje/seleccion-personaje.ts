// =====================================================================
// PANTALLA DE SELECCIÓN DE PERSONAJE
// Muestra una tarjeta por personaje con sus estadísticas y su movimiento.
// Al pasar el ratón o pulsar una tarjeta, el personaje hace su ataque;
// al pulsar "¡A LA AVENTURA!" empieza la partida.
// =====================================================================

import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { NIVEL_INICIAL } from '../../core/data/progreso';
import { Animacion, Personaje, Stats } from '../../core/models/personaje.model';
import { DatosService } from '../../core/services/datos.service';
import { PartidaService } from '../../core/services/partida.service';
import { SpriteComponent } from '../../shared/components/sprite/sprite.component';

/** Valor de ATQ o VEL que llena su barra al 100 %. */
const STAT_MAX = 20;
/** Valor de PS que llena su barra al 100 % (los PS son números más grandes). */
const PS_MAX = 35;

@Component({
  imports: [SpriteComponent],
  selector: 'app-seleccion-personaje',
  styleUrl: './seleccion-personaje.scss',
  templateUrl: './seleccion-personaje.html',
})
export class SeleccionPersonaje {
  private router = inject(Router);
  private datos = inject(DatosService);
  private partida = inject(PartidaService);

  /**
   * Lista de personajes. toSignal() convierte el Observable del servicio en un
   * signal: empieza valiendo [] y se rellena cuando llegan los datos.
   */
  readonly personajes = toSignal(this.datos.getPersonajes(), { initialValue: [] });

  // Lo que va entre < > en signal<...> indica qué tipo de dato guarda el signal.

  /** Id del personaje elegido (null = ninguno). Empieza con el que ya hubiera en la partida. */
  readonly seleccionado = signal<string | null>(this.partida.personajeId());
  /**
   * Ids de los personajes que están ejecutando su movimiento ahora mismo.
   * Es un Set (conjunto): no repite elementos y permite preguntar .has(id).
   * ReadonlySet = un Set que no se modifica directamente: para cambiarlo
   * se crea una copia y se guarda con set().
   */
  readonly enAccion = signal<ReadonlySet<string>>(new Set());
  /**
   * Contador que sube cada vez que se lanza un movimiento.
   * El componente sprite lo usa para saber que tiene que empezar la animación de nuevo.
   */
  readonly reproduccion = signal(0);

  /**
   * Estadísticas que se muestran en la tarjeta, en este orden.
   * "keyof Stats" significa: el nombre de una de las propiedades de Stats
   * ('ps', 'ataque' o 'velocidad'). "maximo" es el valor que llena la barra.
   */
  readonly stats: { clave: keyof Stats; etiqueta: string; maximo: number }[] = [
    { clave: 'ataque', etiqueta: 'ATQ', maximo: STAT_MAX },
    { clave: 'velocidad', etiqueta: 'VEL', maximo: STAT_MAX },
    { clave: 'ps', etiqueta: 'PS', maximo: PS_MAX },
  ];

  /** Nivel con el que empiezan todos los personajes. */
  readonly nivelInicial = NIVEL_INICIAL;

  /** Animación que se dibuja: la del ataque si está en acción, si no la de reposo ("idle"). */
  animacionDe(p: Personaje): Animacion {
    if (this.enAccion().has(p.id)) {
      return p.animaciones[p.movimientoInicial.animacion];
    }
    return p.animaciones['idle'];
  }

  /** Ancho (en %) de la barra de una estadística. Nunca pasa de 100. */
  porcentaje(valor: number, maximo: number): number {
    return Math.min(100, (valor / maximo) * 100);
  }

  /**
   * Devuelve un array con tantos elementos como estrellas tiene el personaje.
   * La plantilla lo recorre con @for para dibujar una ★ por elemento.
   */
  estrellas(p: Personaje): number[] {
    const lista: number[] = [];
    for (let i = 0; i < p.estrellas; i++) {
      lista.push(i);
    }
    return lista;
  }

  /** Hace que el personaje ejecute su movimiento (si no lo está haciendo ya). */
  lanzarMovimiento(p: Personaje): void {
    if (this.enAccion().has(p.id)) {
      return;
    }
    // Copia del conjunto con el personaje añadido.
    const copia = new Set(this.enAccion());
    copia.add(p.id);
    this.enAccion.set(copia);

    this.reproduccion.set(this.reproduccion() + 1);
  }

  /** Se ejecuta cuando termina la animación del movimiento: el personaje vuelve a reposo. */
  alTerminar(p: Personaje): void {
    if (!this.enAccion().has(p.id)) {
      return;
    }
    // Copia del conjunto sin el personaje.
    const copia = new Set(this.enAccion());
    copia.delete(p.id);
    this.enAccion.set(copia);
  }

  /** Marca el personaje como elegido (en esta pantalla y en la partida). */
  elegir(p: Personaje): void {
    this.seleccionado.set(p.id);
    this.partida.personajeId.set(p.id);
    this.lanzarMovimiento(p);
  }

  /** Empieza una partida nueva y va al mapa (solo si hay un personaje elegido). */
  empezar(): void {
    if (!this.seleccionado()) {
      return;
    }
    this.partida.nuevaPartida();
    this.router.navigate(['/mapa']);
  }

  /** Vuelve a la pantalla de mundos. */
  atras(): void {
    this.router.navigate(['/mundos']);
  }
}
