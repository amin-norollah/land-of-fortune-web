import { CommonModule } from '@angular/common';
import { Component, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { fadeAnimation } from '../../shared/animations/fadeAnimation';
import { TabViewModule } from 'primeng/tabview';
import { BattleReportItemComponent } from './battle-report-item/battle-report-item.component';
import { AttackType, IAttacks, IBattleNews, IBattleReports } from '../../shared/models/attack.model';
import { ConfigService } from '../../shared/services/config.service';
import { IPeopleType, IResourceType } from '../../shared/models/config.model';
import { AttackService } from '../../shared/services/attack.service';
import { UserService } from '../../shared/services/user.service';
import { IUserConfig } from '../../shared/models/user.model';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { SpinnerComponent } from '../spinner/spinner.component';
import { BadgeModule } from 'primeng/badge';
import { BattleNewsComponent } from './battle-news/battle-news.component';

@Component({
  selector: 'pr-battle-report',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    TabViewModule,
    BattleReportItemComponent,
    SpinnerComponent,
    BadgeModule,
    BattleNewsComponent,
  ],
  templateUrl: './battle-report.component.html',
  styleUrl: './battle-report.component.scss',
  animations: [fadeAnimation],
})
export class BattleReportComponent {
  activeIndex: number = 0;

  //signals
  userConfig?: IUserConfig;
  peopleTypes: IPeopleType[] = [];
  resourceTypes: IResourceType[] = [];
  attacks: IAttacks[] = [];
  srcHistoryReports: IBattleReports[] = [];
  desHistoryReports: IBattleReports[] = [];
  newsReports: IBattleNews[] = [];

  isLoading: boolean = false;

  //badge
  badge: {
    ongoing: number;
    news: number;
    attacks: number;
    defense: number;
  } = {
    ongoing: 0,
    news: 0,
    attacks: 0,
    defense: 0,
  };

  constructor(
    private configService: ConfigService,
    private attackService: AttackService,
    private userService: UserService,
    private activatedRoute: ActivatedRoute
  ) {
    effect(() => {
      this.peopleTypes = this.configService.peopleTypesSignal() || [];
      this.resourceTypes = this.configService.resourceTypesSignal() || [];

      this.attacks =
        this.attackService
          .attackSignal()
          .sort((a, b) => new Date(a.finishedAt).getTime() - new Date(b.finishedAt).getTime()) || [];
      this.srcHistoryReports = this.attackService.historyReportSignal().filter((x) => x.mode === 'src') || [];
      this.desHistoryReports = this.attackService.historyReportSignal().filter((x) => x.mode === 'des') || [];
      this.newsReports = this.attackService.newsReportSignal() || [];

      this.userConfig = this.userService.configSignal();

      //calculate badges
      if (this.userConfig) {
        const lastCheck = new Date(this.userConfig!.notification.lastCheck).getTime() - 2000;
        this.badge = {
          ongoing: this.attacks.filter((x) => new Date(x.createAt).getTime() > lastCheck).length,
          news: this.newsReports.filter((x) => new Date(x.time).getTime() > lastCheck).length,
          attacks: this.srcHistoryReports.filter((x) => new Date(x.createAt).getTime() > lastCheck).length,
          defense: this.desHistoryReports.filter((x) => new Date(x.createAt).getTime() > lastCheck).length,
        };
      }
    });

    //check route's query params
    this.activatedRoute.queryParams.subscribe((params) => {
      this.activeIndex = +params['index'] || 0;
    });
  }

  ngOnInit(): void {
    this.refreshData();
  }

  ngOnDestroy(): void {
    //clear notification count
    if (this.badge.ongoing > 0 || this.badge.attacks > 0 || this.badge.news > 0 || this.badge.defense > 0) {
      this.userService.clearNotification().subscribe(() => {});
    }
  }

  /**
   *
   */
  refreshData(firstCache: boolean = true) {
    this.isLoading = true;
    // if (firstCache)
    forkJoin([this.attackService.getAttacks(firstCache), this.attackService.getNewsReports(firstCache)]).subscribe({
      next: ([attacks, historyReports]) => {
        this.attackService.getHistoryReports(firstCache).subscribe((historyReports) => {
          this.isLoading = false;
        });
      },
      error: (err) => {
        //TODO: Handle any errors
        this.isLoading = false;
      },
    });
    // else console.log('refreshData');
  }

  /**
   *
   */
  claim(event: { reportId: number; attackType: AttackType }) {
    this.attackService.claimRewards(event.reportId, event.attackType).subscribe(() => {
      this.refreshData(false);
    });
  }
}
