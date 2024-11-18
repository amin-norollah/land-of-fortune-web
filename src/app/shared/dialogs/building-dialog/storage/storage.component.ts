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
  constructor(
    protected dSrv: BuildingDialogService,
    protected generalService: GeneralService,
    private translateService: TranslateService
  ) {}

  /**
   *
   */
  getPercents(type: 'wood' | 'food' | 'iron' | 'stone') {
    let percent: string = '0';

    switch (type) {
      case 'wood':
        percent = this.generalService.formatFloats(
          ((this.dSrv.woodSignal?.amount || 1) / (this.dSrv.currentFeatures.maxResource?.wood || 1)) * 100,
          0
        );
        break;
      case 'iron':
        percent = this.generalService.formatFloats(
          ((this.dSrv.ironSignal?.amount || 1) / (this.dSrv.currentFeatures.maxResource?.iron || 1)) * 100,
          0
        );
        break;
      case 'stone':
        percent = this.generalService.formatFloats(
          ((this.dSrv.stoneSignal?.amount || 1) / (this.dSrv.currentFeatures.maxResource?.stone || 1)) * 100,
          0
        );
        break;
      case 'food':
        percent = this.generalService.formatFloats(
          ((this.dSrv.foodSignal?.amount || 1) / (this.dSrv.currentFeatures.maxResource?.food || 1)) * 100,
          0
        );
        break;
    }

    return (this.translateService.instant('page.village.buildings.items.storage') as string).replace('${1}', percent);
  }
}
