import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Objeto } from '../../../core/models/objeto.model';
import { DatosService } from '../../../core/services/datos.service';
import { PartidaService } from '../../../core/services/partida.service';

/** Panel con la bolsa de objetos y las Bolas de Dragón de la partida. */
@Component({
  selector: 'app-panel-objetos',
  templateUrl: './panel-objetos.component.html',
  styleUrl: './panel-objetos.component.scss',
})
export class PanelObjetosComponent {
  private partida = inject(PartidaService);
  private objetos = toSignal(inject(DatosService).getObjetos(), { initialValue: [] as Objeto[] });

  readonly bolas = [1, 2, 3, 4, 5, 6, 7];
  readonly conseguidas = computed(() => new Set(this.partida.bolasDragon()));

  /** Cada objeto una vez, con cuántos tienes. */
  readonly bolsa = computed(() => {
    const porId = new Map(this.objetos().map((o) => [o.id, o]));
    const cuenta = new Map<string, number>();
    for (const id of this.partida.inventario()) cuenta.set(id, (cuenta.get(id) ?? 0) + 1);
    return [...cuenta].flatMap(([id, cantidad]) => {
      const objeto = porId.get(id);
      return objeto ? [{ objeto, cantidad }] : [];
    });
  });
}
