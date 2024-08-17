import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { DividerModule } from 'primeng/divider';
import { InputNumberModule } from 'primeng/inputnumber';
import { DialogButtonComponent } from '../../../../components/dialog-button/dialog-button.component';
import { GreenButtonComponent } from '../../../../components/green-button/green-button.component';
import { IPeopleType, IPeopleReq, IResourceType, ConfigFixTypes } from '../../../../models/config.model';
import { IPeopleWithQueues, IPeople, IPeopleQueue } from '../../../../models/people.model';
import { ResourceFixTypes } from '../../../../models/resource.model';
import { ConfigService } from '../../../../services/config.service';
import { GeneralService } from '../../../../services/general.service';
import { BuildingDialogService } from '../../building-dialog.service';
import { PeopleService } from '../../../../services/people.service';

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
  error: boolean = false;

  remainingTrainingTime: number = 0;
  remainInterval: any;

  constructor(
    protected generalService: GeneralService,
    protected dSrv: BuildingDialogService,
    private peopleService: PeopleService
  ) {}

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

  ngAfterViewInit(): void {
    this.checkMaxNum();
    this.disableControl = false;
    this.error = false;

    //calculate remaining time for training
    this.calcRemainTrainingTime();
  }

  checkMaxNum() {
    //check barracks level
    const bLevel = this.getPersonReq('building')?.value || 0;
    if (this.barracksLevel < bLevel) this.maxNum = 0;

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
      this.maxNum = Math.min(this.maxNum, Math.floor(unemployed.amount || 0));
    }

    //
    this.disableTrain = this.maxNum <= 0;
  }

  calcRemainTrainingTime() {
    const now = Date.now();
    const end = new Date(this.person.queue.endAt).getTime();

    const diff = (end - now) / 1000;

    //interval for clock
    clearInterval(this.remainInterval);
    this.remainInterval = setInterval(() => {
      this.remainingTrainingTime = diff - 1;
      if (this.remainingTrainingTime <= 0) {
        clearInterval(this.remainInterval);
      }
    }, 1000);
  }

  sendRequest() {
    this.disableControl = true;
    this.error = false;
    this.peopleService
      .addNewPeople({
        villageId: this.dSrv.building.villageId,
        peopleId: this.person.id,
        peopleTypeId: this.person.peopleTypesId,
        num: this.num,
      })
      .subscribe((queue: IPeopleQueue | undefined) => {
        this.num = 0;
        this.disableControl = false;
        if (queue) {
          this.person.queue = queue;
          this.calcRemainTrainingTime();
        } else {
          //error message
          this.error = true;
        }
      });
  }
}
