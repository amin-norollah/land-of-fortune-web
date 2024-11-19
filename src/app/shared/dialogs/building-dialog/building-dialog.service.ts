import { Injectable, effect } from '@angular/core';
import {
  ConfigFixTypes,
  IBuildingGift,
  IBuildingReq,
  IBuildingType,
  IPeopleType,
  IResourceType,
} from '../../models/config.model';
import { ICoin } from '../../models/coin.model';
import { IResource, ResourceFixTypes } from '../../models/resource.model';
import { IBuildingsWithUpdateRequests } from '../../models/building.model';
import { ConfigService } from '../../services/config.service';
import { GeneralService } from '../../services/general.service';
import { ResourceService } from '../../services/resource.service';
import { IPeople } from '../../models/people.model';
import { IVillageWithBuildingAndPeople } from '../../models/village.model';
import { VillageService } from '../../services/village.service';

export interface IUpgradeReq {
  valid: boolean;
  value?: number;
}

@Injectable({
  providedIn: 'root',
})
export class BuildingDialogService {
  mode: 'idle' | 'waiting' | 'claim' = 'idle';
  building!: IBuildingsWithUpdateRequests;
  people: IPeople[] = [];

  coinSignal?: ICoin;
  woodSignal?: IResource;
  ironSignal?: IResource;
  stoneSignal?: IResource;
  foodSignal?: IResource;

  resourceTypesSignal?: IResourceType[];
  buildingReqsSignal?: IBuildingReq[];
  buildingGiftsSignal?: IBuildingGift[];
  buildingTypesSignal?: IBuildingType[];
  peopleTypes?: IPeopleType[];
  selectedVillage?: IVillageWithBuildingAndPeople;

  buildingReq?: IBuildingReq[];
  buildingGift?: IBuildingGift[];
  buildingType: IBuildingType = {
    id: 0,
    name: '',
    time: 0,
  };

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
  purchase: {
    active: boolean;
    cost: number;
  } = {
    active: false,
    cost: 1000,
  };
  currentFeatures: {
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

  upgradeValid: boolean = false;
  giftValid: boolean = false;

  //in progress
  progress: { percent: number; time: number } = {
    percent: 0,
    time: 0,
  };
  progressInterval: any;

  constructor(
    protected generalService: GeneralService,
    private configService: ConfigService,
    private resourceService: ResourceService,
    private villageService: VillageService
  ) {
    //effects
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

      this.peopleTypes = this.configService.peopleTypesSignal();

      this.selectedVillage = this.villageService.selectedVillage();
    });
  }

  /**
   * Run each time dialog shows
   */
  setData(building: IBuildingsWithUpdateRequests, buildingName: string, people: IPeople[]) {
    this.currentFeatures = {};

    this.building = building;

    this.buildingReq = this.buildingReqsSignal?.filter((x) => x.buildingTypesId === building.buildingTypeId);

    this.buildingGift = this.buildingGiftsSignal?.filter((x) => x.buildingTypesId === building.buildingTypeId);
    this.buildingType = this.buildingTypesSignal?.find((x) => x.name === buildingName) || {
      id: 0,
      name: '',
      time: 0,
    };
    this.people = people;

    //initialize
    this.giftValid = false;
    this.upgradeValid = false;
    this.inSufficientError = false;
  }

  /**
   *
   */
  checkValidUpdate() {
    this.getCurrentFeatures();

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
  removeProgressInterval() {
    if (this.progressInterval) clearInterval(this.progressInterval);
  }

  /**
   *
   */
  checkValidUpgrade() {
    //reset
    this.upgradeReq = {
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

    const nextLevel = this.building.level + 1;

    if (nextLevel === 0) return;

    //coin
    this.upgradeReq.coin.value = this.calculateCoinRequirement(nextLevel);
    this.upgradeReq.coin.valid =
      (this.coinSignal && this.upgradeReq.coin.value && this.upgradeReq.coin.value <= this.coinSignal.amount) || false;

    //wood
    this.upgradeReq.wood.value = this.calculateResourceRequirement('wood', nextLevel);
    this.upgradeReq.wood.valid =
      (this.woodSignal && this.upgradeReq.wood.value && this.upgradeReq.wood.value <= this.woodSignal.amount) || false;

    //stone
    this.upgradeReq.stone.value = this.calculateResourceRequirement('stone', nextLevel);
    this.upgradeReq.stone.valid =
      (this.stoneSignal && this.upgradeReq.stone.value && this.upgradeReq.stone.value <= this.stoneSignal.amount) ||
      false;

    //iron
    this.upgradeReq.iron.value = this.calculateResourceRequirement('iron', nextLevel);
    this.upgradeReq.iron.valid =
      (this.ironSignal && this.upgradeReq.iron.value && this.upgradeReq.iron.value <= this.ironSignal.amount) || false;

    //food
    this.upgradeReq.food.value = this.calculateResourceRequirement('food', nextLevel);
    this.upgradeReq.food.valid =
      (this.foodSignal && this.upgradeReq.food.value && this.upgradeReq.food.value <= this.foodSignal.amount) || false;

    //time
    this.upgradeReq.time = this.calculateTimeRequirement(nextLevel);

    //people
    //find target people
    const peo = this.buildingReq?.find((x) => x.type === 'people');
    if (peo) {
      const targetPeople = this.people.find((p) => p.peopleTypesId === peo?.peopleTypesId);
      this.upgradeReq.people.value = this.calculatePeopleRequirement(nextLevel);
      this.upgradeReq.people.valid =
        (targetPeople && this.upgradeReq.people.value && this.upgradeReq.people.value <= targetPeople.amount) || false;
    } else {
      this.upgradeReq.people.valid = true;
    }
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
  checkPurchase() {
    //cost for when user wants to purchase upgrade
    this.purchase.cost = (this.building.level + 1) * 1000;
    this.purchase.active = this.purchase.cost < (this.coinSignal?.amount || 0);
  }

  /**
   *
   */
  updateBenefits() {
    const nextLevel = this.building.level + 1;

    if (nextLevel === 0) return;

    this.upgradeGift = {
      coin: this.calculateCoinGift(nextLevel) || undefined,
      wood: this.calculateResourceGift('wood', nextLevel),
      stone: this.calculateResourceGift('stone', nextLevel),
      iron: this.calculateResourceGift('iron', nextLevel),
      food: this.calculateResourceGift('food', nextLevel),
      people: this.calculatePeopleGift(nextLevel),
      defense: this.calculateOtherGift('defense', nextLevel),
      traps: this.calculateOtherGift('traps', nextLevel),
      maxPeople: this.calculateOtherGift('maxPeople', nextLevel),
      maxResource: this.calculateMaxResourceGift(nextLevel),
    };
  }

  /**
   *
   */
  getCurrentFeatures() {
    const currentLevel = this.building.level;

    if (currentLevel === 0) return;

    this.currentFeatures = {
      coin: this.calculateCoinGift(currentLevel, 'all') || undefined,
      wood: this.calculateResourceGift('wood', currentLevel, 'all'),
      stone: this.calculateResourceGift('stone', currentLevel, 'all'),
      iron: this.calculateResourceGift('iron', currentLevel, 'all'),
      food: this.calculateResourceGift('food', currentLevel, 'all'),
      people: this.calculatePeopleGift(currentLevel, 'all'),
      defense: this.calculateOtherGift('defense', currentLevel, 'all'),
      traps: this.calculateOtherGift('traps', currentLevel, 'all'),
      maxPeople: this.calculateOtherGift('maxPeople', currentLevel, 'all'),
    };
    switch (this.buildingType.name) {
      case 'granary':
      // this.currentFeatures.maxResource = {
      //   wood: this.resourceService.woodSignal()?.maximum || 0,
      //   iron: this.resourceService.ironSignal()?.maximum || 0,
      //   stone: this.resourceService.stoneSignal()?.maximum || 0,
      //   food: this.resourceService.foodSignal()?.maximum || 0,
      // };
      // break;
      case 'farm':
      // this.currentFeatures.maxResource = {
      //   wood: 0,
      //   iron: 0,
      //   stone: 0,
      //   food: this.resourceService.foodSignal()?.maximum || 0,
      // };
      // break;
      case 'sawmill':
      // this.currentFeatures.maxResource = {
      //   wood: this.resourceService.woodSignal()?.maximum || 0,
      //   iron: 0,
      //   stone: 0,
      //   food: 0,
      // };
      // break;
      case 'blacksmith':
      // this.currentFeatures.maxResource = {
      //   wood: 0,
      //   iron: this.resourceService.ironSignal()?.maximum || 0,
      //   stone: 0,
      //   food: 0,
      // };
      // break;
      case 'bakery':
      // this.currentFeatures.maxResource = {
      //   wood: 0,
      //   iron: 0,
      //   stone: 0,
      //   food: this.resourceService.foodSignal()?.maximum || 0,
      // };
      // break;
      case 'mine':
        // this.currentFeatures.maxResource = {
        //   wood: 0,
        //   iron: this.resourceService.ironSignal()?.maximum || 0,
        //   stone: this.resourceService.stoneSignal()?.maximum || 0,
        //   food: 0,
        // };
        this.currentFeatures.maxResource = this.calculateMaxResource(currentLevel, 'all');
        break;
    }

    console.log(this.currentFeatures.maxResource);
  }

  /**
   *
   */
  getAvailableUnemployed() {
    if (!this.selectedVillage) return 0;

    const allPeople = this.selectedVillage.people;
    return this.selectedVillage.maxPeople - allPeople.reduce((acc, p) => acc + p.amount, 0);
  }

  /**
   *
   */
  getPeople() {
    if (!this.selectedVillage) return null;
    return this.selectedVillage.people;
  }

  /**
   *
   */
  getSettler() {
    if (!this.selectedVillage) return null;

    const settlerType = this.peopleTypes?.find((x) => x.name === 'settler');
    if (!settlerType) return null;

    return this.selectedVillage.people.find((x) => x.peopleTypesId === settlerType.id);
  }

  /**
   * get the correct image of people to show in the html
   */
  getPeopleImg(mode: 'req' | 'gift') {
    const people =
      mode === 'req'
        ? this.buildingReq?.find((x) => x.type === 'people')
        : this.buildingGift?.find((x) => x.type === 'people');

    const peopleType = this.peopleTypes?.find((x) => x.id === people?.peopleTypesId);

    let img = '';
    switch (peopleType?.name) {
      case 'settler':
        img = 'assets/icons/p-settler.svg';
        break;
      case 'scout':
        img = 'assets/icons/p-scout.svg';
        break;
      case 'swordsman':
        img = 'assets/icons/p-swordsman.svg';
        break;
      case 'archer':
        img = 'assets/icons/p-archer.svg';
        break;
      case 'axeman':
        img = 'assets/icons/p-axeman.svg';
        break;
      case 'spearman':
        img = 'assets/icons/p-spearman.svg';
        break;
      case 'cavalry':
        img = 'assets/icons/p-cavalry.svg';
        break;
      case 'heavy cavalry':
        img = 'assets/icons/p-heavy-cavalry.svg';
        break;
      default:
        img = 'assets/icons/p-unemployed.svg';
        break;
    }

    return {
      name: peopleType?.name ?? 'unemployed',
      img: img,
    };
  }

  ////////////////////////////////////////////////////
  ////////////////////////////////////////////////////
  ////////////////////////////////////////////////////
  // requirements
  private calculateCoinRequirement(currentLevel: number) {
    const resourceRequirement = this.buildingReq?.find((req) => req.type === 'coin');
    return this.getReqValue(resourceRequirement?.value, currentLevel);
  }

  private calculateResourceRequirement(resourceName: ResourceFixTypes, currentLevel: number) {
    const resourceType = this.resourceTypesSignal?.find((type) => type.name === resourceName);
    const resourceRequirement = this.buildingReq?.find(
      (req) => req.type === 'resource' && req.resourceTypesId === resourceType?.id
    );
    return this.getReqValue(resourceRequirement?.value, currentLevel);
  }

  private calculateTimeRequirement(currentLevel: number) {
    return this.buildingType.time * currentLevel;
  }

  private calculatePeopleRequirement(currentLevel: number) {
    const peopleRequirement = this.buildingReq?.find((req) => req.type === 'people' && req.peopleTypesId !== null);
    return this.getReqValue(peopleRequirement?.value, currentLevel);
  }

  ////////////////////////////////////////////////////
  ////////////////////////////////////////////////////
  ////////////////////////////////////////////////////
  // gifts
  private calculateCoinGift(currentLevel: number, mode: 'all' | 'new' = 'new') {
    const resourceGifts = this.buildingGift?.find((req) => req.type === 'coin');

    if (mode === 'new') {
      return this.getReqValue(resourceGifts?.value, currentLevel);
    } else {
      let output = 0;
      for (let i = 1; i <= currentLevel; i++) {
        output += this.getReqValue(resourceGifts?.value, i) || 0;
      }
      return output;
    }
  }

  private calculateResourceGift(resourceName: ResourceFixTypes, currentLevel: number, mode: 'all' | 'new' = 'new') {
    const resourceType = this.resourceTypesSignal?.find((type) => type.name === resourceName);
    const resourceGifts = this.buildingGift?.find(
      (req) => req.type === 'resource' && req.resourceTypesId === resourceType?.id
    );

    if (mode === 'new') {
      return this.getReqValue(resourceGifts?.value, currentLevel);
    } else {
      let output = 0;
      for (let i = 1; i <= currentLevel; i++) {
        output += this.getReqValue(resourceGifts?.value, i) || 0;
      }
      return output;
    }
  }

  private calculatePeopleGift(currentLevel: number, mode: 'all' | 'new' = 'new') {
    const peopleGifts = this.buildingGift?.find((req) => req.type === 'people');

    if (mode === 'new') {
      return this.getReqValue(peopleGifts?.value, currentLevel);
    } else {
      let output = 0;
      for (let i = 1; i <= currentLevel; i++) {
        output += this.getReqValue(peopleGifts?.value, i) || 0;
      }
      return output;
    }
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
          output.wood = this.getReqValue(gift.value, currentLevel) || 0;
          break;
        case 'stone':
          output.stone = this.getReqValue(gift.value, currentLevel) || 0;
          break;
        case 'iron':
          output.iron = this.getReqValue(gift.value, currentLevel) || 0;
          break;
        case 'food':
          output.food = this.getReqValue(gift.value, currentLevel) || 0;
          break;
      }
    });
    return output;
  }

  private calculateOtherGift(type: ConfigFixTypes, currentLevel: number, mode: 'all' | 'new' = 'new') {
    const otherGifts = this.buildingGift?.find((req) => req.type === type);

    if (mode === 'new') {
      return this.getReqValue(otherGifts?.value, currentLevel);
    } else {
      let output = 0;
      for (let i = 1; i <= currentLevel; i++) {
        output += this.getReqValue(otherGifts?.value, i) || 0;
      }
      return output;
    }
  }

  private calculateMaxResource(currentLevel: number, mode: 'all' | 'new' = 'new') {
    const maxResources = this.buildingGift?.filter((req) => req.type === 'maxResource');

    const maxWood = maxResources?.find(
      (x) => x.resourceTypesId === this.resourceTypesSignal?.find((y) => y.name === 'wood')?.id
    )?.value;
    const maxIron = maxResources?.find(
      (x) => x.resourceTypesId === this.resourceTypesSignal?.find((y) => y.name === 'iron')?.id
    )?.value;
    const maxStone = maxResources?.find(
      (x) => x.resourceTypesId === this.resourceTypesSignal?.find((y) => y.name === 'stone')?.id
    )?.value;
    const maxFood = maxResources?.find(
      (x) => x.resourceTypesId === this.resourceTypesSignal?.find((y) => y.name === 'food')?.id
    )?.value;

    const func = (value: number | undefined) => {
      let output = 0;
      for (let i = 1; i <= currentLevel; i++) {
        output += this.getReqValue(value, i) || 0;
      }
      return output;
    };

    if (mode === 'new') {
      return {
        wood: this.getReqValue(maxWood, currentLevel) || 0,
        iron: this.getReqValue(maxIron, currentLevel) || 0,
        stone: this.getReqValue(maxStone, currentLevel) || 0,
        food: this.getReqValue(maxFood, currentLevel) || 0,
      };
    } else {
      return {
        wood: func(maxWood) || 0,
        iron: func(maxIron) || 0,
        stone: func(maxStone) || 0,
        food: func(maxFood) || 0,
      };
    }
  }

  ////////////////////////////////////////////////////
  ////////////////////////////////////////////////////
  ////////////////////////////////////////////////////
  private getReqValue(value: number | undefined, level: number) {
    if (!value) return undefined;
    return Math.floor(level > 1 ? value * (level - 1) + value * Math.pow(1.1, level) : value * level);
  }
}
