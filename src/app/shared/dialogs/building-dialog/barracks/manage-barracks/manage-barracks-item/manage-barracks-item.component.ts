import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { DividerModule } from 'primeng/divider';
import { InputNumberModule } from 'primeng/inputnumber';
import { DialogButtonComponent } from '../../../../../components/dialog-button/dialog-button.component';
import { GreenButtonComponent } from '../../../../../components/green-button/green-button.component';
import { IPeopleType, IPeopleReq, IResourceType, ConfigFixTypes } from '../../../../../models/config.model';
import { ResourceFixTypes } from '../../../../../models/resource.model';
import { GeneralService } from '../../../../../services/general.service';
import { PeopleService } from '../../../../../services/people.service';
import { BuildingDialogService } from '../../../building-dialog.service';
import { IPeople } from '../../../../../models/people.model';

@Component({
  selector: 'pr-manage-barracks-item',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    InputNumberModule,
    GreenButtonComponent,
    DialogButtonComponent,
    DividerModule,
    AccordionModule,
  ],
  templateUrl: './manage-barracks-item.component.html',
  styleUrl: './manage-barracks-item.component.scss',
})
export class ManageBarracksItemComponent {
  isLoading: boolean = true;
  private _person!: IPeople;

  @Input() barracksLevel!: number;
  @Input()
  set person(value: IPeople) {
    this._person = value;

    this.checkMaxNum();
    // if (value.training > 0) {
    //   this.intervalTimer();
    // }
    this.stat = {
      available: Math.max(this.person.amount - this.person.block - this.person.training, 0),
      training: Math.max(this.person.training, 0),
      blocks: Math.max(this.person.block, 0),
    };

    //timer
    if (value.training > 0) {
      const updated = new Date(this.person.updatedAt).getTime() / 1000;
      const elapsed = updated + (this.peopleType?.time || 0) * this.person.training;
      const elapsedSeconds = Math.floor(Math.abs(Date.now() / 1000 - elapsed));
      this.remainingTrainingTime = elapsedSeconds;
    }
  }

  get person(): IPeople {
    return this._person;
  }
  @Input() peopleType?: IPeopleType;
  @Input() peopleReqs: IPeopleReq[] = [];
  @Input() resourceTypes: IResourceType[] = [];
  num: number = 0;
  maxNum: number = 0;
  disableTrain: boolean = false;
  disableControl: boolean = false;
  error: string = '';

  remainingTrainingTime: number = 0;
  remainInterval: any;

  vilId: number = 0;

  //
  stat: {
    available: number;
    training: number;
    blocks: number;
  } = {
    available: 0,
    training: 0,
    blocks: 0,
  };

  insufficient: {
    coins: boolean;
    wood: boolean;
    iron: boolean;
    stone: boolean;
    food: boolean;
    unemployed: boolean;
    foodConsumption: boolean;
    barracks: boolean;
  } = {
    coins: false,
    wood: false,
    iron: false,
    stone: false,
    food: false,
    unemployed: false,
    foodConsumption: false,
    barracks: false,
  };

  constructor(
    protected generalService: GeneralService,
    protected dSrv: BuildingDialogService,
    private peopleService: PeopleService
  ) {}

  /**
   *
   */
  interval: any;
  ngAfterViewInit(): void {
    this.vilId = this.person.villageId;
    this.disableControl = false;
    this.error = '';

    //calculate remaining time for training and maximum num
    // setTimeout(() => {
    //   this.checkMaxNum();
    //   this.calcRemainTrainingTime();
    // }, 100);

    this.interval = setInterval(() => {
      if (this.remainingTrainingTime > 0) {
        this.remainingTrainingTime--;
      }
    }, 1000);
  }

  ngOnDestroy(): void {
    clearInterval(this.interval);
  }

  /**
   *
   */
  getPersonReq(type: ConfigFixTypes, resourceType?: ResourceFixTypes) {
    switch (type) {
      case 'resource':
        const resType = this.resourceTypes.find((resource) => resource.name === resourceType);
        return this.peopleReqs.find((req) => req.type === type && req.resourceTypesId === resType?.id);
      case 'building':
      case 'coin':
      default:
        return this.peopleReqs.find((req) => req.type === type);
    }
  }

  /**
   *
   */
  checkMaxNum() {
    // Reset the insufficient flags
    this.insufficient = {
      coins: false,
      wood: false,
      iron: false,
      stone: false,
      food: false,
      unemployed: false,
      foodConsumption: false,
      barracks: false,
    };

    // Check barracks level requirement
    const bLevel = this.getPersonReq('building')?.value || 0;
    if (this.barracksLevel < bLevel) {
      this.maxNum = 0;
      this.insufficient.barracks = true;
      this.disableTrain = true;
      return;
    }

    // Initialize maxNum with food consumption rate
    this.maxNum = this.dSrv.foodSignal?.rate || 0;
    if (this.maxNum === 0) {
      this.insufficient.foodConsumption = true;
      this.disableTrain = true;
      return;
    }

    // Check coins
    const reqCoin = this.getPersonReq('coin')?.value || 1;
    this.maxNum = Math.min(this.maxNum, Math.floor((this.dSrv.coinSignal?.amount || 0) / reqCoin));
    if (this.maxNum === 0) {
      this.insufficient.coins = true;
    }

    // Helper function to check resource requirements
    const checkResource = (resource: 'wood' | 'stone' | 'iron' | 'food') => {
      const reqAmount = this.getPersonReq('resource', resource)?.value || 0;
      if (reqAmount > 0) {
        this.maxNum = Math.min(this.maxNum, Math.floor((this.dSrv[`${resource}Signal`]?.amount || 0) / reqAmount));
        if (this.maxNum === 0) {
          this.insufficient[resource] = true;
        }
      }
    };

    // Check individual resources
    checkResource('wood');
    checkResource('stone');
    checkResource('iron');
    checkResource('food');

    // Check unemployed people
    const unemployed = this.dSrv.getAvailableUnemployed();
    this.maxNum = Math.min(this.maxNum, unemployed);
    if (unemployed === 0) {
      this.insufficient.unemployed = true;
    }

    // Disable train button if no training is possible
    this.disableTrain = this.maxNum <= 0;

    console.log(this.insufficient);
  }

  /**
   *
   */
  // intervalTimer() {
  //   setTimeout(() => {
  //     if (this.person.training <= 0) return;

  //     const needs = (this.peopleType?.time || 1) * this.person.training ?? 1;

  //     const updated = new Date(this.person.updatedAt).getTime() / 1000;
  //     const now = Date.now() / 1000;
  //     const elapsed = now - updated;

  //     const newTraining = Math.max(this.person.training - Math.ceil(elapsed / needs), 0);
  //     this.stat = {
  //       available: Math.max(this.person.amount - this.person.block - newTraining, 0),
  //       training: newTraining,
  //       blocks: Math.max(this.person.block, 0),
  //     };

  //     this.remainingTrainingTime = Math.floor(updated + needs - now);

  //     if (newTraining > 0) {
  //       this.intervalTimer();
  //     }
  //   }, 1000);
  // }

  /**
   *
   */
  // calcRemainTrainingTime() {
  //   if (this.person.training <= 0) return;

  //   const updated = new Date(this.person.updatedAt).getTime() / 1000;
  //   const elapsed = updated + (this.peopleType?.time || 0) * this.person.training;
  //   const elapsedSeconds = Math.floor(Math.abs(Date.now() / 1000 - elapsed));
  //   this.remainingTrainingTime = elapsedSeconds;

  //   //interval for clock
  //   clearInterval(this.remainInterval);
  //   this.remainInterval = setInterval(() => {
  //     this.remainingTrainingTime--;

  //     this.stat = {
  //       available: Math.max(this.person.amount - this.person.block - this.person.training, 0),
  //       training: this.calcNumTraining(),
  //       blocks: Math.max(this.person.block, 0),
  //     };
  //     if (this.remainingTrainingTime < 0) {
  //       clearInterval(this.remainInterval);
  //     }
  //   }, 1000);
  // }

  /**
   *
   */
  // calcNumTraining() {
  //   if (this.person.training <= 0) return 0;

  //   const elapsedSeconds = Math.floor(Math.abs(Date.now() + 5000 - new Date(this.person.updatedAt).getTime()) / 1000);
  //   const addedValue = Math.min(Math.floor(elapsedSeconds / (this.peopleType?.time || 1)), this.person.training);

  //   return this.person.training - addedValue;
  // }

  /**
   *
   */
  sendRequest() {
    this.disableControl = true;
    this.error = '';
    this.peopleService
      .addNewUnits({
        villageId: this.vilId,
        peopleId: this.person.id,
        peopleTypeId: this.person.peopleTypesId,
        num: this.num,
      })
      .subscribe({
        next: () => {
          // this.calcRemainTrainingTime();
          // this.intervalTimer();
          this.checkMaxNum();

          //reset
          this.num = 0;
          this.disableControl = false;
        },
        error: (error) => {
          console.log(error);
          if (error.status === 500) this.error = 'server';
          else this.error = error.error.message;

          //reset
          this.disableControl = false;
        },
      });
  }
}
