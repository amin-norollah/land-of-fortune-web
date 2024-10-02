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
import { IPeopleWithQueues, IPeopleQueue } from '../../../../../models/people.model';
import { ResourceFixTypes } from '../../../../../models/resource.model';
import { GeneralService } from '../../../../../services/general.service';
import { PeopleService } from '../../../../../services/people.service';
import { VillageService } from '../../../../../services/village.service';
import { BuildingDialogService } from '../../../building-dialog.service';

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

  @Input() barracksLevel!: number;
  @Input() person!: IPeopleWithQueues;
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

  constructor(
    protected generalService: GeneralService,
    protected dSrv: BuildingDialogService,
    private peopleService: PeopleService,
    private villageService: VillageService
  ) {}

  ngAfterViewInit(): void {
    this.vilId = this.person.villageId;
    this.disableControl = false;
    this.error = '';

    //calculate remaining time for training and maximum num
    setTimeout(() => {
      this.checkMaxNum();
      this.calcRemainTrainingTime();
    }, 100);
  }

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

  checkMaxNum() {
    //check barracks level
    const bLevel = this.getPersonReq('building')?.value || 0;
    if (this.barracksLevel < bLevel) {
      this.maxNum = 0;
      return;
    }

    //add rate of food as start value of max
    this.maxNum = this.dSrv.foodSignal?.rate || 0;

    //check coins
    const reqCoin = this.getPersonReq('coin')?.value || 1;
    this.maxNum = Math.min(this.maxNum, Math.floor((this.dSrv.coinSignal?.amount || 0) / reqCoin));

    //check resources
    const reqWood = this.getPersonReq('resource', 'wood')?.value || 0;
    if (reqWood > 0) {
      this.maxNum = Math.min(this.maxNum, Math.floor((this.dSrv.woodSignal?.amount || 0) / reqWood));
    }
    const reqStone = this.getPersonReq('resource', 'stone')?.value || 0;
    if (reqStone > 0) {
      this.maxNum = Math.min(this.maxNum, Math.floor((this.dSrv.stoneSignal?.amount || 0) / reqStone));
    }
    const reqIron = this.getPersonReq('resource', 'iron')?.value || 0;
    if (reqIron > 0) {
      this.maxNum = Math.min(this.maxNum, Math.floor((this.dSrv.ironSignal?.amount || 0) / reqIron));
    }
    const reqFood = this.getPersonReq('resource', 'food')?.value || 0;
    if (reqFood > 0) {
      this.maxNum = Math.min(this.maxNum, Math.floor((this.dSrv.foodSignal?.amount || 0) / reqFood));
    }

    //check unemployed people
    const unemployedType = this.dSrv.peopleTypes?.find((p) => p.name === 'unemployed');
    const unemployed = this.dSrv.people.find((p) => p.peopleTypesId === unemployedType?.id);
    if (unemployed) {
      this.maxNum = Math.min(this.maxNum, unemployed.amount);
    }

    //
    this.disableTrain = this.maxNum <= 0;
  }

  calcRemainTrainingTime() {
    if (!this.person.queue) return;

    const created = new Date(this.person.queue.createdAt).getTime() / 1000;
    const elapsed = created + (this.peopleType?.time || 0) * this.person.queue.num;
    const elapsedSeconds = Math.floor(Math.abs(Date.now() / 1000 - elapsed));
    this.remainingTrainingTime = elapsedSeconds;

    //interval for clock
    clearInterval(this.remainInterval);
    this.remainInterval = setInterval(() => {
      this.remainingTrainingTime--;
      if (this.remainingTrainingTime < 0) {
        clearInterval(this.remainInterval);
      }
    }, 1000);
  }

  calcNumTraining() {
    if (!this.person.queue) return 0;

    const elapsedSeconds = Math.floor(Math.abs(Date.now() - new Date(this.person.queue.createdAt).getTime()) / 1000);
    const addedValue = Math.min(Math.floor(elapsedSeconds / (this.peopleType?.time || 1)), this.person.queue.num);

    return this.person.queue.num - addedValue;
  }

  updateResourcesAfterAdd() {
    const reqCoin = this.getPersonReq('coin')?.value || 1;
    if (this.dSrv.coinSignal) {
      this.dSrv.coinSignal.amount -= reqCoin * this.num;
    }

    const reqWood = this.getPersonReq('resource', 'wood')?.value || 1;
    if (reqWood > 0 && this.dSrv.woodSignal) {
      this.dSrv.woodSignal.amount -= reqWood * this.num;
    }

    const reqStone = this.getPersonReq('resource', 'stone')?.value || 1;
    if (reqStone > 0 && this.dSrv.stoneSignal) {
      this.dSrv.stoneSignal.amount -= reqStone * this.num;
    }

    const reqIron = this.getPersonReq('resource', 'iron')?.value || 1;
    if (reqIron > 0 && this.dSrv.ironSignal) {
      this.dSrv.ironSignal.amount -= reqIron * this.num;
    }

    const reqFood = this.getPersonReq('resource', 'food')?.value || 1;
    if (reqFood > 0 && this.dSrv.foodSignal) {
      this.dSrv.foodSignal.amount -= reqFood * this.num;
    }

    const unemployedType = this.dSrv.peopleTypes?.find((p) => p.name === 'unemployed');
    const workerType = this.dSrv.peopleTypes?.find((p) => p.name === 'worker');

    if (unemployedType) {
      this.villageService.changePeopleInVillage(this.vilId, unemployedType.id, 'sub', this.num);
    }
    if (workerType) {
      this.villageService.changePeopleInVillage(this.vilId, workerType.id, 'add', this.num);
    }
  }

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
        next: (queue?: IPeopleQueue) => {
          this.person.queue = queue;
          this.calcRemainTrainingTime();
          this.updateResourcesAfterAdd();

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
