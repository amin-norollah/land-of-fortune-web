import { Routes } from '@angular/router';
import { AirdropComponent } from './airdrop/airdrop.component';
import { FriendsComponent } from './friends/friends.component';
import { MapComponent } from './map/map.component';
import { MineComponent } from './mine/mine.component';
import { OverviewComponent } from './overview/overview.component';

export const routes: Routes = [
  { path: 'overview', title: 'Psycho-Realm: user', component: OverviewComponent },
  { path: 'mine', title: 'Psycho-Realm: resource', component: MineComponent },
  { path: 'map', title: 'Psycho-Realm: map', component: MapComponent },
  { path: 'friends', title: 'Psycho-Realm: friends', component: FriendsComponent },
  { path: 'airdrop', title: 'Psycho-Realm: airdrop', component: AirdropComponent },

  { path: '', redirectTo: '/overview', pathMatch: 'full' },
];
