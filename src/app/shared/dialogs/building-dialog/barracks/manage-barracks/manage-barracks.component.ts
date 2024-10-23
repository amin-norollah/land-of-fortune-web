import { Component, Input, effect } from '@angular/core';
import { SpinnerComponent } from '../../../../../components/spinner/spinner.component';
import { IBuildingsWithUpdateRequests } from '../../../../models/building.model';
import { IPeopleType, IPeopleReq, IResourceType } from '../../../../models/config.model';
import { IPeopleWithQueues } from '../../../../models/people.model';
import { ConfigService } from '../../../../services/config.service';
import { PeopleService } from '../../../../services/people.service';
import { ManageBarracksItemComponent } from './manage-barracks-item/manage-barracks-item.component';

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
    this.isLoading = false;
    this.peopleService.getPeopleWithQueues(value.villageId).subscribe((people: IPeopleWithQueues[]) => {
      this.people = people;
      this.isLoading = true;
    });
    this._barracksBuilding = value;
  }
  get barracksBuilding(): IBuildingsWithUpdateRequests | undefined {
    return this._barracksBuilding;
  }

  isLoading: boolean = true;
  people: IPeopleWithQueues[] = [];
  peopleTypes: IPeopleType[] = [];
  peopleReq: IPeopleReq[] = [];
  resourceTypes: IResourceType[] = [];
  num: number = 0;

  constructor(
    private configService: ConfigService,
    private peopleService: PeopleService
  ) {
    //signals
    effect(() => {
      this.peopleTypes = this.configService.peopleTypesSignal() || [];
      this.peopleReq = this.configService.peopleReqsSignal() || [];
      this.resourceTypes = this.configService.resourceTypesSignal() || [];
    });
  }

  getPersonType(peopleTypeId: number) {
    return this.peopleTypes.find((pe) => pe.id === peopleTypeId);
  }

  getPersonReqs(peopleTypeId: number) {
    return this.peopleReq.filter((req) => req.peopleTypesId === peopleTypeId);
  }
}
