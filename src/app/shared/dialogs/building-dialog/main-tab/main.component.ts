import { Component } from '@angular/core';
import { GeneralService } from '../../../services/general.service';
import { TitleCasePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { BuildingDialogService } from '../building-dialog.service';
import { PeopleFixTypes } from '../../../models/people.model';

@Component({
  selector: 'pr-building-main-Tab',
  standalone: true,
  imports: [TitleCasePipe, TranslateModule],
  templateUrl: './main.component.html',
  styleUrl: './main.component.scss',
})
export class MainTabComponent {
  // for handling the html part
  peopleView: { name: PeopleFixTypes | undefined; img: string } = {
    name: 'unemployed',
    img: 'assets/icons/p-unemployed.png',
  };

  constructor(
    protected generalService: GeneralService,
    protected dSrv: BuildingDialogService
  ) {}
}
