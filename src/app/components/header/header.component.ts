import { Component, EventEmitter, Output, effect } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { ProgressBarModule } from 'primeng/progressbar';
import { TooltipModule } from 'primeng/tooltip';
import { UserService } from '../../shared/services/user.service';
import { ResourceService } from '../../shared/services/resource.service';
import { forkJoin, tap } from 'rxjs';
import { IResource, ResourceFixTypes } from '../../shared/models/resource.model';
import { GeneralService } from '../../shared/services/general.service';
import { TranslateModule } from '@ngx-translate/core';
import { ICoin } from '../../shared/models/coin.model';
import { IUserConfig } from '../../shared/models/user.model';
import { WorldMode } from '../../pages/main/world/world.component';
import { BadgeModule } from 'primeng/badge';

@Component({
  selector: 'pr-header',
  standalone: true,
  imports: [ProgressBarModule, TooltipModule, TranslateModule, BadgeModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  show: boolean = true;
  level: number = 0;
  slogan: string = '';

  @Output() alertClick = new EventEmitter<void>();
  @Output() menuClick = new EventEmitter<void>();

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

  userConfig?: IUserConfig;
  coin?: ICoin;
  wood?: IResource;
  iron?: IResource;
  stone?: IResource;
  food?: IResource;

  constructor(
    private router: Router,
    private userService: UserService,
    private resourceService: ResourceService,
    protected generalService: GeneralService
  ) {
    //signals
    effect(() => {
      this.userConfig = this.userService.configSignal();
      this.coin = this.resourceService.coinSignal();
      this.wood = this.resourceService.woodSignal();
      this.iron = this.resourceService.ironSignal();
      this.stone = this.resourceService.stoneSignal();
      this.food = this.resourceService.foodSignal();

      if (this.userConfig) {
        this.level = this.userConfig.level;
        this.slogan = this.getUserLevelPrefix(this.userConfig.level);
      }
    });

    //router events to detect navigation changes
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.show = ['main/overview', 'main/world', 'main/world?mode=village'].includes(event.url.slice(1));
      }
    });
  }

  ngOnInit(): void {
    this.slogan = this.levelPrefix[0];

    this.initialData();
  }

  initialData() {
    forkJoin([this.resourceService.getResources(), this.resourceService.getCoins(), this.userService.getUserConfig()])
      .pipe(tap(([resources, coin, config]) => {}))
      .subscribe();
  }

  getUserLevelPrefix(level: number): string {
    const prefix = this.levelPrefix[Math.floor(level / 10)] ?? this.levelPrefix[0];
    return prefix;
  }

  getResourceProduction(resourceName: ResourceFixTypes | 'coin'): string {
    let rate = 0;
    switch (resourceName) {
      case 'coin':
        rate = this.coin ? this.coin.rate + this.coin.extra : 0;
        return this.generalService.formatFloats(rate, 1);
      case 'wood':
        rate = this.wood?.rate || 0;
        return this.generalService.formatIntegers(rate);
      case 'iron':
        rate = this.iron?.rate || 0;
        return this.generalService.formatIntegers(rate);
      case 'stone':
        rate = this.stone?.rate || 0;
        return this.generalService.formatIntegers(rate);
      case 'food':
        rate = this.food ? this.food.rate - (this.food.consumption || 0) : 0;
        return this.generalService.formatIntegers(rate);
    }
  }

  getResourceAmount(resourceName: ResourceFixTypes | 'coin'): string {
    let rate = 0;
    switch (resourceName) {
      case 'coin':
        rate = this.coin ? this.coin.rate + this.coin.extra : 0;
        return this.generalService.formatFloats(rate, 1);
      case 'wood':
        rate = this.wood?.rate || 0;
        return this.generalService.formatIntegers(rate);
      case 'iron':
        rate = this.iron?.rate || 0;
        return this.generalService.formatIntegers(rate);
      case 'stone':
        rate = this.stone?.rate || 0;
        return this.generalService.formatIntegers(rate);
      case 'food':
        rate = this.food ? this.food.rate - (this.food.consumption || 0) : 0;
        return this.generalService.formatIntegers(rate);
    }
  }

  openNewsPage() {
    const mode: WorldMode = 'report';

    //update query parameter without reloading
    this.router.navigate(['/main/world'], {
      queryParams: { mode: mode, index: 1 },
    });
  }

  notificationCount() {
    if (!this.userConfig) return 0;

    return this.userConfig.notification.count < 10 ? this.userConfig.notification.count : '+';
  }
}
