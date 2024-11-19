import { Component } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BuildingDialogService } from '../building-dialog.service';
import { GeneralService } from '../../../services/general.service';

@Component({
  selector: 'pr-building-storage',
  standalone: true,
  imports: [TranslateModule],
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

    switch (type) {
      case 'wood':
        max =
          this.dSrv.buildingType.name === 'granary'
            ? this.dSrv.woodSignal?.maximum || 1
            : this.dSrv.currentFeatures.maxResource?.wood || 1;
        percent = ((this.dSrv.woodSignal?.amount || 1) / max) * 100;
        break;
      case 'iron':
        max =
          this.dSrv.buildingType.name === 'granary'
            ? this.dSrv.ironSignal?.maximum || 1
            : this.dSrv.currentFeatures.maxResource?.iron || 1;
        percent = ((this.dSrv.ironSignal?.amount || 1) / max) * 100;
        break;
      case 'stone':
        max =
          this.dSrv.buildingType.name === 'granary'
            ? this.dSrv.stoneSignal?.maximum || 1
            : this.dSrv.currentFeatures.maxResource?.stone || 1;
        percent = ((this.dSrv.stoneSignal?.amount || 1) / max) * 100;
        break;
      case 'food':
        max =
          this.dSrv.buildingType.name === 'granary'
            ? this.dSrv.foodSignal?.maximum || 1
            : this.dSrv.currentFeatures.maxResource?.food || 1;
        percent = ((this.dSrv.foodSignal?.amount || 1) / max) * 100;
        break;
    }

    percent = Math.min(Math.floor(percent * 100) / 100, 100);

    return {
      percent,
      text:
        percent > 75
          ? (this.translateService.instant('page.village.buildings.items.storage') as string).replace(
              '${1}',
              percent.toString()
            )
          : percent + '%',
    };
  }
}
