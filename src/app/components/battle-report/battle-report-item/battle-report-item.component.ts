import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AttackType, IAttacks, IBattleReports } from '../../../shared/models/attack.model';
import { AccordionModule } from 'primeng/accordion';
import { GeneralService } from '../../../shared/services/general.service';
import { IPeopleType } from '../../../shared/models/config.model';
import { AttackService } from '../../../shared/services/attack.service';
import { IBattleReportDetails } from '../../../shared/models/battleReport.model';
import { GreenButtonComponent } from '../../../shared/components/green-button/green-button.component';
import { RedButtonComponent } from '../../../shared/components/red-button/red-button.component';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'pr-battle-report-item',
  standalone: true,
  imports: [CommonModule, AccordionModule, GreenButtonComponent, RedButtonComponent, TranslateModule],
  templateUrl: './battle-report-item.component.html',
  styleUrl: './battle-report-item.component.scss',
})
export class BattleReportItemComponent {
  protected isLoading: boolean = false;

  @Input() mode: 'ongoing' | 'history' = 'ongoing';
  @Input() peopleTypes: IPeopleType[] = [];

  private _history?: IBattleReports;
  @Input() set history(value: IBattleReports) {
    this._history = value;
    this.battleReportDetails = JSON.parse(value.report);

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
      this.refresh.emit();
    }

    //get members
    const str = attack.members.split(',');
    this.members = { attacker: str[0], defender: str[1] };
  }
  get attack(): IAttacks | undefined {
    return this._attack;
  }

  @Output() claim = new EventEmitter<{ reportId: number; attackType: AttackType }>();
  @Output() refresh = new EventEmitter<void>();

  //members
  members: { attacker: string; defender: string } = { attacker: '', defender: '' };

  //history report decoded
  battleReportDetails?: IBattleReportDetails;

  //success for history
  isSucceeded: boolean = false;

  //timer
  timer: number = 0;
  subscription: any;

  constructor(
    protected generalService: GeneralService,
    private attackService: AttackService
  ) {}

  ngOnDestroy(): void {
    if (this.subscription) clearTimeout(this.subscription);
  }

  reduceTimer() {
    if (this.timer > 0) {
      this.timer--;
      this.subscription = setTimeout(() => {
        this.reduceTimer();
      }, 1000);
    } else {
      //get new attack and report
      this.refresh.emit();
    }
  }

  getPeopleName(peopleTypeId: number): string {
    return this.peopleTypes.find((x) => x.id === peopleTypeId)?.name || 'worker';
  }

  onClaim() {
    if (this._history && this.battleReportDetails)
      this.claim.emit({
        reportId: this._history.id,
        attackType: this.battleReportDetails.type as AttackType,
      });
  }
}
