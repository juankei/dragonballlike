import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Animacion, Personaje, Stats } from '../../core/models/personaje.model';
import { DatosService } from '../../core/services/datos.service';
import { PartidaService } from '../../core/services/partida.service';
import { SpriteComponent } from '../../shared/components/sprite/sprite.component';

const STAT_MAX = 20;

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

  readonly personajes = toSignal(this.datos.getPersonajes(), { initialValue: [] });

  /** Personaje elegido. */
  readonly seleccionado = signal<string | null>(this.partida.personajeId());
  /** Personajes que están ejecutando su movimiento ahora mismo. */
  readonly enAccion = signal<ReadonlySet<string>>(new Set());
  readonly reproduccion = signal(0);

  readonly stats: { clave: keyof Stats; etiqueta: string }[] = [
    { clave: 'ataque', etiqueta: 'ATQ' },
    { clave: 'ki', etiqueta: 'KI' },
    { clave: 'defensa', etiqueta: 'DEF' },
    { clave: 'velocidad', etiqueta: 'VEL' },
    { clave: 'ps', etiqueta: 'PS' },
  ];

  animacionDe(p: Personaje): Animacion {
    return this.enAccion().has(p.id)
      ? p.animaciones[p.movimientoInicial.animacion]
      : p.animaciones['idle'];
  }

  porcentaje(valor: number): number {
    return Math.min(100, (valor / STAT_MAX) * 100);
  }

  estrellas(p: Personaje): number[] {
    return Array.from({ length: p.estrellas });
  }

  lanzarMovimiento(p: Personaje): void {
    if (this.enAccion().has(p.id)) return;
    this.enAccion.update((s) => new Set(s).add(p.id));
    this.reproduccion.update((n) => n + 1);
  }

  alTerminar(p: Personaje): void {
    if (!this.enAccion().has(p.id)) return;
    this.enAccion.update((s) => {
      const copia = new Set(s);
      copia.delete(p.id);
      return copia;
    });
  }

  elegir(p: Personaje): void {
    this.seleccionado.set(p.id);
    this.partida.personajeId.set(p.id);
    this.lanzarMovimiento(p);
  }

  empezar(): void {
    if (!this.seleccionado()) return;
    this.partida.nuevaPartida();
    this.router.navigate(['/mapa']);
  }

  atras(): void {
    this.router.navigate(['/mundos']);
  }
}
