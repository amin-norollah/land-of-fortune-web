import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { ErrorComponent } from './pages/error/error.component';
import { MainComponent } from './pages/main/main.component';

export const routes: Routes = [
  { path: 'login', title: 'Psycho-Realm: login', component: LoginComponent },
  {
    path: 'main',
    component: MainComponent,
    loadChildren: () => import('./pages/main/main.routes').then((feature) => feature.routes),
  },

  { path: 'error', component: ErrorComponent },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/error', pathMatch: 'full' },
];
