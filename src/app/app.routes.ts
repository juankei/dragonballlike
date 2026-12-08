import { Routes } from '@angular/router';
import { InicioComponent } from './features/inicio/inicio.component';
import { EquipoComponent } from './features/equipo/equipo.component';
import { MapaComponent } from './features/mapa/mapa.component';
import { MundosComponent } from './features/mundos/mundos.component';
import { BatallaComponent } from './features/batalla/batalla.component';
export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', component: InicioComponent },
  { path: 'equipo', component: EquipoComponent },
  { path: 'mapa', component: MapaComponent },
  { path: 'mundos', component: MundosComponent },
  { path: 'batalla', component: BatallaComponent },
  { path: '**', redirectTo: 'inicio' },
];