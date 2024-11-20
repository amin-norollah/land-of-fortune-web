import { Injectable, effect } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { GeneralService } from '../../services/general.service';
import { VillageService } from '../../services/village.service';
import { IVillageWithBuildingAndPeople } from '../../models/village.model';
import { IResource, ResourceFixTypes } from '../../models/resource.model';
import { ResourceService } from '../../services/resource.service';
import { ConfigService } from '../../services/config.service';
import { IBuildingGift, IBuildingType, IResourceType } from '../../models/config.model';

export interface ILocalVillageResource {
  amount: number;
  rate: number;
  maximum: number;
  percent?: number;
}

@Injectable({
  providedIn: 'root',
})
export class VillageStorageService {
  //signals
  selectedVillage?: IVillageWithBuildingAndPeople;
  woodSignal?: IResource;
  ironSignal?: IResource;
  stoneSignal?: IResource;
  foodSignal?: IResource;
  resourceTypesSignal?: IResourceType[];
  buildingGiftsSignal?: IBuildingGift[];
  buildingTypesSignal?: IBuildingType[];

  //calculated data
  villageResources: {
    wood: ILocalVillageResource;
    stone: ILocalVillageResource;
    iron: ILocalVillageResource;
    food: ILocalVillageResource;
  } = {
    wood: {
      amount: 0,
      rate: 0,
      maximum: 0,
    },
    stone: {
      amount: 0,
      rate: 0,
      maximum: 0,
    },
    iron: {
      amount: 0,
      rate: 0,
      maximum: 0,
    },
    food: {
      amount: 0,
      rate: 0,
      maximum: 0,
    },
  };

  constructor(
    protected generalService: GeneralService,
    private translateService: TranslateService,
    private villageService: VillageService,
    private resourceService: ResourceService,
    private configService: ConfigService
  ) {
    //effects
    effect(() => {
      this.woodSignal = this.resourceService.woodSignal();
      this.ironSignal = this.resourceService.ironSignal();
      this.stoneSignal = this.resourceService.stoneSignal();
      this.foodSignal = this.resourceService.foodSignal();

      this.resourceTypesSignal = this.configService.resourceTypesSignal();
      this.buildingGiftsSignal = this.configService.buildingGiftsSignal();
      this.buildingTypesSignal = this.configService.buildingTypesSignal();

      this.selectedVillage = this.villageService.selectedVillage();
      if (this.selectedVillage) {
        this.calcVillageResources();
      }
    });
  }

  /**
   *
   */
  calcVillageResources() {
    if (!this.selectedVillage) return;

    this.villageResources = {
      wood: {
        amount: 0,
        rate: 0,
        maximum: 0,
      },
      stone: {
        amount: 0,
        rate: 0,
        maximum: 0,
      },
      iron: {
        amount: 0,
        rate: 0,
        maximum: 0,
      },
      food: {
        amount: 0,
        rate: 0,
        maximum: 0,
      },
    };

    //NOTE: according to document
    const isCapital = this.selectedVillage.capital;
    if (isCapital) {
      this.villageResources.wood.amount += (500 * (this.woodSignal?.amount || 1)) / (this.woodSignal?.maximum || 1);
      this.villageResources.wood.rate += 25;
      this.villageResources.wood.maximum += 500;

      this.villageResources.iron.amount += (500 * (this.ironSignal?.amount || 1)) / (this.ironSignal?.maximum || 1);
      this.villageResources.iron.rate += 10;
      this.villageResources.iron.maximum += 500;

      this.villageResources.stone.amount += (500 * (this.stoneSignal?.amount || 1)) / (this.stoneSignal?.maximum || 1);
      this.villageResources.stone.rate += 25;
      this.villageResources.stone.maximum += 500;

      this.villageResources.food.amount += (500 * (this.foodSignal?.amount || 1)) / (this.foodSignal?.maximum || 1);
      this.villageResources.food.rate += 25;
      this.villageResources.food.maximum += 500;
    }

    for (const building of this.selectedVillage.buildings) {
      //wood
      const wood = this.calculateResourceGift(
        building.buildingTypeId,
        'wood',
        this.woodSignal?.amount || 1,
        this.woodSignal?.maximum || 1,
        building.level
      );
      this.villageResources.wood.amount += wood.amount;
      this.villageResources.wood.rate += wood.rate;
      this.villageResources.wood.maximum += wood.maximum;

      //iron
      const iron = this.calculateResourceGift(
        building.buildingTypeId,
        'iron',
        this.ironSignal?.amount || 1,
        this.ironSignal?.maximum || 1,
        building.level
      );
      this.villageResources.iron.amount += iron.amount;
      this.villageResources.iron.rate += iron.rate;
      this.villageResources.iron.maximum += iron.maximum;

      //stone
      const stone = this.calculateResourceGift(
        building.buildingTypeId,
        'stone',
        this.stoneSignal?.amount || 1,
        this.stoneSignal?.maximum || 1,
        building.level
      );
      this.villageResources.stone.amount += stone.amount;
      this.villageResources.stone.rate += stone.rate;
      this.villageResources.stone.maximum += stone.maximum;

      //food
      const food = this.calculateResourceGift(
        building.buildingTypeId,
        'food',
        this.foodSignal?.amount || 1,
        this.foodSignal?.maximum || 1,
        building.level
      );
      this.villageResources.food.amount += food.amount;
      this.villageResources.food.rate += food.rate;
      this.villageResources.food.maximum += food.maximum;
    }
  }

  /**
   *
   */
  private calculateResourceGift(
    buildingTypeId: number,
    resourceName: ResourceFixTypes,
    allAmount: number,
    allMax: number,
    currentLevel: number
  ) {
    const resourceType = this.resourceTypesSignal?.find((type) => type.name === resourceName);
    const resourceGift = this.buildingGiftsSignal?.find(
      (req) =>
        req.type === 'resource' && req.buildingTypesId === buildingTypeId && req.resourceTypesId === resourceType?.id
    );
    const maxResourceGift = this.buildingGiftsSignal?.find(
      (req) =>
        req.type === 'maxResource' && req.buildingTypesId === buildingTypeId && req.resourceTypesId === resourceType?.id
    );

    let rate = 0;
    let max = 0;
    for (let i = 1; i <= currentLevel; i++) {
      rate += this.getReqValue(resourceGift?.value, i) || 0;
      max += this.getReqValue(maxResourceGift?.value, i) || 0;
    }
    return { amount: (max * allAmount) / allMax, rate, maximum: max };
  }

  /**
   *
   */
  private getReqValue(value: number | undefined, level: number) {
    if (!value) return undefined;
    return Math.floor(level > 1 ? value * (level - 1) + value * Math.pow(1.1, level) : value * level);
  }
}
