import { Component, effect } from '@angular/core';
import { GreenButtonComponent } from '../../../../components/green-button/green-button.component';
import { RedButtonComponent } from '../../../../components/red-button/red-button.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BorderButtonComponent } from '../../../../components/border-button/border-button.component';
import { DividerModule } from 'primeng/divider';
import { TreasuryService } from '../../../../services/treasury.service';
import { IBank } from '../../../../models/treasury.model';
import { ResourceService } from '../../../../services/resource.service';
import { ICoin } from '../../../../models/coin.model';
import { fadeAnimation } from '../../../../animations/fadeAnimation';
import { GeneralService } from '../../../../services/general.service';
import { ManageTreasuryDialogComponent } from './manage-treasury-dialog/manage-treasury-dialog.component';

@Component({
  selector: 'pr-palace-treasury',
  standalone: true,
  imports: [
    DividerModule,
    GreenButtonComponent,
    RedButtonComponent,
    BorderButtonComponent,
    TranslateModule,
    ManageTreasuryDialogComponent,
  ],
  templateUrl: './treasury.component.html',
  styleUrl: './treasury.component.scss',
  animations: [fadeAnimation],
})
export class TreasuryComponent {
  level: number = 0;
  buildingFloors: number[] = [];

  nextLevelMax: number = 1000;

  error: string = '';
  loading: boolean = false;
  disableCreate: boolean = false;
  disableUpgrade: boolean = false;
  disableWithdraw: boolean = false;
  disableDeposit: boolean = false;

  //signals
  treasurySignal?: IBank;
  coinSignal?: ICoin;

  //dialog
  dialog: {
    visible: boolean;
    type: 'deposit' | 'withdrawal';
  } = {
    visible: false,
    type: 'deposit',
  };

  constructor(
    private translateService: TranslateService,
    private treasuryService: TreasuryService,
    private resourceService: ResourceService,
    protected generalService: GeneralService
  ) {
    effect(() => {
      this.coinSignal = this.resourceService.coinSignal();
      this.treasurySignal = this.treasuryService.treasurySignal();

      //manage treasury
      if (this.treasurySignal) {
        this.level = Math.log2(this.treasurySignal.max / 1000);
        this.buildingFloors = new Array(2 + this.level).fill(0).map((_, i) => {
          return i;
        });
        this.nextLevelMax = this.treasurySignal.max * 2;
        this.disableUpgrade = this.nextLevelMax > (this.coinSignal?.amount || 0);

        this.disableWithdraw = this.treasurySignal.amount <= 0;
        this.disableDeposit =
          (this.coinSignal?.amount || 0) <= 0 || this.treasurySignal.max - this.treasurySignal.amount <= 0;
      } else {
        this.disableCreate = (this.coinSignal?.amount || 0) < 1000;
      }
    });
  }

  ngAfterViewInit(): void {
    //load treasury if did not loaded before
    this.treasuryService.getTreasury().subscribe(() => {});
  }

  /**
   *
   */
  textUpgradeDescription() {
    return (this.translateService.instant('page.village.buildings.manage-palace.treasury.upgrade') as string).replace(
      '${1}',
      `${this.nextLevelMax}`
    );
  }

  /**
   *
   */
  withdrawal() {
    this.error = '';
    if (!this.disableWithdraw)
      this.dialog = {
        visible: true,
        type: 'withdrawal',
      };
  }

  /**
   *
   */
  deposit() {
    this.error = '';
    if (!this.disableDeposit)
      this.dialog = {
        visible: true,
        type: 'deposit',
      };
  }

  /**
   *
   */
  manage(mode: 'normal' | 'max', value?: number) {
    this.error = '';
    this.loading = true;
    this.treasuryService.manage({ type: this.dialog.type, complete: mode === 'max', amount: value || 1 }).subscribe({
      next: () => {
        this.loading = false;
      },
      error: (error) => {
        this.error = error.error.message;
        this.loading = false;
      },
    });
  }

  /**
   *
   */
  upgrade() {
    this.error = '';
    this.loading = true;

    this.treasuryService.upgrade().subscribe({
      next: () => {
        this.loading = false;
      },
      error: (error) => {
        this.error = error.error.message;
        this.loading = false;
      },
    });
  }

  /**
   *
   */
  create() {
    this.error = '';
    this.loading = true;

    this.treasuryService.createTreasury().subscribe({
      next: () => {
        this.loading = false;
      },
      error: (error) => {
        this.error = error.error.message;
        this.loading = false;
      },
    });
  }
}
