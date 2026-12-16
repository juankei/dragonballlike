import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { NodoMapa } from '../../core/models/mapa.model';
import { PartidaService } from '../../core/services/partida.service';
import { MapaComponent } from './mapa.component';

describe('MapaComponent', () => {
  let component: MapaComponent;
  let fixture: ComponentFixture<MapaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapaComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    fixture = TestBed.createComponent(MapaComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('avanza a recuperación y resuelve el evento al terminar el vídeo', () => {
    const partida = TestBed.inject(PartidaService);
    const nodo = partida.mapa()!.nodos[partida.mapa()!.nodos[partida.actual()!].hijos[0]];
    const recuperacion: NodoMapa = { ...nodo, tipo: 'recuperacion' };

    component.visitar(recuperacion);
    expect(partida.actual()).toBe(nodo.id);
    expect(partida.nodoPendiente()).toBe(nodo.id);
    expect(component.video()).toBe('video/heal.mp4');
    expect(component.aviso()).toBeNull();

    component.finVideo();
    expect(component.video()).toBeNull();
    expect(partida.nodoPendiente()).toBeNull();
  });

  it('no inicia un vídeo para un nodo inaccesible', () => {
    const partida = TestBed.inject(PartidaService);
    const actual = partida.actual();
    const nodo: NodoMapa = { id: 'inaccesible', fila: 1, tipo: 'recuperacion', x: 0, y: 0, hijos: [] };

    component.visitar(nodo);
    expect(partida.actual()).toBe(actual);
    expect(partida.nodoPendiente()).toBeNull();
    expect(component.video()).toBeNull();
  });

  it('conserva la navegación a objetos y el aviso para otros eventos', () => {
    const partida = TestBed.inject(PartidaService);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate');
    const nodo = partida.mapa()!.nodos[partida.mapa()!.nodos[partida.actual()!].hijos[0]];

    component.visitar({ ...nodo, tipo: 'objeto' });
    expect(navegar).toHaveBeenCalledWith(['/objeto']);
    expect(partida.nodoPendiente()).toBe(nodo.id);

    partida.nuevaPartida();
    const siguiente = partida.mapa()!.nodos[partida.mapa()!.nodos[partida.actual()!].hijos[0]];
    component.visitar({ ...siguiente, tipo: 'tienda' });
    expect(component.aviso()?.titulo).toBe('WORK IN PROGRESS');
    expect(component.aviso()?.lineas[0]).toContain('Capsule Corp.');
    component.cerrarAviso();
    expect(partida.nodoPendiente()).toBeNull();
  });

  /** Mueve al jugador al primer hijo del nodo actual, haciéndolo del tipo indicado. */
  function visitarComo(tipo: NodoMapa['tipo']): void {
    const partida = TestBed.inject(PartidaService);
    const nodo = partida.mapa()!.nodos[partida.mapa()!.nodos[partida.actual()!].hijos[0]];
    component.visitar({ ...nodo, tipo: tipo });
  }

  it('el entrenamiento lleva a la pantalla de minijuegos', () => {
    const partida = TestBed.inject(PartidaService);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate');
    partida.nuevaPartida();
    visitarComo('entrenamiento');
    expect(navegar).toHaveBeenCalledWith(['/entrenamiento']);
    expect(partida.nodoPendiente()).not.toBeNull();
    // El nivel se sube al terminar el minijuego, no al entrar.
    expect(partida.nivel()).toBe(1);
  });

  it('los nodos de combate llevan a la pantalla de batalla', () => {
    const partida = TestBed.inject(PartidaService);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate');
    partida.nuevaPartida();
    visitarComo('saibaman');
    expect(navegar).toHaveBeenCalledWith(['/batalla']);
    expect(partida.nodoPendiente()).not.toBeNull();
  });

  it('la cápsula de recuperación cura el daño al acabar el vídeo', () => {
    const partida = TestBed.inject(PartidaService);
    partida.nuevaPartida();
    partida.guardarPs(5, 24);
    visitarComo('recuperacion');
    component.finVideo();
    expect(partida.danoRecibido()).toBe(0);
  });

  it('al reunir las 7 bolas, cerrar el aviso lleva a pedir el deseo', () => {
    const partida = TestBed.inject(PartidaService);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate');
    partida.nuevaPartida();
    for (let i = 0; i < 7; i++) partida.conseguirBola();
    visitarComo('saibaman');
    component.cerrarAviso();
    expect(navegar).toHaveBeenCalledWith(['/deseo']);
    expect(partida.nodoPendiente()).not.toBeNull();
  });
});
