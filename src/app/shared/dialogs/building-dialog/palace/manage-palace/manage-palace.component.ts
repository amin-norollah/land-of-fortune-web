import { ChangeDetectorRef, Component, Input, effect } from '@angular/core';
import { IPeopleType, IPeopleReq, IResourceType, ConfigFixTypes } from '../../../../models/config.model';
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
import { GeneralService } from '../../../../services/general.service';
import { UserService } from '../../../../services/user.service';
import { IPeople } from '../../../../models/people.model';

@Component({
  selector: 'pr-manage-palace',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, GreenButtonComponent, DividerModule, AccordionModule],
  templateUrl: './manage-palace.component.html',
  styleUrl: './manage-palace.component.scss',
})
export class ManagePalaceComponent {
  @Input() vilId: number = 0;

  settler?: IPeople;
  settlerType?: IPeopleType;
  settlerReq: IPeopleReq[] = [];
  resourceTypes: IResourceType[] = [];
  userLevel: number = 1;

  remainingTrainingTime: number = 0;
  remainInterval: any;

  disableControl: boolean = false;
  error: 'server' | 'exist' | 'resource' | 'none' = 'none';

  insufficient: {
    coins: boolean;
    wood: boolean;
    iron: boolean;
    stone: boolean;
    food: boolean;
    unemployed: boolean;
    foodConsumption: boolean;
  } = {
    coins: false,
    wood: false,
    iron: false,
    stone: false,
    food: false,
    unemployed: false,
    foodConsumption: false,
  };

  constructor(
    protected generalService: GeneralService,
    private userService: UserService,
    private configService: ConfigService,
    private peopleService: PeopleService,
    protected dSrv: BuildingDialogService,
    private cdr: ChangeDetectorRef
  ) {
    //signals
    effect(() => {
      this.settlerType = this.configService.peopleTypesSignal()?.find((pe) => pe.name === 'settler');
      this.settlerReq =
        this.configService.peopleReqsSignal()?.filter((req) => req.peopleTypesId === this.settlerType?.id) || [];
      this.resourceTypes = this.configService.resourceTypesSignal() || [];

      this.userLevel = this.userService.configSignal()?.level || 1;

      //check
      this.checkValid();
      this.calcRemainTrainingTime();
    });
  }

  /**
   * calculate remaining time for training and check valid
   */
  ngAfterViewInit(): void {
    const settler = this.dSrv.getSettler();
    if (!settler) return;

    this.settler = settler;

    this.disableControl = false;
    this.error = 'none';

    this.cdr.detectChanges();
  }

  /**
   *
   */
  getPersonReq(type: ConfigFixTypes, resourceType?: 'coin' | 'wood' | 'stone' | 'iron' | 'food') {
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

  /**
   *
   */
  checkValid() {
    // Reset states
    this.disableControl = false;
    this.error = 'none';
    this.insufficient = {
      coins: false,
      wood: false,
      iron: false,
      stone: false,
      food: false,
      unemployed: false,
      foodConsumption: false,
    };

    // Check settler amount
    if (!this.settler || this.settler.amount > 0) {
      this.disableControl = true;
      this.error = 'exist';
      return;
    }

    // Helper function to check resources
    const checkResource = (
      resource: 'coin' | 'wood' | 'stone' | 'iron' | 'food',
      key: keyof typeof this.insufficient
    ): boolean => {
      const reqAmount =
        (this.getPersonReq(resource === 'coin' ? 'coin' : 'resource', resource)?.value || 1) * this.userLevel;
      const availableAmount = this.dSrv[`${resource}Signal`]?.amount || 0;

      if (availableAmount < reqAmount) {
        this.insufficient[key] = true;
        this.disableControl = true;
        this.error = 'resource';
        return false;
      }
      return true;
    };

    // Check each resource

    checkResource('coin', 'coins');
    checkResource('wood', 'wood');
    checkResource('stone', 'stone');
    checkResource('iron', 'iron');
    checkResource('food', 'food');

    // Check unemployed people
    if (this.dSrv.getAvailableUnemployed() <= 0) {
      this.insufficient.unemployed = true;
      this.disableControl = true;
      this.error = 'resource';
      return;
    }
  }

  // checkValid() {
  //   if (!this.settler || this.settler.amount > 0) {
  //     this.disableControl = true;
  //     this.error = 'exist';
  //     return;
  //   }

  //   //check coins
  //   const reqCoin = (this.getPersonReq('coin')?.value || 1) * this.userLevel;
  //   if ((this.dSrv.coinSignal?.amount || 0) < reqCoin) {
  //     this.disableControl = true;
  //     this.error = 'resource';
  //     return;
  //   }

  //   //check resources
  //   const reqWood = (this.getPersonReq('resource', 'wood')?.value || 1) * this.userLevel;
  //   if ((this.dSrv.woodSignal?.amount || 0) < reqWood) {
  //     this.disableControl = true;
  //     this.error = 'resource';
  //     return;
  //   }
  //   const reqStone = (this.getPersonReq('resource', 'stone')?.value || 1) * this.userLevel;
  //   if ((this.dSrv.stoneSignal?.amount || 0) < reqStone) {
  //     this.disableControl = true;
  //     this.error = 'resource';
  //     return;
  //   }
  //   const reqIron = (this.getPersonReq('resource', 'iron')?.value || 1) * this.userLevel;
  //   if ((this.dSrv.ironSignal?.amount || 0) < reqIron) {
  //     this.disableControl = true;
  //     this.error = 'resource';
  //     return;
  //   }
  //   const reqFood = (this.getPersonReq('resource', 'food')?.value || 1) * this.userLevel;
  //   if ((this.dSrv.foodSignal?.amount || 0) < reqFood) {
  //     this.disableControl = true;
  //     this.error = 'resource';
  //     return;
  //   }

  //   //check unemployed people
  //   if (this.dSrv.getAvailableUnemployed() <= 0) {
  //     this.disableControl = true;
  //     this.error = 'resource';
  //     return;
  //   }
  // }

  /**
   *
   */
  calcRemainTrainingTime() {
    if (!this.settler) return;

    const updated = new Date(this.settler!.updatedAt).getTime() / 1000;
    const elapsed = updated + (this.settlerType?.time || 0) * this.settler!.training;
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

  /**
   *
   */
  sendRequest() {
    this.disableControl = true;
    this.error = 'none';
    this.peopleService
      .addNewSettler({
        villageId: this.vilId,
        peopleId: this.settler!.id,
      })
      .subscribe({
        next: () => {
          this.calcRemainTrainingTime();
          this.disableControl = false;
        },
        error: () => {
          this.error = 'server';
          this.disableControl = false;
        },
      });
  }
}
