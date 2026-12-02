import { Routes } from '@angular/router';
import { InicioComponent } from './features/inicio/inicio.component';
import { EquipoComponent } from './features/equipo/equipo.component';
import { MapaComponent } from './features/mapa/mapa.component';
import { MundosComponent } from './features/mundos/mundos.component';
export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', component: InicioComponent },
  { path: 'equipo', component: EquipoComponent },
  { path: 'mapa', component: MapaComponent },
  { path: 'mundos', component: MundosComponent },
  { path: '**', redirectTo: 'inicio' },
];