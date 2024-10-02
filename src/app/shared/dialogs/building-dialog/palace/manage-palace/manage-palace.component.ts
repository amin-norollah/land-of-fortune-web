import { ChangeDetectorRef, Component, Input, effect } from '@angular/core';
import { IPeopleType, IPeopleReq, IResourceType, ConfigFixTypes } from '../../../../models/config.model';
import { IPeopleQueue, IPeopleWithQueues } from '../../../../models/people.model';
import { ConfigService } from '../../../../services/config.service';
import { PeopleService } from '../../../../services/people.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { DividerModule } from 'primeng/divider';
import { GreenButtonComponent } from '../../../../components/green-button/green-button.component';
import { BuildingDialogService } from '../../building-dialog.service';
import { ResourceFixTypes } from '../../../../models/resource.model';
import { VillageService } from '../../../../services/village.service';
import { GeneralService } from '../../../../services/general.service';
import { UserService } from '../../../../services/user.service';

@Component({
  selector: 'pr-manage-palace',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, GreenButtonComponent, DividerModule, AccordionModule],
  templateUrl: './manage-palace.component.html',
  styleUrl: './manage-palace.component.scss',
})
export class ManagePalaceComponent {
  @Input() vilId: number = 0;

  settler?: IPeopleWithQueues;
  settlerType?: IPeopleType;
  settlerReq: IPeopleReq[] = [];
  resourceTypes: IResourceType[] = [];
  userLevel: number = 1;

  remainingTrainingTime: number = 0;
  remainInterval: any;

  disableControl: boolean = false;
  error: 'server' | 'exist' | 'resource' | 'none' = 'none';

  constructor(
    protected generalService: GeneralService,
    private userService: UserService,
    private configService: ConfigService,
    private peopleService: PeopleService,
    protected dSrv: BuildingDialogService,
    private villageService: VillageService,
    private cdr: ChangeDetectorRef
  ) {
    //signals
    effect(() => {
      this.settlerType = this.configService.peopleTypesSignal()?.find((pe) => pe.name === 'settler');
      this.settlerReq =
        this.configService.peopleReqsSignal()?.filter((req) => req.peopleTypesId === this.settlerType?.id) || [];
      this.resourceTypes = this.configService.resourceTypesSignal() || [];

      this.userLevel = this.userService.configSignal()?.level || 1;
    });
  }

  ngAfterViewInit(): void {
    this.peopleService.getSettlerWithQueues(this.vilId).subscribe((settler) => {
      this.settler = settler;
      //calculate remaining time for training and check valid
      // setTimeout(() => {
      this.checkValid();
      this.calcRemainTrainingTime();
      this.cdr.detectChanges();
      // }, 100);
    });

    this.disableControl = false;
    this.error = 'none';
  }

  getPersonReq(type: ConfigFixTypes, resourceType?: ResourceFixTypes) {
    switch (type) {
      case 'resource':
        const resType = this.resourceTypes.find((resource) => resource.name === resourceType);
        return this.settlerReq.find((req) => req.type === type && req.resourceTypesId === resType?.id);
      case 'building':
      case 'coin':
      default:
        return this.settlerReq.find((req) => req.type === type);
    }
  }

  checkValid() {
    if (this.settler?.queue) {
      this.disableControl = true;
      this.error = 'exist';
      return;
    }

    //check coins
    const reqCoin = (this.getPersonReq('coin')?.value || 1) * this.userLevel;
    if ((this.dSrv.coinSignal?.amount || 0) < reqCoin) {
      this.disableControl = true;
      this.error = 'resource';
      return;
    }

    //check resources
    const reqWood = (this.getPersonReq('resource', 'wood')?.value || 1) * this.userLevel;
    if ((this.dSrv.woodSignal?.amount || 0) < reqWood) {
      this.disableControl = true;
      this.error = 'resource';
      return;
    }
    const reqStone = (this.getPersonReq('resource', 'stone')?.value || 1) * this.userLevel;
    if ((this.dSrv.stoneSignal?.amount || 0) < reqStone) {
      this.disableControl = true;
      this.error = 'resource';
      return;
    }
    const reqIron = (this.getPersonReq('resource', 'iron')?.value || 1) * this.userLevel;
    if ((this.dSrv.ironSignal?.amount || 0) < reqIron) {
      this.disableControl = true;
      this.error = 'resource';
      return;
    }
    const reqFood = (this.getPersonReq('resource', 'food')?.value || 1) * this.userLevel;
    if ((this.dSrv.foodSignal?.amount || 0) < reqFood) {
      this.disableControl = true;
      this.error = 'resource';
      return;
    }

    //check unemployed people
    const unemployedType = this.dSrv.peopleTypes?.find((p) => p.name === 'unemployed');
    const unemployed = this.dSrv.people.find((p) => p.peopleTypesId === unemployedType?.id);
    if (unemployed) {
      if (unemployed.amount <= 0) {
        this.disableControl = true;
        this.error = 'resource';
        return;
      }
    }
  }

  calcRemainTrainingTime() {
    if (!this.settler || !this.settler.queue) return;

    const created = new Date(this.settler!.queue.createdAt).getTime() / 1000;
    const elapsed = created + (this.settlerType?.time || 0) * this.settler!.queue.num;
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

  updateResourcesAfterAdd() {
    const reqCoin = this.getPersonReq('coin')?.value || 1;
    if (this.dSrv.coinSignal) {
      this.dSrv.coinSignal.amount -= reqCoin;
    }

    const reqWood = this.getPersonReq('resource', 'wood')?.value || 1;
    if (reqWood > 0 && this.dSrv.woodSignal) {
      this.dSrv.woodSignal.amount -= reqWood;
    }

    const reqStone = this.getPersonReq('resource', 'stone')?.value || 1;
    if (reqStone > 0 && this.dSrv.stoneSignal) {
      this.dSrv.stoneSignal.amount -= reqStone;
    }

    const reqIron = this.getPersonReq('resource', 'iron')?.value || 1;
    if (reqIron > 0 && this.dSrv.ironSignal) {
      this.dSrv.ironSignal.amount -= reqIron;
    }

    const reqFood = this.getPersonReq('resource', 'food')?.value || 1;
    if (reqFood > 0 && this.dSrv.foodSignal) {
      this.dSrv.foodSignal.amount -= reqFood;
    }

    const unemployedType = this.dSrv.peopleTypes?.find((p) => p.name === 'unemployed');
    const workerType = this.dSrv.peopleTypes?.find((p) => p.name === 'worker');

    if (unemployedType) {
      this.villageService.changePeopleInVillage(this.vilId, unemployedType.id, 'sub', 1);
    }
    if (workerType) {
      this.villageService.changePeopleInVillage(this.vilId, workerType.id, 'add', 1);
    }
  }

  sendRequest() {
    this.disableControl = true;
    this.error = 'none';
    this.peopleService
      .addNewSettler({
        villageId: this.vilId,
        peopleId: this.settler!.id,
      })
      .subscribe((queue: IPeopleQueue | undefined) => {
        if (queue) {
          this.settler!.queue = queue;
          this.calcRemainTrainingTime();
          this.updateResourcesAfterAdd();
        } else {
          //error message
          this.error = 'server';
          this.disableControl = false;
        }
      });
  }
}
