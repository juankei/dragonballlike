import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SeleccionPersonaje } from './seleccion-personaje';

describe('SeleccionPersonaje', () => {
  let component: SeleccionPersonaje;
  let fixture: ComponentFixture<SeleccionPersonaje>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SeleccionPersonaje],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SeleccionPersonaje);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
