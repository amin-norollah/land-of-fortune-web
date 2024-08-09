import { Routes } from '@angular/router';
import { FriendsComponent } from './friends/friends.component';
import { MineComponent } from './mine/mine.component';
import { OverviewComponent } from './overview/overview.component';
import { TasksComponent } from './tasks/tasks.component';
import { WorldComponent } from './world/world.component';

export const routes: Routes = [
  { path: 'overview', title: 'Psycho-Realm: user', component: OverviewComponent },
  { path: 'mine', title: 'Psycho-Realm: resource', component: MineComponent },
  { path: 'world', title: 'Psycho-Realm: world', component: WorldComponent },
  { path: 'friends', title: 'Psycho-Realm: friends', component: FriendsComponent },
  { path: 'tasks', title: 'Psycho-Realm: airdrop', component: TasksComponent },

  { path: '', redirectTo: '/overview', pathMatch: 'full' },
];
