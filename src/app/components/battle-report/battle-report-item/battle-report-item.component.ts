import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AttackType, IAttacks, IBattleReports } from '../../../shared/models/attack.model';
import { AccordionModule } from 'primeng/accordion';
import { GeneralService } from '../../../shared/services/general.service';
import { IPeopleType, IResourceType } from '../../../shared/models/config.model';
import { IBattleReportDetails } from '../../../shared/models/battleReport.model';
import { GreenButtonComponent } from '../../../shared/components/green-button/green-button.component';
import { RedButtonComponent } from '../../../shared/components/red-button/red-button.component';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { WorldMode } from '../../../pages/main/world/world.component';
import { Subscription, interval, takeWhile } from 'rxjs';
import { fadeWithDelayAnimation } from '../../../shared/animations/fadeAnimation';
import { BattleScoreComponent } from '../battle-score/battle-score.component';

@Component({
  selector: 'pr-battle-report-item',
  standalone: true,
  imports: [
    CommonModule,
    AccordionModule,
    GreenButtonComponent,
    RedButtonComponent,
    TranslateModule,
    BattleScoreComponent,
  ],
  templateUrl: './battle-report-item.component.html',
  styleUrl: './battle-report-item.component.scss',
  animations: [fadeWithDelayAnimation],
})
export class BattleReportItemComponent {
  protected isLoading: boolean = false;

  @Input() mode: 'ongoing' | 'history' = 'ongoing';
  @Input() username: string = '';
  @Input() peopleTypes: IPeopleType[] = [];
  @Input() resourceTypes: IResourceType[] = [];

  private _history?: IBattleReports;
  @Input() set history(value: IBattleReports) {
    this._history = value;
    this.battleReportDetails = value.report;

    //get members
    const str = value.members.split(',');
    this.members = { attacker: str[0], defender: str[1] };

    //set isSucceeded
    this.isSucceeded =
      value.mode === 'src'
        ? this.battleReportDetails?.result !== 'failed'
        : this.battleReportDetails?.result === 'failed';
  }

  get history(): IBattleReports | undefined {
    return this._history;
  }

  private _attack?: IAttacks;
  @Input() set attack(attack: IAttacks) {
    this._attack = attack;
    const finishedAt = new Date(attack.finishedAt);
    this.timer = Math.max((finishedAt.getTime() - Date.now()) / 1000, 0);
    if (this.timer > 0) {
      this.reduceTimer();
    } else {
      //get new attack and report
      this.completed.emit();
    }

    //get members
    const str = attack.members.split(',');
    this.members = { attacker: str[0], defender: str[1] };
  }
  get attack(): IAttacks | undefined {
    return this._attack;
  }

  @Output() claim = new EventEmitter<{ reportId: number; attackType: AttackType }>();
  @Output() completed = new EventEmitter<void>();

  //members
  members: { attacker: string; defender: string } = { attacker: '', defender: '' };

  //history report decoded
  battleReportDetails?: IBattleReportDetails;

  //success for history
  isSucceeded: boolean = false;

  //timer
  timer: number = 0;
  subscription?: Subscription;

  //reports

  constructor(
    private router: Router,
    protected generalService: GeneralService
  ) {}

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  /**
   *
   */
  reduceTimer(): void {
    this.subscription = interval(1000)
      .pipe(takeWhile(() => this.timer > 0))
      .subscribe(() => {
        this.timer--;
        if (this.timer <= 0) {
          //emit refresh signal
          this.completed.emit();

          //destroy subscription
          setTimeout(() => {
            this.subscription?.unsubscribe();
          }, 100);
        }
      });
  }

  /**
   *
   */
  getPeopleName(peopleTypeId: number): string {
    return this.peopleTypes.find((x) => x.id === peopleTypeId)?.name || 'worker';
  }

  /**
   *
   */
  onClaim() {
    if (this._history && this.battleReportDetails)
      this.claim.emit({
        reportId: this._history.id,
        attackType: this.battleReportDetails.type as AttackType,
      });
  }

  /**
   *
   */
  activeIndex?: number | number[] = -1;
  activeIndexChange(index: number | number[]) {
    this.activeIndex = index;
  }

  /**
   *
   */
  getLootsReport() {
    //this.activeIndex for prevent rerendering
    if (this.mode === 'ongoing' || this.activeIndex !== 0) return [];

    const loots: {
      name: string;
      num: number;
    }[] = [];
    for (const item of this.battleReportDetails?.attacker.loots || []) {
      const resourceType = this.resourceTypes.find((x) => x.id === item.resourceTypesId);
      loots.push({ name: resourceType?.name || '', num: item.amount });
    }
    return loots;
  }

  /**
   *
   */
  getInvolvedReport() {
    //this.activeIndex for prevent rerendering
    if (this.mode === 'ongoing' || this.activeIndex !== 0) return [];

    const involved: {
      name: string;
      num: number;
    }[] = [];
    const array =
      this.battleReportDetails?.peopleInvolved?.sort((a, b) => {
        return b.peopleTypeId - a.peopleTypeId;
      }) || [];
    for (const item of array) {
      const peopleType = this.peopleTypes.find((x) => x.id === item.peopleTypeId);
      involved.push({ name: peopleType?.name || '', num: item.num });
    }
    return involved;
  }
  /**
   *
   */
  getCaptivesReport() {
    //this.activeIndex for prevent rerendering
    if (this.mode === 'ongoing' || this.activeIndex !== 0) return [];

    const captives: {
      name: string;
      num: number;
    }[] = [];
    const array =
      this.battleReportDetails?.attacker.captives?.sort((a, b) => {
        return b.peopleTypeId - a.peopleTypeId;
      }) || [];
    for (const item of array) {
      const peopleType = this.peopleTypes.find((x) => x.id === item.peopleTypeId);
      captives.push({ name: peopleType?.name || '', num: item.num });
    }
    return captives;
  }

  /**
   *
   */
  getDeadReport() {
    //this.activeIndex for prevent rerendering
    if (this.mode === 'ongoing' || this.activeIndex !== 0) return [];

    const dead: {
      name: string;
      num: number;
    }[] = [];
    const array =
      this.battleReportDetails?.attacker.dead?.sort((a, b) => {
        return b.peopleTypeId - a.peopleTypeId;
      }) || [];
    for (const item of array) {
      const peopleType = this.peopleTypes.find((x) => x.id === item.peopleTypeId);
      dead.push({ name: peopleType?.name || '', num: item.num });
    }
    return dead;
  }

  /**
   *
   */
  getDefenderPrisonersReport() {
    //this.activeIndex for prevent rerendering
    if (this.mode === 'ongoing' || this.activeIndex !== 1) return [];

    const captives: {
      name: string;
      num: number;
    }[] = [];
    const array =
      this.battleReportDetails?.defender?.captives?.sort((a, b) => {
        return b.peopleTypeId - a.peopleTypeId;
      }) || [];
    for (const item of array) {
      const peopleType = this.peopleTypes.find((x) => x.id === item.peopleTypeId);
      captives.push({ name: peopleType?.name || '', num: item.num });
    }
    return captives;
  }

  /**
   *
   */
  getDefenderDeadReport() {
    //this.activeIndex for prevent rerendering
    if (this.mode === 'ongoing' || this.activeIndex !== 1) return [];

    const dead: {
      name: string;
      num: number;
    }[] = [];
    const array =
      this.battleReportDetails?.defender?.dead?.sort((a, b) => {
        return b.peopleTypeId - a.peopleTypeId;
      }) || [];
    for (const item of array) {
      const peopleType = this.peopleTypes.find((x) => x.id === item.peopleTypeId);
      dead.push({ name: peopleType?.name || '', num: item.num });
    }
    return dead;
  }

  /**
   *
   */
  getScoreReport() {
    return (this.battleReportDetails?.scores.defense || 0) * 100;
  }

  /**
   *
   */
  goToMap(type: 'attacker' | 'defender') {
    const mode: WorldMode = 'map';
    //update query parameter without reloading

    if (this.mode === 'history') {
      console.log('this.battleReportDetails', this.battleReportDetails);
      this.router.navigate(['/main/world'], {
        queryParams: {
          mode: mode,
          location:
            type === 'attacker'
              ? `${this.battleReportDetails?.srcAddress.mapId},${this.battleReportDetails?.srcAddress.blockCo},${this.battleReportDetails?.srcAddress.tileId}`
              : `${this.battleReportDetails?.desAddress.mapId},${this.battleReportDetails?.desAddress.blockCo},${this.battleReportDetails?.desAddress.tileId}`,
        },
      });
    } else if (this.mode === 'ongoing') {
      this.router.navigate(['/main/world'], {
        queryParams: {
          mode: mode,
          location:
            type === 'attacker'
              ? `${this._attack?.srcAddress.mapId},${this._attack?.srcAddress.blockCo},${this._attack?.srcAddress.tileId}`
              : `${this._attack?.desAddress.mapId},${this._attack?.desAddress.blockCo},${this._attack?.desAddress.tileId}`,
        },
      });
    }
  }
}
