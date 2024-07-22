import { Routes } from '@angular/router';
import { FriendsComponent } from './friends/friends.component';
import { MapComponent } from './map/map.component';
import { MineComponent } from './mine/mine.component';
import { OverviewComponent } from './overview/overview.component';
import { TasksComponent } from './tasks/tasks.component';

export const routes: Routes = [
  { path: 'overview', title: 'Psycho-Realm: user', component: OverviewComponent },
  { path: 'mine', title: 'Psycho-Realm: resource', component: MineComponent },
  { path: 'map', title: 'Psycho-Realm: map', component: MapComponent },
  { path: 'friends', title: 'Psycho-Realm: friends', component: FriendsComponent },
  { path: 'tasks', title: 'Psycho-Realm: airdrop', component: TasksComponent },

  { path: '', redirectTo: '/overview', pathMatch: 'full' },
];
