import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Objeto } from '../../core/models/objeto.model';
import { DatosService } from '../../core/services/datos.service';
import { PartidaService } from '../../core/services/partida.service';

/** Cuántos objetos se ofrecen a elegir. */
const OPCIONES = 3;

@Component({
  selector: 'app-objeto-encontrado',
  templateUrl: './objeto-encontrado.component.html',
  styleUrl: './objeto-encontrado.component.scss',
})
export class ObjetoEncontradoComponent {
  private router = inject(Router);
  private partida = inject(PartidaService);
  private objetos = toSignal(inject(DatosService).getObjetos(), { initialValue: [] as Objeto[] });

  /** 3 objetos distintos al azar (se eligen una sola vez, al cargar el catálogo). */
  readonly opciones = computed(() => barajar(this.objetos()).slice(0, OPCIONES));

  constructor() {
    // Solo se llega aquí desde un nodo de objeto del mapa.
    if (!this.partida.nodoPendiente()) this.router.navigate(['/mapa']);
  }

  elegir(o: Objeto): void {
    this.partida.anadirObjeto(o.id);
    this.volver();
  }

  saltar(): void {
    this.volver();
  }

  private volver(): void {
    this.partida.resolverEvento();
    this.router.navigate(['/mapa']);
  }
}

function barajar<T>(lista: T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}
