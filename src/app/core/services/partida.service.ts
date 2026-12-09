import { Service, computed, inject, signal } from '@angular/core';
import { MapaGenerado } from '../models/mapa.model';
import { MapaService } from './mapa.service';

/** Estado de la partida en curso. */
@Service()
export class PartidaService {
  private generador = inject(MapaService);

  readonly mundoId = signal('tierra');
  readonly personajeId = signal<string | null>(null);

  readonly mapa = signal<MapaGenerado | null>(null);
  /** Nodos visitados en orden; el último es donde está el jugador. */
  readonly recorrido = signal<string[]>([]);
  readonly actual = computed(() => this.recorrido().at(-1) ?? null);
  /** Nodo al que acabas de llegar y cuyo evento (p. ej. elegir objeto) está sin resolver. */
  readonly nodoPendiente = signal<string | null>(null);

  /** Ids de los objetos de la bolsa (se pueden repetir). */
  readonly inventario = signal<string[]>([]);
  /** Bolas de Dragón conseguidas (1 a 7). */
  readonly bolasDragon = signal<number[]>([]);

  /** Empieza una partida nueva: mapa recién generado, bolsa vacía. */
  nuevaPartida(): void {
    const mapa = this.generador.generar(this.mundoId());
    this.mapa.set(mapa);
    this.recorrido.set([mapa.filas[0][0].id]);
    this.nodoPendiente.set(null);
    this.inventario.set([]);
    this.bolasDragon.set([]);
  }

  /** Si no hay partida en curso (o es de otro mundo), crea una. */
  asegurarPartida(): void {
    if (this.mapa()?.mundoId !== this.mundoId()) this.nuevaPartida();
  }

  puedeIr(id: string): boolean {
    const mapa = this.mapa();
    const actual = this.actual();
    return !!mapa && !!actual && mapa.nodos[actual].hijos.includes(id);
  }

  /** Avanza a un nodo conectado con el actual. Devuelve false si no se puede. */
  mover(id: string): boolean {
    if (!this.puedeIr(id)) return false;
    this.recorrido.update((r) => [...r, id]);
    this.nodoPendiente.set(id);
    return true;
  }

  resolverEvento(): void {
    this.nodoPendiente.set(null);
  }

  anadirObjeto(id: string): void {
    this.inventario.update((inv) => [...inv, id]);
  }
}
