import { Component, EventEmitter, Input, Output, effect } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IResource } from '../../models/resource.model';
import { ResourceService } from '../../services/resource.service';
import { GeneralService } from '../../services/general.service';
import { BuildingFixTypes, IBuildingsWithUpdateRequests } from '../../models/building.model';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { VillageService } from '../../services/village.service';
import { ConfigService } from '../../services/config.service';
import { IBuildingGift, IBuildingReq, IBuildingType, IPeopleType, IResourceType } from '../../models/config.model';
import { IPeople } from '../../models/people.model';
import { ICoin } from '../../models/coin.model';
import { UpgradeComponent } from './upgrade/upgrade.component';
import { SpinnerComponent } from '../../../components/spinner/spinner.component';

import { TabMenuModule } from 'primeng/tabmenu';
import { MenuItem } from 'primeng/api';
import { TabViewModule } from 'primeng/tabview';
import { MainTabComponent } from './main-tab/main.component';
import { BuildingDialogService } from './building-dialog.service';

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
    BaseDialogComponent,
    UpgradeComponent,
    MainTabComponent,
    SpinnerComponent,
    TabMenuModule,
    TabViewModule,
  ],
  templateUrl: './building-dialog.component.html',
  styleUrl: './building-dialog.component.scss',
})
export class BuildingDialogComponent {
  isLoading: boolean = true;

  //tab sections
  activeTab: MenuItem;
  tabs: MenuItem[] = [
    {
      id: 'main',
      label: 'Main',
    },
    {
      id: 'upgrade',
      label: 'Upgrade',
    },
  ];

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
  @Output() visibleChange = new EventEmitter<boolean>();

  get imageSrc(): string {
    return `assets/dialogs/buildings/${this.buildingName}${this.building.level === 0 ? '0' : ''}.jpg`;
  }

  constructor(
    protected generalService: GeneralService,
    private translateService: TranslateService,
    private dSrv: BuildingDialogService,
    private resourceService: ResourceService,
    private villageService: VillageService
  ) {
    this.activeTab = this.tabs[0];
  }

  /**
   *
   */
  ngOnDestroy(): void {
    this.onHide();
  }

  /**
   *
   */
  onActiveTabChange(event: any) {
    this.activeTab = event;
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
    return this.translateService.instant('page.village.buildings.upgrade') + ' ' + (this.building.level + 1);
  }
}
