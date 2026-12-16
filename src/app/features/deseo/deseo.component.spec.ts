import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Deseo } from '../../core/models/deseo.model';
import { PartidaService } from '../../core/services/partida.service';
import { DeseoComponent } from './deseo.component';

const MILLONARIO: Deseo = {
  id: 'millonario',
  nombre: '¡Deseo ser millonario!',
  descripcion: '',
  icono: '',
  efecto: 'zenis',
  cantidad: 1000,
};
const FUERZA: Deseo = { ...MILLONARIO, id: 'fuerza', efecto: 'niveles', cantidad: 10 };

describe('DeseoComponent', () => {
  let component: DeseoComponent;
  let fixture: ComponentFixture<DeseoComponent>;
  let partida: PartidaService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeseoComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    partida = TestBed.inject(PartidaService);
    partida.nuevaPartida();
    fixture = TestBed.createComponent(DeseoComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('el deseo de ser millonario da zenis', () => {
    component.elegir(MILLONARIO);
    expect(partida.zenis()).toBe(1100);
    expect(component.premio()).toBe('1000 zenis');
  });

  it('el deseo de ser más fuerte da niveles, y solo se puede pedir un deseo', () => {
    component.elegir(FUERZA);
    component.elegir(MILLONARIO);
    expect(partida.nivel()).toBe(11);
    expect(partida.zenis()).toBe(100);
  });

  it('si se pide con las 7 bolas, se vacían al volver al mapa', () => {
    for (let i = 0; i < 7; i++) partida.conseguirBola();
    const conBolas = TestBed.createComponent(DeseoComponent).componentInstance;
    expect(conBolas.porLasSiete).toBe(true);
    conBolas.elegir(MILLONARIO);
    conBolas.volver();
    expect(partida.bolasDragon()).toEqual([]);
  });
});
