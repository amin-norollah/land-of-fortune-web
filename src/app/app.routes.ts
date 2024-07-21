import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { OverviewComponent } from './pages/overview/overview.component';
import { MineComponent } from './pages/mine/mine.component';
import { MapComponent } from './pages/map/map.component';
import { FriendsComponent } from './pages/friends/friends.component';
import { AirdropComponent } from './pages/airdrop/airdrop.component';
import { ErrorComponent } from './pages/error/error.component';

export const routes: Routes = [
  { path: 'login', title: 'Psycho-Realm: login', component: LoginComponent },
  { path: 'overview', title: 'Psycho-Realm: user', component: OverviewComponent },
  { path: 'mine', title: 'Psycho-Realm: resource', component: MineComponent },
  { path: 'map', title: 'Psycho-Realm: map', component: MapComponent },
  { path: 'friends', title: 'Psycho-Realm: friends', component: FriendsComponent },
  { path: 'airdrop', title: 'Psycho-Realm: airdrop', component: AirdropComponent },

  { path: 'error', component: ErrorComponent },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/error', pathMatch: 'full' },
];
