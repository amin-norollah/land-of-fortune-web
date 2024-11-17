import { Component } from '@angular/core';
import { GeneralService } from '../../../services/general.service';
import { TitleCasePipe } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BuildingDialogService } from '../building-dialog.service';
import { PeopleFixTypes } from '../../../models/people.model';

@Component({
  selector: 'pr-building-benefits-tab',
  standalone: true,
  imports: [TitleCasePipe, TranslateModule],
  templateUrl: './benefits-tab.component.html',
  styleUrl: './benefits-tab.component.scss',
})
export class BenefitsTabComponent {
  // for handling the html part
  peopleView: { name: PeopleFixTypes | undefined; img: string } = {
    name: 'unemployed',
    img: 'assets/icons/p-unemployed.svg',
  };

  constructor(
    protected generalService: GeneralService,
    protected dSrv: BuildingDialogService,
    private translateService: TranslateService
  ) {}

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
