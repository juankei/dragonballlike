import { Routes } from '@angular/router';
import { InicioComponent } from './features/inicio/inicio.component';
import { EquipoComponent } from './features/equipo/equipo.component';
import { MapaComponent } from './features/mapa/mapa.component';
import { MundosComponent } from './features/mundos/mundos.component';
import { SeleccionPersonaje } from './features/seleccion-personaje/seleccion-personaje';
import { BatallaComponent } from './features/batalla/batalla.component';
import { ObjetoEncontradoComponent } from './features/objeto/objeto-encontrado.component';
import { DeseoComponent } from './features/deseo/deseo.component';
import { EntrenamientoComponent } from './features/entrenamiento/entrenamiento.component';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', component: InicioComponent },
  { path: 'equipo', component: EquipoComponent },
  { path: 'mapa', component: MapaComponent },
  { path: 'mundos', component: MundosComponent },
  { path: 'seleccion-personaje', component: SeleccionPersonaje },
  { path: 'batalla', component: BatallaComponent },
  { path: 'objeto', component: ObjetoEncontradoComponent },
  { path: 'deseo', component: DeseoComponent },
  { path: 'entrenamiento', component: EntrenamientoComponent },
  { path: '**', redirectTo: 'inicio' },
];