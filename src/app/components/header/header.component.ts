import { Component, effect } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { ProgressBarModule } from 'primeng/progressbar';
import { TooltipModule } from 'primeng/tooltip';
import { UserService } from '../../shared/services/user.service';
import { ResourceService } from '../../shared/services/resource.service';
import { forkJoin, tap } from 'rxjs';
import { IResource, ResourceFixTypes } from '../../shared/models/resource.model';
import { GeneralService } from '../../shared/services/general.service';
import { TranslateModule } from '@ngx-translate/core';
@Component({
  selector: 'pr-header',
  standalone: true,
  imports: [ProgressBarModule, TooltipModule, TranslateModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  show: boolean = true;
  level: number = 0;
  slogan: string = '';

  readonly levelPrefix: string[] = [
    'beginner',
    'novice',
    'adept',
    'proficient',
    'skilled',
    'expert',
    'master',
    'luminary',
    'authority',
    'eminence',
    'grandmaster',
  ];

  coin: IResource | null = null;
  wood: IResource | null = null;
  iron: IResource | null = null;
  stone: IResource | null = null;
  food: IResource | null = null;

  constructor(
    private router: Router,
    private userService: UserService,
    private resourceService: ResourceService,
    private generalService: GeneralService
  ) {
    //signals
    effect(() => {
      this.coin = this.resourceService.coinSignal();
      this.wood = this.resourceService.woodSignal();
      this.iron = this.resourceService.ironSignal();
      this.stone = this.resourceService.stoneSignal();
      this.food = this.resourceService.foodSignal();
    });

    //router events to detect navigation changes
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.show = ['main/overview', 'main/world'].includes(event.url.slice(1));
      }
    });
  }

  ngOnInit(): void {
    this.slogan = this.levelPrefix[0];

    this.initialData();
  }

  initialData() {
    forkJoin([this.resourceService.getResources(), this.userService.getUserConfig()])
      .pipe(
        tap(([resources, config]) => {
          this.level = config.config.level;
          this.slogan = this.getUserLevelPrefix(config.config.level);
          // this.resources = resources;
        })
      )
      .subscribe();
  }

  getUserLevelPrefix(level: number): string {
    const prefix = this.levelPrefix[Math.floor(level / 3)] ?? this.levelPrefix[0];
    return prefix;
  }

  getResourceProduction(resourceName: ResourceFixTypes): string {
    let rate = 0;
    switch (resourceName) {
      case 'coin':
        rate = this.coin?.rate || 0;
        break;
      case 'wood':
        rate = this.wood?.rate || 0;
        break;
      case 'iron':
        rate = this.iron?.rate || 0;
        break;
      case 'stone':
        rate = this.stone?.rate || 0;
        break;
      case 'food':
        rate = this.food?.rate || 0;
        break;
    }

    return this.generalService.formatProductionRate(rate);
  }
}
