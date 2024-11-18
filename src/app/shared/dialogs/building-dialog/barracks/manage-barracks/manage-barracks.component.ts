import { Component, Input, effect } from '@angular/core';
import { SpinnerComponent } from '../../../../../components/spinner/spinner.component';
import { IBuildingsWithUpdateRequests } from '../../../../models/building.model';
import { IPeopleType, IPeopleReq, IResourceType } from '../../../../models/config.model';
import { ConfigService } from '../../../../services/config.service';
import { ManageBarracksItemComponent } from './manage-barracks-item/manage-barracks-item.component';
import { IPeople } from '../../../../models/people.model';
import { VillageService } from '../../../../services/village.service';

@Component({
  selector: 'pr-manage-barracks',
  standalone: true,
  imports: [ManageBarracksItemComponent, SpinnerComponent],
  templateUrl: './manage-barracks.component.html',
  styleUrl: './manage-barracks.component.scss',
})
export class ManageBarracksComponent {
  _barracksBuilding?: IBuildingsWithUpdateRequests;
  @Input() set barracksBuilding(value: IBuildingsWithUpdateRequests) {
    this._barracksBuilding = value;
  }
  get barracksBuilding(): IBuildingsWithUpdateRequests | undefined {
    return this._barracksBuilding;
  }

  people: IPeople[] = [];
  peopleTypes: IPeopleType[] = [];
  peopleReq: IPeopleReq[] = [];
  resourceTypes: IResourceType[] = [];
  num: number = 0;

  constructor(
    private configService: ConfigService,
    protected villageService: VillageService
  ) {
    //update villages data without cache
    this.villageService.getVillages(false).subscribe(() => {});

    //signals
    effect(() => {
      this.peopleTypes = this.configService.peopleTypesSignal() ?? [];
      this.peopleReq = this.configService.peopleReqsSignal() ?? [];
      this.resourceTypes = this.configService.resourceTypesSignal() ?? [];

      this.people =
        this.villageService
          .selectedVillage()
          ?.people.filter((x) => x.peopleTypesId !== this.peopleTypes.find((y) => y.name === 'settler')?.id)
          .sort((a, b) => a.peopleTypesId - b.peopleTypesId) ?? [];
    });
  }

  getPersonType(peopleTypeId: number) {
    return this.peopleTypes.find((pe) => pe.id === peopleTypeId);
  }

  getPersonReqs(peopleTypeId: number) {
    return this.peopleReq.filter((req) => req.peopleTypesId === peopleTypeId);
  }
}
