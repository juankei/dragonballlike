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
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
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
    expect(component.video()).toBe('video/video.mp4');
    expect(component.enObras()).toBeNull();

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
    expect(component.enObras()?.nombre).toBe('Capsule Corp.');
    component.cerrarAviso();
    expect(partida.nodoPendiente()).toBeNull();
  });
});
