import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Mundo } from '../models/mundo.model';
import { Objeto } from '../models/objeto.model';
import { Personaje } from '../models/personaje.model';

@Injectable({ providedIn: 'root' })
export class DatosService {
  private http = inject(HttpClient);

  getMundos(): Observable<Mundo[]> {
    return this.http.get<Mundo[]>('data/mundos.json');
  }

  getPersonajes(): Observable<Personaje[]> {
    return this.http.get<Personaje[]>('data/personajes.json');
  }

  getObjetos(): Observable<Objeto[]> {
    return this.http.get<Objeto[]>('data/objetos.json');
  }
}
