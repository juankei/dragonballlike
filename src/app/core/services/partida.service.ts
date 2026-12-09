import { Service, signal } from '@angular/core';

/** Estado de la partida en curso. */
@Service()
export class PartidaService {
  readonly mundoId = signal('tierra');
  readonly personajeId = signal<string | null>(null);
}
