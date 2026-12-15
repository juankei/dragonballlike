// =====================================================================
// SERVICIO DE MÚSICA
// Pone la música de fondo según la pantalla en la que estás (ver
// core/data/musica.ts). Al cambiar de zona cambia la lista; dentro de
// la misma zona la música sigue sin cortarse.
// =====================================================================

import { Service, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { LISTAS_MUSICA, VOLUMEN_MUSICA, ZONA_POR_RUTA, ZonaMusica } from '../data/musica';

@Service()
export class MusicaService {
  private router = inject(Router);

  private readonly audio = new Audio();
  private zona: ZonaMusica | null = null;
  private indice = 0;
  /** Canciones seguidas que han fallado: si fallan todas, paramos para no entrar en bucle. */
  private fallos = 0;
  /** Pausa pedida desde fuera (por ejemplo, mientras suena un vídeo). */
  private pausada = false;

  constructor() {
    this.audio.volume = VOLUMEN_MUSICA;
    this.audio.addEventListener('ended', () => this.siguiente());
    this.audio.addEventListener('error', () => this.alFallar());
    this.audio.addEventListener('playing', () => (this.fallos = 0));

    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe((e) => this.cambiarZona(this.zonaDe(e.urlAfterRedirects)));

    // Los navegadores no dejan sonar audio hasta que el jugador interactúa:
    // si el primer intento se bloqueó, se vuelve a intentar con el primer clic o tecla.
    const desbloquear = () => this.reproducir();
    document.addEventListener('pointerdown', desbloquear, { once: true });
    document.addEventListener('keydown', desbloquear, { once: true });
  }

  /** Para la música un momento (sin perder por dónde iba). */
  pausar(): void {
    this.pausada = true;
    this.audio.pause();
  }

  /** Sigue la música donde se quedó. */
  reanudar(): void {
    this.pausada = false;
    this.reproducir();
  }

  private zonaDe(url: string): ZonaMusica | null {
    const ruta = url.split(/[?#]/)[0].split('/').filter(Boolean)[0] ?? '';
    return ZONA_POR_RUTA[ruta] ?? null;
  }

  private cambiarZona(zona: ZonaMusica | null): void {
    if (zona === this.zona) return;
    this.zona = zona;
    this.indice = 0;
    this.fallos = 0;
    if (!zona) {
      this.audio.pause();
      this.audio.removeAttribute('src');
      return;
    }
    this.cargar();
  }

  private cargar(): void {
    if (!this.zona) return;
    const lista = LISTAS_MUSICA[this.zona];
    if (lista.length === 0) return;
    this.audio.src = lista[this.indice % lista.length];
    this.reproducir();
  }

  private reproducir(): void {
    if (this.pausada || !this.audio.src) return;
    this.audio.play().catch(() => {
      // Bloqueado por el navegador: se reintenta con la primera interacción.
    });
  }

  private siguiente(): void {
    this.indice++;
    this.cargar();
  }

  private alFallar(): void {
    if (!this.zona) return;
    this.fallos++;
    if (this.fallos >= LISTAS_MUSICA[this.zona].length) return;
    this.siguiente();
  }
}
