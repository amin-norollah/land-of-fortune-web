import { CommonModule, TitleCasePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { DividerModule } from 'primeng/divider';
import { InputNumberModule } from 'primeng/inputnumber';
import { KnobModule } from 'primeng/knob';
import { GreenButtonComponent } from '../../../components/green-button/green-button.component';
import { BaseDialogComponent } from '../../base-dialog/base-dialog.component';
import { GeneralService } from '../../../services/general.service';

import { VillageService } from '../../../services/village.service';
import { BuildingDialogService } from '../building-dialog.service';
import { ResourceService } from '../../../services/resource.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'pr-building-upgrade',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TitleCasePipe,
    TranslateModule,
    BaseDialogComponent,
    GreenButtonComponent,
    InputNumberModule,
    DividerModule,
    KnobModule,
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

  constructor(
    protected generalService: GeneralService,
    protected dSrv: BuildingDialogService,
    private villageService: VillageService,
    private resourceService: ResourceService
  ) {}

  /**
   *
   */
  sendUpgrade() {
    this.isLoading = true;
    this.villageService.upgradeBuilding(this.dSrv.building.villageId, this.dSrv.building.id).subscribe(() => {
      this.onUpgradeReq.emit();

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

  /**
   *
   */
  claimGift() {
    this.isLoading = true;
    this.villageService.claimBuildingGifts(this.dSrv.building.villageId, this.dSrv.building.id).subscribe(() => {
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

  // updateResourcesAfterAdd() {
  //   if (this.dSrv.coinSignal) {
  //     this.dSrv.coinSignal.amount -= this.dSrv.upgradeReq.coin.value || 0;
  //   }

  //   if (this.dSrv.woodSignal) {
  //     this.dSrv.woodSignal.amount -= this.dSrv.upgradeReq.wood.value || 0;
  //   }

  //   if (this.dSrv.stoneSignal) {
  //     this.dSrv.stoneSignal.amount -= this.dSrv.upgradeReq.stone.value || 0;
  //   }

  //   if (this.dSrv.ironSignal) {
  //     this.dSrv.ironSignal.amount -= this.dSrv.upgradeReq.iron.value || 0;
  //   }

  //   if (this.dSrv.foodSignal) {
  //     this.dSrv.foodSignal.amount -= this.dSrv.upgradeReq.food.value || 0;
  //   }

  //   const people =
  //     mode === 'req'
  //       ? this.buildingReq?.find((x) => x.type === 'people')
  //       : this.buildingGift?.find((x) => x.type === 'people');

  //   const peopleType = this.peopleTypes?.find((x) => x.id === people?.peopleTypesId);

  //   if (unemployedType) {
  //     this.villageService.changePeopleInVillage(this.vilId, unemployedType.id, 'sub', this.num);
  //   }
  //   if (workerType) {
  //     this.villageService.changePeopleInVillage(this.vilId, workerType.id, 'add', this.num);
  //   }
  // }
}
