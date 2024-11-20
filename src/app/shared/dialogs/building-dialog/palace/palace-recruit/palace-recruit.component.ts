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
import { GeneralService } from '../../../../services/general.service';
import { UserService } from '../../../../services/user.service';
import { IPeople } from '../../../../models/people.model';
import { VillageService } from '../../../../services/village.service';
import { KnobModule } from 'primeng/knob';
import { BorderButtonComponent } from '../../../../components/border-button/border-button.component';

@Component({
  selector: 'pr-palace-recruit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    GreenButtonComponent,
    DividerModule,
    AccordionModule,
    KnobModule,
    BorderButtonComponent,
  ],
  templateUrl: './palace-recruit.component.html',
  styleUrl: './palace-recruit.component.scss',
})
export class PalaceRecruitComponent {
  @Input() vilId: number = 0;

  mode: 'add' | 'train' | 'available' = 'add';
  settler?: IPeople;
  settlerType?: IPeopleType;
  settlerReq: IPeopleReq[] = [];
  resourceTypes: IResourceType[] = [];
  peopleTypes: IPeopleType[] = [];
  userVillageNum: number = 1;

  progress: { percent: number; time: number } = {
    percent: 0,
    time: 0,
  };
  remainInterval: any;

  disableControl: boolean = false;
  disableBuySettler: boolean = false;
  error: 'server' | 'exist' | 'resource' | 'none' = 'none';

  //buy settler
  coinsForBuy: number = 1000;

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
    private cdr: ChangeDetectorRef,
    protected villageService: VillageService
  ) {
    //signals
    effect(() => {
      this.peopleTypes = this.configService.peopleTypesSignal() ?? [];
      this.settlerType = this.configService.peopleTypesSignal()?.find((pe) => pe.name === 'settler');
      this.settlerReq =
        this.configService.peopleReqsSignal()?.filter((req) => req.peopleTypesId === this.settlerType?.id) || [];
      this.resourceTypes = this.configService.resourceTypesSignal() || [];

      this.userVillageNum = this.villageService.villageSignal()?.length || 1;

      //settler
      this.settler = this.villageService
        .selectedVillage()
        ?.people.find((x) => x.peopleTypesId === this.peopleTypes.find((y) => y.name === 'settler')?.id);

      if (this.settler) {
        this.mode = this.settler.amount > 0 ? (this.settler.training > 0 ? 'train' : 'available') : 'add';
        this.calcRemainTrainingTime();

        this.coinsForBuy = 12000 * this.userVillageNum;
        this.disableBuySettler = (this.dSrv.coinSignal?.amount || 0) < this.coinsForBuy;
      }

      //check
      this.checkValid();
    });
  }

  /**
   * calculate remaining time for training and check valid
   */
  ngAfterViewInit(): void {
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
        (this.getPersonReq(resource === 'coin' ? 'coin' : 'resource', resource)?.value || 1) * this.userVillageNum;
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

  /**
   *
   */
  calcRemainTrainingTime() {
    if (!this.settler) return;

    const updated = new Date(this.settler!.updatedAt).getTime() / 1000;
    const needs = (this.settlerType?.time || 0) * this.settler!.training * this.userVillageNum;
    const elapsed = updated + needs;
    const elapsedSeconds = Math.floor(Math.abs(Date.now() / 1000 - elapsed));
    this.progress.time = elapsedSeconds;
    this.progress.percent = Math.floor((Math.abs(Date.now() / 1000 - updated) / needs) * 100) / 100;

    //interval for clock
    clearInterval(this.remainInterval);
    this.remainInterval = setInterval(() => {
      this.progress.time--;
      if (this.progress.time < 0) {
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
        },
        error: () => {
          this.error = 'server';
          this.disableControl = false;
        },
      });
  }

  /**
   *
   */
  buySettler() {
    this.peopleService.buySettler(this.vilId).subscribe({
      next: () => {},
      error: () => {
        //TODO: add error dialog for "train" mode
      },
    });
  }
}
