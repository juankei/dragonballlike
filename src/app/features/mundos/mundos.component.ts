import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Mundo } from '../../core/models/mundo.model';
import { DatosService } from '../../core/services/datos.service';
import { PartidaService } from '../../core/services/partida.service';

@Component({
  selector: 'app-mundos',
  templateUrl: './mundos.component.html',
  styleUrl: './mundos.component.scss',
})
export class MundosComponent {
  private router = inject(Router);
  private datos = inject(DatosService);
  private partida = inject(PartidaService);

  readonly mundos = toSignal(this.datos.getMundos(), { initialValue: [] });

  fondo(m: Mundo): string {
    return `url('${m.imagen}'), ${m.degradado}`;
  }

  entrar(m: Mundo) {
    if (!m.desbloqueadoPorDefecto) return;
    this.partida.mundoId.set(m.id);
    this.router.navigate(['/seleccion-personaje']);
  }

  atras() {
    this.router.navigate(['/inicio']);
  }
}
