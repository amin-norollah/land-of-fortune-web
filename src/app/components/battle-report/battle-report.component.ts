import { CommonModule } from '@angular/common';
import { Component, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { fadeAnimation } from '../../shared/animations/fadeAnimation';
import { TabViewModule } from 'primeng/tabview';
import { BattleReportItemComponent } from './battle-report-item/battle-report-item.component';
import { AttackType, IAttacks, IBattleReports } from '../../shared/models/attack.model';
import { ConfigService } from '../../shared/services/config.service';
import { IPeopleType, IResourceType } from '../../shared/models/config.model';
import { AttackService } from '../../shared/services/attack.service';
import { UserService } from '../../shared/services/user.service';
import { IUserConfig } from '../../shared/models/user.model';

@Component({
  selector: 'pr-battle-report',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, TabViewModule, BattleReportItemComponent],
  templateUrl: './battle-report.component.html',
  styleUrl: './battle-report.component.scss',
  animations: [fadeAnimation],
})
export class BattleReportComponent {
  // testAttack: IAttacks = {
  //   id: 6,
  //   finishedAt: new Date('2024-09-08T15:46:27.141Z'),
  //   createAt: new Date('2024-09-08T15:06:27.149Z'),
  //   type: 'raiding',
  //   mapId: 1,
  //   coordinate: '-1,1',
  //   tileId: 14,
  //   members: 'Danesh,Amin',
  //   srcVillageId: 1,
  //   destVillageId: 2,
  //   srcUserConfigId: 2,
  //   desUserConfigId: 1,
  //   attackPeople: [
  //     {
  //       id: 6,
  //       num: 1,
  //       peopleId: 4,
  //       villageAttackId: 6,
  //       createdAt: new Date('2024-09-08T15:06:27.154Z'),
  //       people: {
  //         id: 4,
  //         amount: 15,
  //         block: 11,
  //         updatedAt: new Date('2024-09-08T15:06:27.125Z'),
  //         peopleTypesId: 4,
  //         villageId: 1,
  //       },
  //     },
  //   ],
  // };

  activeIndex: number = 0;

  //signals
  userConfig?: IUserConfig;
  peopleTypes: IPeopleType[] = [];
  resourceTypes: IResourceType[] = [];
  attacks: IAttacks[] = [];
  srcHistoryReports: IBattleReports[] = [];
  desHistoryReports: IBattleReports[] = [];

  constructor(
    private configService: ConfigService,
    private attackService: AttackService,
    private userService: UserService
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

      this.userConfig = this.userService.configSignal();
    });
  }

  ngOnInit(): void {
    this.attackService.getAttacks().subscribe(() => {});
    this.attackService.getHistoryReports().subscribe(() => {});
  }

  /**
   *
   */
  refreshData() {
    this.attackService.getAttacks(false).subscribe(() => {});
    this.attackService.getHistoryReports(false).subscribe(() => {});
  }

  /**
   *
   */
  claim(event: { reportId: number; attackType: AttackType }) {
    this.attackService.claimRewards(event.reportId, event.attackType).subscribe(() => {
      this.refreshData();
    });
  }
}
