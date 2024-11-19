import { Component } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BuildingDialogService } from '../building-dialog.service';
import { GeneralService } from '../../../services/general.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'pr-building-storage',
  standalone: true,
  imports: [TranslateModule, CommonModule],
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
    private translateService: TranslateService
  ) {}

  /**
   *
   */
  getPercents(type: 'wood' | 'food' | 'iron' | 'stone') {
    let percent: number = 0;
    let max = 0;
    let amount = 0;

    switch (type) {
      case 'wood':
        if (this.dSrv.buildingType.name === 'granary') {
          //for granary, use woodSignal's amount and maximum directly
          amount = this.dSrv.woodSignal?.amount || 1;
          max = this.dSrv.woodSignal?.maximum || 1;
        } else {
          //calculate amount based on the current features and wood signal details
          const currentWood = this.dSrv.currentFeatures.maxResource?.wood || 1;
          const woodSignalRate = this.dSrv.woodSignal?.maximum || 1;
          const woodSignalAmount = this.dSrv.woodSignal?.amount || 1;

          amount = (currentWood / woodSignalRate) * (woodSignalAmount / woodSignalRate) * woodSignalRate;
          max = currentWood;
        }

        //calculate the percentage
        percent = (amount / max) * 100;
        break;
      case 'iron':
        if (this.dSrv.buildingType.name === 'granary') {
          //for granary, use woodSignal's amount and maximum directly
          amount = this.dSrv.ironSignal?.amount || 1;
          max = this.dSrv.ironSignal?.maximum || 1;
        } else {
          //calculate amount based on the current features and iron signal details
          const currentIron = this.dSrv.currentFeatures.maxResource?.iron || 1;
          const ironSignalRate = this.dSrv.ironSignal?.maximum || 1;
          const ironSignalAmount = this.dSrv.ironSignal?.amount || 1;

          amount = (currentIron / ironSignalRate) * (ironSignalAmount / ironSignalRate) * ironSignalRate;
          max = currentIron;
        }

        //calculate the percentage
        percent = (amount / max) * 100;
        break;
      case 'stone':
        if (this.dSrv.buildingType.name === 'granary') {
          //for granary, use stoneSignal's amount and maximum directly
          amount = this.dSrv.stoneSignal?.amount || 1;
          max = this.dSrv.stoneSignal?.maximum || 1;
        } else {
          //calculate amount based on the current features and stone signal details
          const currentStone = this.dSrv.currentFeatures.maxResource?.stone || 1;
          const stoneSignalRate = this.dSrv.stoneSignal?.maximum || 1;
          const stoneSignalAmount = this.dSrv.stoneSignal?.amount || 1;

          amount = (currentStone / stoneSignalRate) * (stoneSignalAmount / stoneSignalRate) * stoneSignalRate;
          max = currentStone;
        }

        //calculate the percentage
        percent = (amount / max) * 100;
        break;
      case 'food':
        if (this.dSrv.buildingType.name === 'granary') {
          //for granary, use foodSignal's amount and maximum directly
          amount = this.dSrv.foodSignal?.amount || 1;
          max = this.dSrv.foodSignal?.maximum || 1;
        } else {
          //calculate amount based on the current features and food signal details
          const currentfood = this.dSrv.currentFeatures.maxResource?.food || 1;
          const foodSignalRate = this.dSrv.foodSignal?.maximum || 1;
          const foodSignalAmount = this.dSrv.foodSignal?.amount || 1;

          amount = (currentfood / foodSignalRate) * (foodSignalAmount / foodSignalRate) * foodSignalRate;
          max = currentfood;
        }

        //calculate the percentage
        percent = (amount / max) * 100;
        break;
    }

    percent = Math.min(Math.floor(percent * 100) / 100, 100);

    const isFull = percent > 95;
    const text =
      percent > 75
        ? (this.translateService.instant('page.village.buildings.storage-tab.full') as string).replace(
            '${1}',
            percent.toString()
          )
        : percent < 5
          ? this.translateService.instant('page.village.buildings.storage-tab.empty')
          : percent + '%';
    return {
      isFull,
      percent,
      amount,
      text,
    };
  }
}
