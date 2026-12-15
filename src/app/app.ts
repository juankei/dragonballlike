import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MusicaService } from './core/services/musica.service';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('dragonballlike');
  /** Se crea al arrancar para que la música siga las rutas desde la primera pantalla. */
  private readonly musica = inject(MusicaService);
}
