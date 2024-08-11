import { Component, EventEmitter, Input, Output, effect } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
import { IUpdateUserConfig } from '../../models/user.model';
import { DialogButtonComponent } from '../../components/dialog-button/dialog-button.component';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IResource, ResourceFixTypes } from '../../models/resource.model';
import { ResourceService } from '../../services/resource.service';
import { InputNumberModule } from 'primeng/inputnumber';
import { GeneralService } from '../../services/general.service';
import { DividerModule } from 'primeng/divider';
import { GreenButtonComponent } from '../../components/green-button/green-button.component';
import { BuildingFixTypes, IBuildingsWithUpdateRequests } from '../../models/building.model';
import { TranslateModule } from '@ngx-translate/core';
import { KnobModule } from 'primeng/knob';
import { IVillageWithBuildingAndPeople } from '../../models/village.model';
import { VillageService } from '../../services/village.service';
import { ConfigService } from '../../services/config.service';
import { IBuildingGift, IBuildingReq, IBuildingType, IResourceType } from '../../models/config.model';

export interface ITrade {
  valid: boolean;
  buckets: number;
  coin: {
    valid: boolean;
    value: number;
    commission: number;
  };
  target: {
    value: number;
  };
  prices: {
    initial: number;
    end: number;
  };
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
    DialogButtonComponent,
    GreenButtonComponent,
    InputNumberModule,
    DividerModule,
    KnobModule,
  ],
  templateUrl: './building-dialog.component.html',
  styleUrl: './building-dialog.component.scss',
})
export class BuildingDialogComponent {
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
    mode: false,
    level: 0,
    buildingTypeId: 0,
    villageId: 0,
    buildingUpdate: {
      id: 0,
      finishAt: new Date(),
      createdAt: new Date(),
      buildingId: 0,
    },
  };
  @Input() set building(b: IBuildingsWithUpdateRequests | null) {
    if (b) {
      this._building = b;
    }
  }
  get building(): IBuildingsWithUpdateRequests {
    return this._building;
  }
  @Output() visibleChange = new EventEmitter<boolean>();

  isLoading: boolean = false;
  upgradeValid: boolean = false;
  giftValid: boolean = false;

  coinSignal: IResource | null = null;
  woodSignal: IResource | null = null;
  ironSignal: IResource | null = null;
  stoneSignal: IResource | null = null;
  foodSignal: IResource | null = null;

  villageSignal: IVillageWithBuildingAndPeople[] | null = null;
  resourceTypesSignal: IResourceType[] | null = null;
  buildingReqsSignal: IBuildingReq[] | null = null;
  buildingGiftsSignal: IBuildingGift[] | null = null;
  buildingTypesSignal: IBuildingType[] | null = null;

  buildingReq?: IBuildingReq[];
  buildingGift?: IBuildingGift[];
  buildingType: IBuildingType = {
    id: 0,
    name: '',
    factor: 0,
    time: 0,
  };

  inSufficientError: boolean = false;

  //in progress
  progress: { percent: number; time: string } = {
    percent: 0,
    time: '00:00:00',
  };

  //information
  upgradeReq: {
    coin: number;
    wood: number;
    stone: number;
    iron: number;
    food: number;
    time: number;
    people: number;
  } = { coin: 0, wood: 0, stone: 0, iron: 0, food: 0, time: 0, people: 0 };

  constructor(
    protected generalService: GeneralService,
    private configService: ConfigService,
    private resourceService: ResourceService,
    private villageService: VillageService
  ) {
    effect(() => {
      this.coinSignal = this.resourceService.coinSignal();
      this.woodSignal = this.resourceService.woodSignal();
      this.ironSignal = this.resourceService.ironSignal();
      this.stoneSignal = this.resourceService.stoneSignal();
      this.foodSignal = this.resourceService.foodSignal();
      this.villageSignal = this.villageService.villageSignal();

      this.resourceTypesSignal = this.configService.resourceTypesSignal();

      this.buildingReqsSignal = this.configService.buildingReqsSignal();
      this.buildingGiftsSignal = this.configService.buildingGiftsSignal();
      this.buildingTypesSignal = this.configService.buildingTypesSignal();
    });
  }

  /**
   *
   */
  onShow() {
    //initial
    this.isLoading = false;
    this.buildingReq = this.buildingReqsSignal?.filter((x) => x.buildingTypesId === this._building.buildingTypeId);

    this.buildingGift = this.buildingGiftsSignal?.filter((x) => x.buildingTypesId === this._building.buildingTypeId);

    this.buildingType = this.buildingTypesSignal?.find((x) => x.name === this.buildingName) || {
      id: 0,
      name: '',
      factor: 0,
      time: 0,
    };

    //check valid upgrade
    if (!this._building.mode) this.checkValidUpgrade();

    console.log(this.buildingReq);
  }

  // checkValidUpgrade() {
  //   const currentLevel = this._building.level;

  //   if (currentLevel === 0) return;

  //   this.upgradeReq = {
  //     coin:
  //       (this.buildingReq?.find((x) => {
  //         const type = this.resourceTypesSignal?.find((y) => y.name === 'coin');
  //         return x.resourceTypesId === type?.id;
  //       })?.value || 0) *
  //       this.buildingType.factor *
  //       currentLevel,
  //     wood:
  //       (this.buildingReq?.find((x) => {
  //         const type = this.resourceTypesSignal?.find((y) => y.name === 'wood');
  //         return x.resourceTypesId === type?.id;
  //       })?.value || 0) *
  //       this.buildingType.factor *
  //       currentLevel,
  //     stone:
  //       (this.buildingReq?.find((x) => {
  //         const type = this.resourceTypesSignal?.find((y) => y.name === 'stone');
  //         return x.resourceTypesId === type?.id;
  //       })?.value || 0) *
  //       this.buildingType.factor *
  //       currentLevel,
  //     iron:
  //       (this.buildingReq?.find((x) => {
  //         const type = this.resourceTypesSignal?.find((y) => y.name === 'iron');
  //         return x.resourceTypesId === type?.id;
  //       })?.value || 0) * this.buildingType.factor,
  //     food:
  //       (this.buildingReq?.find((x) => {
  //         const type = this.resourceTypesSignal?.find((y) => y.name === 'food');
  //         return x.resourceTypesId === type?.id;
  //       })?.value || 0) * this.buildingType.factor,
  //     time: this.buildingType.time * this.buildingType.factor * currentLevel,
  //     people:
  //       (this.buildingReq?.find((x) => x.peopleTypesId !== undefined)?.value || 0) *
  //       this.buildingType.factor *
  //       currentLevel,
  //   };
  // }

  checkValidUpgrade() {
    const currentLevel = this._building.level;

    if (currentLevel === 0) return;

    console.log(this.buildingReq);

    this.upgradeReq = {
      coin: this.calculateResourceRequirement('coin', currentLevel),
      wood: this.calculateResourceRequirement('wood', currentLevel),
      stone: this.calculateResourceRequirement('stone', currentLevel),
      iron: this.calculateResourceRequirement('iron', currentLevel),
      food: this.calculateResourceRequirement('food', currentLevel),
      time: this.calculateTimeRequirement(currentLevel),
      people: this.calculatePeopleRequirement(currentLevel),
    };
  }

  private calculateResourceRequirement(resourceName: ResourceFixTypes, currentLevel: number) {
    const resourceType = this.resourceTypesSignal?.find((type) => type.name === resourceName);
    const resourceRequirement = this.buildingReq?.find((req) => req.resourceTypesId === resourceType?.id);

    const factor = (currentLevel - 1) * this.buildingType.factor || 1;

    return factor * (resourceRequirement?.value || 0);
  }

  private calculateTimeRequirement(currentLevel: number) {
    return this.buildingType.time * this.buildingType.factor * currentLevel;
  }

  private calculatePeopleRequirement(currentLevel: number) {
    const peopleRequirement = this.buildingReq?.find((req) => req.peopleTypesId !== null);
    const factor = (currentLevel - 1) * this.buildingType.factor || 1;
    return (peopleRequirement?.value || 0) * factor;
  }

  /**
   *
   */
  sendUpgrade() {}
}
