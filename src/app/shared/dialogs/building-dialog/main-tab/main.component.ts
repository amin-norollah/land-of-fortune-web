import { Component, Input } from '@angular/core';
import { GeneralService } from '../../../services/general.service';
import {
  ConfigFixTypes,
  IBuildingGift,
  IBuildingReq,
  IBuildingType,
  IResourceType,
  PeopleFixTypes,
} from '../../../models/config.model';
import { ResourceFixTypes } from '../../../models/resource.model';
import { TitleCasePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { BuildingDialogService } from '../building-dialog.service';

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
    img: '',
  };

  constructor(
    protected generalService: GeneralService,
    protected dSrv: BuildingDialogService
  ) {}
}
