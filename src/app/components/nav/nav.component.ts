import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'pr-nav',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './nav.component.html',
  styleUrl: './nav.component.scss',
})
export class NavComponent {
  selectedPageIndex: number = 0;
  routes: {
    index: number;
    name: string;
  }[] = [
    {
      index: 0,
      name: 'main/overview',
    },
    {
      index: 1,
      name: 'main/mine',
    },
    {
      index: 2,
      name: 'main/world',
    },
    {
      index: 3,
      name: 'main/friends',
    },
    {
      index: 4,
      name: 'main/tasks',
    },
  ];

  constructor(private router: Router) {
    //router events to detect navigation changes
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        const route = this.routes.find((x) => event.url.includes(x.name));
        if (!route) this.selectedPageIndex = -1;
        else this.selectedPageIndex = route.index;
      }
    });
  }

  onClicked(index: number) {
    this.selectedPageIndex = index;
    this.router.navigate([this.routes[index]?.name || 'login']);
  }
}
