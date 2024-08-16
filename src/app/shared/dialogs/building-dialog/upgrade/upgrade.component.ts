import { CommonModule, TitleCasePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { DividerModule } from 'primeng/divider';
import { InputNumberModule } from 'primeng/inputnumber';
import { KnobModule } from 'primeng/knob';
import { DialogButtonComponent } from '../../../components/dialog-button/dialog-button.component';
import { GreenButtonComponent } from '../../../components/green-button/green-button.component';
import { BaseDialogComponent } from '../../base-dialog/base-dialog.component';
import { PeopleFixTypes } from '../../../models/config.model';
import { GeneralService } from '../../../services/general.service';

import { VillageService } from '../../../services/village.service';
import { BuildingDialogService } from '../building-dialog.service';

@Component({
  selector: 'pr-building-upgrade',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TitleCasePipe,
    TranslateModule,
    BaseDialogComponent,
    DialogButtonComponent,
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

  //output events
  @Output() onUpgradeReq = new EventEmitter<void>();
  @Output() onUpgradeClaim = new EventEmitter<void>();
  @Output() onClockClicked = new EventEmitter<void>();

  // // for handling the html part
  // peopleView: {
  //   gift: { name: PeopleFixTypes | undefined; img: string };
  //   request: { name: PeopleFixTypes | undefined; img: string };
  // } = {
  //   gift: {
  //     name: 'unemployed',
  //     img: '',
  //   },
  //   request: {
  //     name: 'unemployed',
  //     img: '',
  //   },
  // };

  constructor(
    protected generalService: GeneralService,
    protected dSrv: BuildingDialogService,
    private villageService: VillageService
  ) {}

  /**
   *
   */
  sendUpgrade() {
    this.isLoading = true;
    this.villageService.upgradeBuilding(this.dSrv.building.villageId, this.dSrv.building.id).subscribe(() => {
      this.isLoading = false;
      this.onUpgradeReq.emit();
    });
  }

  /**
   *
   */
  claimGift() {
    this.isLoading = true;
    this.villageService.claimBuildingGifts(this.dSrv.building.villageId, this.dSrv.building.id).subscribe(() => {
      this.isLoading = false;
      this.onUpgradeClaim.emit();
    });
  }
}
