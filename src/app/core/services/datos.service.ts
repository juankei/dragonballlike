// =====================================================================
// SERVICIO DE DATOS
// Carga los datos fijos del juego desde los archivos JSON de public/data/.
// =====================================================================

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Deseo } from '../models/deseo.model';
import { Enemigo } from '../models/enemigo.model';
import { Mundo } from '../models/mundo.model';
import { Objeto } from '../models/objeto.model';
import { Personaje } from '../models/personaje.model';

@Injectable({ providedIn: 'root' })
export class DatosService {
  /** Cliente HTTP de Angular, para leer los archivos JSON. */
  private http = inject(HttpClient);

  // Cada método devuelve un Observable: los datos llegan más tarde,
  // cuando el archivo termina de cargarse, y se reciben con subscribe().
  // Lo que va entre < > indica qué tipo de dato traerá
  // (por ejemplo, <Mundo[]> = un array de Mundo).

  /** Lista de mundos (public/data/mundos.json). */
  getMundos(): Observable<Mundo[]> {
    return this.http.get<Mundo[]>('data/mundos.json');
  }

  /** Lista de personajes (public/data/personajes.json). */
  getPersonajes(): Observable<Personaje[]> {
    return this.http.get<Personaje[]>('data/personajes.json');
  }

  /** Lista de objetos (public/data/objetos.json). */
  getObjetos(): Observable<Objeto[]> {
    return this.http.get<Objeto[]>('data/objetos.json');
  }

  /** Enemigos de los nodos de combate (public/data/enemigos.json). */
  getEnemigos(): Observable<Enemigo[]> {
    return this.http.get<Enemigo[]>('data/enemigos.json');
  }

  /** Deseos que concede Shenron (public/data/deseos.json). */
  getDeseos(): Observable<Deseo[]> {
    return this.http.get<Deseo[]>('data/deseos.json');
  }
}
