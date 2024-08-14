import { Component, EventEmitter, Input, Output, effect } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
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
import { VillageService } from '../../services/village.service';
import { ConfigService } from '../../services/config.service';
import { ConfigFixTypes, IBuildingGift, IBuildingReq, IBuildingType, IResourceType } from '../../models/config.model';
import { IPeople } from '../../models/people.model';
import { ICoin } from '../../models/coin.model';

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
  protected mode: 'idle' | 'waiting' | 'claim' = 'idle';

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
  @Input() people: IPeople[] = [];
  @Input() unemployedId: number = 0;
  @Output() visibleChange = new EventEmitter<boolean>();

  isLoading: boolean = false;
  upgradeValid: boolean = false;
  giftValid: boolean = false;

  coinSignal?: ICoin;
  woodSignal?: IResource;
  ironSignal?: IResource;
  stoneSignal?: IResource;
  foodSignal?: IResource;

  resourceTypesSignal?: IResourceType[];
  buildingReqsSignal?: IBuildingReq[];
  buildingGiftsSignal?: IBuildingGift[];
  buildingTypesSignal?: IBuildingType[];

  buildingReq?: IBuildingReq[];
  buildingGift?: IBuildingGift[];
  buildingType: IBuildingType = {
    id: 0,
    name: '',
    factor: 0,
    time: 0,
  };

  //in progress
  progress: { percent: number; time: number } = {
    percent: 0,
    time: 0,
  };
  progressInterval: any;

  //information
  inSufficientError: boolean = false;
  upgradeReq: {
    coin: IUpgradeReq;
    wood: IUpgradeReq;
    stone: IUpgradeReq;
    iron: IUpgradeReq;
    food: IUpgradeReq;
    time: number;
    people: IUpgradeReq;
  } = {
    coin: {
      valid: false,
    },
    wood: {
      valid: false,
    },
    stone: {
      valid: false,
    },
    iron: {
      valid: false,
    },
    food: {
      valid: false,
    },
    time: 0,
    people: {
      valid: false,
    },
  };
  upgradeGift: {
    coin?: number;
    wood?: number;
    stone?: number;
    iron?: number;
    food?: number;
    people?: number;
    defense?: number;
    traps?: number;
    maxPeople?: number;
    maxResource?: {
      wood: number;
      stone: number;
      iron: number;
      food: number;
    };
  } = {};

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

      this.resourceTypesSignal = this.configService.resourceTypesSignal();

      this.buildingReqsSignal = this.configService.buildingReqsSignal();
      this.buildingGiftsSignal = this.configService.buildingGiftsSignal();
      this.buildingTypesSignal = this.configService.buildingTypesSignal();
    });
  }

  ngOnDestroy(): void {
    this.onHide();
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

    //initialize
    this.giftValid = false;
    this.upgradeValid = false;
    this.inSufficientError = false;

    //check valid upgrade
    if (!this.building.buildingUpdate) {
      this.checkValidUpgrade();
      this.updateBenefits();
      this.mode = 'idle';
    } else {
      const finish = new Date(this.building.buildingUpdate.finishAt).getTime();
      const start = new Date(this.building.buildingUpdate.createdAt).getTime();
      const now = new Date().getTime();
      const all = (finish - start) / 1000;
      let remaining = Math.floor((finish - now) / 1000);
      this.progress.time = remaining > 0 ? remaining : 0;
      this.progress.percent = remaining > 0 ? 0 : 100;
      this.giftValid = remaining <= 0;

      if (remaining <= 0) {
        this.mode = 'claim';
        remaining = 0;
      } else {
        this.mode = 'waiting';
        this.progressIntervalFunction(remaining, all);
      }
    }
  }

  onHide() {
    if (this.progressInterval) clearInterval(this.progressInterval);
  }

  private progressIntervalFunction(remaining: number, all: number) {
    remaining -= 1;
    this.progress.percent = Math.floor((1 - remaining / all) * 1000) / 10;
    this.progress.time = remaining;

    if (remaining <= 0) {
      remaining = 0;
      this.mode = 'claim';
      this.giftValid = true;
    } else
      this.progressInterval = setTimeout(() => {
        this.progressIntervalFunction(remaining, all);
      }, 1000);
  }

  /**
   *
   */
  checkValidUpgrade() {
    const currentLevel = this._building.level;

    if (currentLevel === 0) return;

    //coin
    this.upgradeReq.coin.value = this.calculateCoinRequirement(currentLevel);
    this.upgradeReq.coin.valid =
      (this.coinSignal && this.upgradeReq.coin.value && this.upgradeReq.coin.value <= this.coinSignal.amount) || false;

    //wood
    this.upgradeReq.wood.value = this.calculateResourceRequirement('wood', currentLevel);
    this.upgradeReq.wood.valid =
      (this.woodSignal && this.upgradeReq.wood.value && this.upgradeReq.wood.value <= this.woodSignal.amount) || false;

    //stone
    this.upgradeReq.stone.value = this.calculateResourceRequirement('stone', currentLevel);
    this.upgradeReq.stone.valid =
      (this.stoneSignal && this.upgradeReq.stone.value && this.upgradeReq.stone.value <= this.stoneSignal.amount) ||
      false;

    //iron
    this.upgradeReq.iron.value = this.calculateResourceRequirement('iron', currentLevel);
    this.upgradeReq.iron.valid =
      (this.ironSignal && this.upgradeReq.iron.value && this.upgradeReq.iron.value <= this.ironSignal.amount) || false;

    //food
    this.upgradeReq.food.value = this.calculateResourceRequirement('food', currentLevel);
    this.upgradeReq.food.valid =
      (this.foodSignal && this.upgradeReq.food.value && this.upgradeReq.food.value <= this.foodSignal.amount) || false;

    //time
    this.upgradeReq.time = this.calculateTimeRequirement(currentLevel);

    //find unemployed
    const unemployed = this.people.find((p) => p.peopleTypesId === this.unemployedId);

    //people
    this.upgradeReq.people.value = this.calculatePeopleRequirement(currentLevel);
    this.upgradeReq.people.valid =
      (unemployed && this.upgradeReq.people.value && this.upgradeReq.people.value <= unemployed.amount) || false;

    //check if need to have error
    this.inSufficientError =
      !this.upgradeReq.coin.valid ||
      !this.upgradeReq.stone.valid ||
      !this.upgradeReq.iron.valid ||
      !this.upgradeReq.food.valid ||
      !this.upgradeReq.wood.valid ||
      !this.upgradeReq.people.valid;
    this.upgradeValid = !this.inSufficientError;
  }

  /**
   *
   */
  updateBenefits() {
    const currentLevel = this._building.level;

    if (currentLevel === 0) return;

    this.upgradeGift = {
      coin: this.calculateCoinGift(currentLevel) || undefined,
      wood: this.calculateResourceGift('wood', currentLevel),
      stone: this.calculateResourceGift('stone', currentLevel),
      iron: this.calculateResourceGift('iron', currentLevel),
      food: this.calculateResourceGift('food', currentLevel),
      people: this.calculatePeopleGift(currentLevel),
      defense: this.calculateOtherGift('defense', currentLevel),
      traps: this.calculateOtherGift('traps', currentLevel),
      maxPeople: this.calculateOtherGift('maxPeople', currentLevel),
      maxResource: this.calculateMaxResourceGift(currentLevel),
    };
  }

  /**
   *
   */
  sendUpgrade() {
    this.villageService.upgradeBuilding(this.building.villageId, this.building.id).subscribe(() => {
      this.visible = false;
    });
  }

  /**
   *
   */
  claimGift() {
    this.villageService.claimBuildingGifts(this.building.villageId, this.building.id).subscribe(() => {
      this.visible = false;
    });

    //invalidate cache and get new data for resources and villages
    this.resourceService.invalidateCache();
    this.resourceService.getResources().subscribe(() => {});
    this.resourceService.getCoins().subscribe(() => {});
    this.villageService.invalidateCache();
    this.villageService.getVillages().subscribe(() => {});
  }

  ////////////////////////////////////////////////////
  ////////////////////////////////////////////////////
  ////////////////////////////////////////////////////
  // requirements
  private calculateCoinRequirement(currentLevel: number) {
    const resourceRequirement = this.buildingReq?.find((req) => req.type === 'coin');
    return this.getReqValue(resourceRequirement?.value, currentLevel, this.buildingType.factor);
  }

  private calculateResourceRequirement(resourceName: ResourceFixTypes, currentLevel: number) {
    const resourceType = this.resourceTypesSignal?.find((type) => type.name === resourceName);
    const resourceRequirement = this.buildingReq?.find(
      (req) => req.type === 'resource' && req.resourceTypesId === resourceType?.id
    );
    return this.getReqValue(resourceRequirement?.value, currentLevel, this.buildingType.factor);
  }

  private calculateTimeRequirement(currentLevel: number) {
    return this.buildingType.time * this.buildingType.factor * currentLevel;
  }

  private calculatePeopleRequirement(currentLevel: number) {
    const peopleRequirement = this.buildingReq?.find((req) => req.type === 'people' && req.peopleTypesId !== null);
    return this.getReqValue(peopleRequirement?.value, currentLevel, this.buildingType.factor);
  }

  ////////////////////////////////////////////////////
  ////////////////////////////////////////////////////
  ////////////////////////////////////////////////////
  // gifts
  private calculateCoinGift(currentLevel: number) {
    const resourceGifts = this.buildingGift?.find((req) => req.type === 'coin');
    return this.getReqValue(resourceGifts?.value, currentLevel, this.buildingType.factor);
  }

  private calculateResourceGift(resourceName: ResourceFixTypes, currentLevel: number) {
    const resourceType = this.resourceTypesSignal?.find((type) => type.name === resourceName);
    const resourceGifts = this.buildingGift?.find(
      (req) => req.type === 'resource' && req.resourceTypesId === resourceType?.id
    );
    return this.getReqValue(resourceGifts?.value, currentLevel, this.buildingType.factor);
  }

  private calculatePeopleGift(currentLevel: number) {
    const peopleGifts = this.buildingGift?.find((req) => req.type === 'people');
    return this.getReqValue(peopleGifts?.value, currentLevel, this.buildingType.factor);
  }

  private calculateMaxResourceGift(currentLevel: number): {
    wood: number;
    stone: number;
    iron: number;
    food: number;
  } {
    let output = {
      wood: 0,
      stone: 0,
      iron: 0,
      food: 0,
    };
    const maxGifts = this.buildingGift?.filter((req) => req.type === 'maxResource');

    maxGifts?.forEach((gift) => {
      const resourceType = this.resourceTypesSignal?.find((type) => type.id === gift.resourceTypesId);

      switch (resourceType?.name) {
        case 'wood':
          output.wood = this.getReqValue(gift.value, currentLevel, this.buildingType.factor) || 0;
          break;
        case 'stone':
          output.stone = this.getReqValue(gift.value, currentLevel, this.buildingType.factor) || 0;
          break;
        case 'iron':
          output.iron = this.getReqValue(gift.value, currentLevel, this.buildingType.factor) || 0;
          break;
        case 'food':
          output.food = this.getReqValue(gift.value, currentLevel, this.buildingType.factor) || 0;
          break;
      }
    });
    return output;
  }

  private calculateOtherGift(type: ConfigFixTypes, currentLevel: number) {
    const otherGifts = this.buildingGift?.find((req) => req.type === type);
    return this.getReqValue(otherGifts?.value, currentLevel, this.buildingType.factor);
  }

  ////////////////////////////////////////////////////
  ////////////////////////////////////////////////////
  ////////////////////////////////////////////////////
  private getReqValue(value: number | undefined, level: number, factor: number) {
    if (!value) return undefined;
    return value + value * factor * (level - 1);
  }
}
