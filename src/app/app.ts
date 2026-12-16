import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { MusicaService } from './core/services/musica.service';
import { ContadorZenisComponent } from './shared/components/contador-zenis/contador-zenis.component';

/** Pantallas que forman parte de una partida: en ellas se ven los zenis. */
const PANTALLAS_DE_PARTIDA = ['/mapa', '/objeto', '/deseo', '/batalla', '/entrenamiento'];

@Component({
  imports: [RouterOutlet, ContadorZenisComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('dragonballlike');

  private router = inject(Router);
  /** Se crea al arrancar para que la música siga las rutas desde la primera pantalla. */
  private readonly musica = inject(MusicaService);

  /**
   * Ruta de la pantalla actual (por ejemplo "/mapa").
   * Cada vez que termina una navegación, el router avisa con un NavigationEnd;
   * nos quedamos solo con esos avisos (filter) y sacamos su ruta (map).
   */
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** true si la pantalla actual es de la partida (y hay que enseñar los zenis). */
  readonly jugando = computed(() => this.calcularJugando());

  private calcularJugando(): boolean {
    const url = this.url();
    for (const pantalla of PANTALLAS_DE_PARTIDA) {
      if (url.startsWith(pantalla)) {
        return true;
      }
    }
    return false;
  }
}
