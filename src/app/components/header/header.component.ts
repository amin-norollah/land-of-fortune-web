import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { ProgressBarModule } from 'primeng/progressbar';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'pr-header',
  standalone: true,
  imports: [ProgressBarModule, TooltipModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  show: boolean = true;

  constructor(private router: Router) {
    //router events to detect navigation changes
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.show = ['main/overview', 'main/world'].includes(event.url.slice(1));
      }
    });
  }
}
