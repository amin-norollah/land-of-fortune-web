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
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { SpinnerComponent } from '../spinner/spinner.component';

@Component({
  selector: 'pr-battle-report',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, TabViewModule, BattleReportItemComponent, SpinnerComponent],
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
    });

    //check route's query params
    this.activatedRoute.queryParams.subscribe((params) => {
      this.activeIndex = +params['index'] || 0;
    });
  }

  ngOnInit(): void {
    this.refreshData();
  }

  /**
   *
   */
  refreshData(firstCache: boolean = true) {
    this.isLoading = true;
    forkJoin([
      this.attackService.getAttacks(firstCache),
      this.attackService.getHistoryReports(firstCache),
      this.attackService.getNewsReports(firstCache),
    ]).subscribe({
      next: ([attacks, historyReports, newsReports]) => {
        this.isLoading = false;
      },
      error: (err) => {
        //TODO: Handle any errors
        this.isLoading = false;
      },
    });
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
