import { Component } from '@angular/core';
import { GeneralService } from '../../../services/general.service';
import { TitleCasePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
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
    protected dSrv: BuildingDialogService
  ) {}
}
