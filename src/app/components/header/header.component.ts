import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { ProgressBarModule } from 'primeng/progressbar';
import { TooltipModule } from 'primeng/tooltip';
import { UserService } from '../../shared/services/user.service';
@Component({
  selector: 'pr-header',
  standalone: true,
  imports: [ProgressBarModule, TooltipModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  show: boolean = true;
  level: number = 0;
  slogan: string = '';

  readonly levelPrefix: string[] = [
    'Beginner',
    'Novice',
    'Adept',
    'Proficient',
    'Skilled',
    'Expert',
    'Master',
    'Luminary',
    'Authority',
    'Eminence',
    'Grandmaster',
  ];

  constructor(private router: Router, private userService: UserService) {
    //router events to detect navigation changes
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.show = ['main/overview', 'main/world'].includes(event.url.slice(1));
      }
    });
  }

  ngOnInit(): void {
    this.slogan = this.levelPrefix[0];
    this.userService.getUser().subscribe((user) => {
      this.level = user.level;
      this.slogan = this.getUserLevelPrefix(user.level);
    });
  }

  getUserLevelPrefix(level: number): string {
    const prefix = this.levelPrefix[Math.floor(level / 3)] ?? this.levelPrefix[0];
    return prefix;
  }
}
