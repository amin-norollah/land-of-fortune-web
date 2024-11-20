import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ResourceService } from '../../services/resource.service';
import { GeneralService } from '../../services/general.service';
import { BuildingFixTypes, IBuildingsWithUpdateRequests } from '../../models/building.model';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { VillageService } from '../../services/village.service';
import { IPeople } from '../../models/people.model';
import { UpgradeComponent } from './upgrade/upgrade.component';
import { SpinnerComponent } from '../../../components/spinner/spinner.component';

import { TabMenuModule } from 'primeng/tabmenu';
import { TabViewModule } from 'primeng/tabview';
import { BenefitsTabComponent } from './benefits-tab/benefits-tab.component';
import { BuildingDialogService } from './building-dialog.service';
import { ManageBarracksComponent } from './barracks/manage-barracks/manage-barracks.component';
import { DismissBarracksComponent } from './barracks/dismiss-barracks/dismiss-barracks.component';
import { PalaceRecruitComponent } from './palace/palace-recruit/palace-recruit.component';
import { DialogButtonComponent } from '../../components/dialog-button/dialog-button.component';
import { TreasuryComponent } from './palace/treasury/treasury.component';
import { StorageComponent } from './storage/storage.component';

export interface IUpgradeReq {
  valid: boolean;
  value?: number;
}

@Component({
  selector: 'pr-building-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TitleCasePipe,
    TranslateModule,
    DialogButtonComponent,
    BaseDialogComponent,
    UpgradeComponent,
    BenefitsTabComponent,
    SpinnerComponent,
    TabMenuModule,
    TabViewModule,
    ManageBarracksComponent,
    DismissBarracksComponent,
    PalaceRecruitComponent,
    TreasuryComponent,
    StorageComponent,
  ],
  templateUrl: './building-dialog.component.html',
  styleUrl: './building-dialog.component.scss',
})
export class BuildingDialogComponent {
  isLoading: boolean = true;

  //visibility and inputs
  private _visible = false;
  @Input()
  get visible(): boolean {
    return this._visible;
  }

  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(value);
  }

  @Input() capital: boolean = false; //is village capital
  @Input() buildingName: BuildingFixTypes = 'bakery';
  private _building: IBuildingsWithUpdateRequests = {
    id: 0,
    level: 0,
    buildingTypeId: 0,
    villageId: 0,
  };
  @Input() set building(b: IBuildingsWithUpdateRequests | null) {
    if (b) {
      this._building = b;
    }
  }
  get building(): IBuildingsWithUpdateRequests {
    return this._building;
  }
  @Input() people: IPeople[] = [];
  @Input() descriptionMargin: string = '4.5rem';
  @Output() visibleChange = new EventEmitter<boolean>();

  get imageSrc(): string {
    if (this.buildingName === 'palace') {
      return `assets/dialogs/buildings/palace${this.capital ? '-capital' : ''}${this.building.level === 0 ? '0' : ''}.jpg`;
    } else {
      return `assets/dialogs/buildings/${this.buildingName}${this.building.level === 0 ? '0' : ''}.jpg`;
    }
  }

  //tab view
  activeIndex: number = 0;

  constructor(
    protected generalService: GeneralService,
    private translateService: TranslateService,
    private dSrv: BuildingDialogService,
    private resourceService: ResourceService,
    private villageService: VillageService
  ) {}

  /**
   *
   */
  ngOnDestroy(): void {
    this.onHide();
  }

  /**
   *
   */
  onShow() {
    this.dSrv.setData(this.building, this.buildingName, this.people);
    this.isLoading = false;

    //check valid upgrade
    this.dSrv.checkValidUpdate();
  }

  /**
   *
   */
  onHide() {
    this.visible = false;
    this.isLoading = true;
    this.dSrv.removeProgressInterval();
  }

  /**
   *
   */
  onUpgradeClaim() {
    //invalidate cache and get new data for resources and villages
    this.resourceService.invalidateCache();
    this.resourceService.getResources().subscribe(() => {});
    this.resourceService.getCoins().subscribe(() => {});
    this.villageService.invalidateCache();
    this.villageService.getVillages().subscribe(() => {});

    this.onHide();
  }

  /**
   *
   */
  getUpgradeTitle(): string {
    return this.translateService.instant('page.village.buildings.menu.upgrade') + ' ' + (this.building.level + 1);
  }
}
