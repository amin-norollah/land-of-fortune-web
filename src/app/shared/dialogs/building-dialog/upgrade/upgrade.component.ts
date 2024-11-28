import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { DividerModule } from 'primeng/divider';
import { InputNumberModule } from 'primeng/inputnumber';
import { KnobModule } from 'primeng/knob';
import { GreenButtonComponent } from '../../../components/green-button/green-button.component';
import { GeneralService } from '../../../services/general.service';

import { VillageService } from '../../../services/village.service';
import { BuildingDialogService } from '../building-dialog.service';
import { ResourceService } from '../../../services/resource.service';
import { forkJoin } from 'rxjs';
import { BorderButtonComponent } from '../../../components/border-button/border-button.component';
import { FocusCardComponent } from '../../../components/focus-card/focus-card.component';
import { UpgradeItemsComponent } from './upgrade-items/upgrade-items.component';

@Component({
  selector: 'pr-building-upgrade',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    GreenButtonComponent,
    InputNumberModule,
    DividerModule,
    KnobModule,
    BorderButtonComponent,
    FocusCardComponent,
    UpgradeItemsComponent,
  ],
  templateUrl: './upgrade.component.html',
  styleUrl: './upgrade.component.scss',
})
export class UpgradeComponent {
  isLoading: boolean = false;

  @Input() vilId: number = 0;

  //output events
  @Output() onUpgradeReq = new EventEmitter<void>();
  @Output() onUpgradeClaim = new EventEmitter<void>();
  @Output() onClockClicked = new EventEmitter<void>();

  errorType: string = '';

  constructor(
    protected generalService: GeneralService,
    protected dSrv: BuildingDialogService,
    private villageService: VillageService,
    private resourceService: ResourceService
  ) {
    this.dSrv.checkPurchase();
  }

  /**
   *
   */
  sendUpgrade() {
    this.isLoading = true;
    this.villageService.upgradeBuilding(this.dSrv.building.villageId, this.dSrv.building.id).subscribe({
      next: () => {
        this.onUpgradeReq.emit();

        //load data again to sync
        forkJoin([
          this.villageService.getVillages(false),
          this.resourceService.getResources(false),
          this.resourceService.getCoins(false),
        ]).subscribe(() => {
          this.isLoading = false;
        });
      },
      error: (err) => {
        this.errorType = err.error.message;
        this.isLoading = false;
      },
    });
  }

  /**
   *
   */
  claimGift(purchase: boolean = false) {
    this.isLoading = true;
    this.villageService
      .claimBuildingGifts(this.dSrv.building.villageId, this.dSrv.building.id, purchase)
      .subscribe(() => {
        this.onUpgradeClaim.emit();

        //load data again to sync
        forkJoin([
          this.villageService.getVillages(false),
          this.resourceService.getResources(false),
          this.resourceService.getCoins(false),
        ]).subscribe(() => {
          this.isLoading = false;
        });
      });
  }
}
