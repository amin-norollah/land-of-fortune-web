import { Component } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BuildingDialogService } from '../building-dialog.service';
import { GeneralService } from '../../../services/general.service';
import { CommonModule } from '@angular/common';
import { ILocalVillageResource, VillageStorageService } from '../villageStorage.service';
import { FocusCardComponent } from '../../../components/focus-card/focus-card.component';

@Component({
  selector: 'pr-building-storage',
  standalone: true,
  imports: [TranslateModule, CommonModule, FocusCardComponent],
  templateUrl: './storage.component.html',
  styleUrl: './storage.component.scss',
})
export class StorageComponent {
  woodAmount() {
    return this.dSrv.buildingType.name === 'granary'
      ? this.dSrv.woodSignal?.amount || 0
      : Math.min(this.dSrv.currentFeatures.maxResource?.wood || 0, this.dSrv.woodSignal?.amount || 0);
  }
  ironAmount() {
    return this.dSrv.buildingType.name === 'granary'
      ? this.dSrv.ironSignal?.amount || 0
      : Math.min(this.dSrv.currentFeatures.maxResource?.iron || 0, this.dSrv.ironSignal?.amount || 0);
  }
  stoneAmount() {
    return this.dSrv.buildingType.name === 'granary'
      ? this.dSrv.stoneSignal?.amount || 0
      : Math.min(this.dSrv.currentFeatures.maxResource?.stone || 0, this.dSrv.stoneSignal?.amount || 0);
  }
  foodAmount() {
    return this.dSrv.buildingType.name === 'granary'
      ? this.dSrv.foodSignal?.amount || 0
      : Math.min(this.dSrv.currentFeatures.maxResource?.food || 0, this.dSrv.foodSignal?.amount || 0);
  }

  constructor(
    protected dSrv: BuildingDialogService,
    protected generalService: GeneralService,
    private translateService: TranslateService,
    private vilStorageService: VillageStorageService
  ) {}

  /**
   *
   */
  getPercents(type: 'wood' | 'food' | 'iron' | 'stone') {
    let data: ILocalVillageResource = {
      amount: 0,
      rate: 0,
      maximum: 1,
      percent: 0,
    };

    switch (type) {
      case 'wood':
        if (this.dSrv.buildingType.name === 'granary') {
          //for granary, use woodSignal's amount and maximum directly
          data = this.vilStorageService.villageResources.wood;
        } else {
          //calculate amount based on the current features and wood signal details
          const currentWood = this.dSrv.currentFeatures.maxResource?.wood || 1;
          const woodSignalRate = this.vilStorageService.villageResources.wood.maximum || 1;
          const woodSignalAmount = this.vilStorageService.villageResources.wood.amount || 1;

          data.amount = (currentWood / woodSignalRate) * (woodSignalAmount / woodSignalRate) * woodSignalRate;
          data.maximum = currentWood;
        }

        //calculate the percentage
        data.percent = (data.amount / (data.maximum || 1)) * 100;
        break;
      case 'iron':
        if (this.dSrv.buildingType.name === 'granary') {
          //for granary, use woodSignal's amount and maximum directly
          data = this.vilStorageService.villageResources.iron;
        } else {
          //calculate amount based on the current features and iron signal details
          const currentIron = this.dSrv.currentFeatures.maxResource?.iron || 1;
          const ironSignalRate = this.vilStorageService.villageResources.iron.maximum || 1;
          const ironSignalAmount = this.vilStorageService.villageResources.iron.amount || 1;

          data.amount = (currentIron / ironSignalRate) * (ironSignalAmount / ironSignalRate) * ironSignalRate;
          data.maximum = currentIron;
        }

        //calculate the percentage
        data.percent = (data.amount / (data.maximum || 1)) * 100;
        break;
      case 'stone':
        if (this.dSrv.buildingType.name === 'granary') {
          //for granary, use stoneSignal's amount and maximum directly
          data = this.vilStorageService.villageResources.stone;
        } else {
          //calculate amount based on the current features and stone signal details
          const currentStone = this.dSrv.currentFeatures.maxResource?.stone || 1;
          const stoneSignalRate = this.vilStorageService.villageResources.stone.maximum || 1;
          const stoneSignalAmount = this.vilStorageService.villageResources.stone.amount || 1;

          data.amount = (currentStone / stoneSignalRate) * (stoneSignalAmount / stoneSignalRate) * stoneSignalRate;
          data.maximum = currentStone;
        }

        //calculate the percentage
        data.percent = (data.amount / (data.maximum || 1)) * 100;
        break;
      case 'food':
        if (this.dSrv.buildingType.name === 'granary') {
          //for granary, use foodSignal's amount and maximum directly
          data = this.vilStorageService.villageResources.food;
        } else {
          //calculate amount based on the current features and food signal details
          const currentFood = this.dSrv.currentFeatures.maxResource?.food || 1;
          const foodSignalRate = this.vilStorageService.villageResources.food.maximum || 1;
          const foodSignalAmount = this.vilStorageService.villageResources.food.amount || 1;

          data.amount = (currentFood / foodSignalRate) * (foodSignalAmount / foodSignalRate) * foodSignalRate;
          data.maximum = currentFood;
        }

        //calculate the percentage
        data.percent = (data.amount / (data.maximum || 1)) * 100;
        break;
    }

    data.percent = Math.min(Math.floor(data.percent * 100) / 100, 100);

    const isFull = data.percent > 95;
    const text =
      data.percent > 75
        ? (this.translateService.instant('page.village.buildings.storage-tab.full') as string).replace(
            '${1}',
            data.percent.toString()
          )
        : data.percent < 5
          ? this.translateService.instant('page.village.buildings.storage-tab.empty')
          : data.percent + '%';
    return {
      isFull,
      ...data,
      text,
    };
  }
}
