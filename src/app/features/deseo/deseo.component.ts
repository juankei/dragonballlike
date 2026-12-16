// =====================================================================
// PANTALLA "¡PIDE UN DESEO!"
// Aparece al llegar al nodo de las Bolas de Dragón. Primero se ve el
// vídeo de Shenron a pantalla completa y después el jugador elige uno
// de los 3 deseos. Al elegir, se muestra lo que ha conseguido y vuelve
// al mapa.
// =====================================================================

import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Deseo } from '../../core/models/deseo.model';
import { DatosService } from '../../core/services/datos.service';
import { PartidaService } from '../../core/services/partida.service';
import { AvisoComponent } from '../../shared/components/aviso/aviso.component';
import { VideoOverlayComponent } from '../../shared/components/video-overlay/video-overlay.component';

/** Vídeo de Shenron que se reproduce antes de elegir el deseo. */
const VIDEO_DESEO = 'video/deseo.mp4';

@Component({
  imports: [AvisoComponent, VideoOverlayComponent],
  selector: 'app-deseo',
  templateUrl: './deseo.component.html',
  styleUrl: './deseo.component.scss',
})
export class DeseoComponent {
  private router = inject(Router);
  private partida = inject(PartidaService);
  private datos = inject(DatosService);

  /**
   * Los 3 deseos (public/data/deseos.json). toSignal() convierte el Observable
   * del servicio en un signal: empieza valiendo [] y se rellena cuando llegan los datos.
   */
  readonly deseos = toSignal(this.datos.getDeseos(), { initialValue: [] });
  /** Catálogo de objetos, para el deseo que da un objeto al azar. */
  private objetos = toSignal(this.datos.getObjetos(), { initialValue: [] });

  /** Ruta del vídeo de Shenron (null cuando ya ha terminado). */
  readonly video = signal<string | null>(VIDEO_DESEO);
  /** Lo que ha concedido Shenron (null = todavía no se ha elegido deseo). */
  readonly premio = signal<string | null>(null);
  /**
   * true si se ha llegado aquí por reunir las 7 Bolas de Dragón
   * (y no por el nodo de Bolas de Dragón del mapa).
   */
  readonly porLasSiete = this.partida.bolasCompletas();

  constructor() {
    // Solo se llega aquí desde el nodo de las Bolas de Dragón del mapa.
    // Si no hay ningún nodo pendiente, se vuelve al mapa.
    if (!this.partida.nodoPendiente()) {
      this.router.navigate(['/mapa']);
    }
  }

  /** Se ejecuta cuando termina (o se salta) el vídeo: se muestran los deseos. */
  finVideo(): void {
    this.video.set(null);
  }

  /** Texto corto que resume lo que da el deseo, para la etiqueta de la tarjeta. */
  etiqueta(d: Deseo): string {
    switch (d.efecto) {
      case 'zenis':
        return '+' + d.cantidad + ' ZENIS';
      case 'niveles':
        return '+' + d.cantidad + ' NIVELES';
      default:
        return 'OBJETO AL AZAR';
    }
  }

  /** El jugador pide el deseo "d": se aplica su efecto y se muestra el premio. */
  elegir(d: Deseo): void {
    // Si ya se ha pedido un deseo, no se puede pedir otro.
    if (this.premio() !== null) {
      return;
    }
    switch (d.efecto) {
      case 'zenis':
        this.partida.anadirZenis(d.cantidad);
        this.premio.set(d.cantidad + ' zenis');
        break;
      case 'niveles': {
        // subirNiveles() devuelve los niveles que ha subido de verdad (no pasa de 100).
        const subidos = this.partida.subirNiveles(d.cantidad);
        this.premio.set(subidos + ' niveles (Nv. ' + this.partida.nivel() + ')');
        break;
      }
      case 'objeto':
        // TODO: más adelante este deseo dará algo mejor que un objeto al azar.
        this.premio.set(this.darObjetosAlAzar(d.cantidad));
        break;
    }
  }

  /** Da el evento por terminado y vuelve al mapa. */
  volver(): void {
    // Tras el deseo, las 7 Bolas de Dragón se dispersan por el mundo.
    if (this.porLasSiete) {
      this.partida.vaciarBolas();
    }
    this.partida.resolverEvento();
    this.router.navigate(['/mapa']);
  }

  /**
   * Mete "cantidad" objetos al azar del catálogo en la bolsa.
   * Devuelve sus nombres separados por comas, para enseñárselos al jugador.
   */
  private darObjetosAlAzar(cantidad: number): string {
    const catalogo = this.objetos();
    const nombres: string[] = [];
    for (let k = 0; k < cantidad && catalogo.length > 0; k++) {
      const o = catalogo[Math.floor(Math.random() * catalogo.length)];
      this.partida.anadirObjeto(o.id);
      nombres.push(o.nombre);
    }
    return nombres.join(', ');
  }
}
