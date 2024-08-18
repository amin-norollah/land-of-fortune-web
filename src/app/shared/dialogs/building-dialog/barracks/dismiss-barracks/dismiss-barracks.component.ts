import { Component, Input, effect } from '@angular/core';
import { SpinnerComponent } from '../../../../../components/spinner/spinner.component';
import { IBuildingsWithUpdateRequests } from '../../../../models/building.model';
import { IPeopleType, IPeopleReq, IResourceType } from '../../../../models/config.model';
import { IPeopleWithQueues } from '../../../../models/people.model';
import { ConfigService } from '../../../../services/config.service';
import { PeopleService } from '../../../../services/people.service';
import { DismissBarracksItemComponent } from './dismiss-barracks-item/dismiss-barracks-item.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'pr-dismiss-barracks',
  standalone: true,
  imports: [TranslateModule, DismissBarracksItemComponent, SpinnerComponent],
  templateUrl: './dismiss-barracks.component.html',
  styleUrl: './dismiss-barracks.component.scss',
})
export class DismissBarracksComponent {
  _barracksBuilding?: IBuildingsWithUpdateRequests;
  @Input() set barracksBuilding(value: IBuildingsWithUpdateRequests) {
    this.isLoading = false;
    this.peopleService.getPeopleWithQueues(value.villageId).subscribe((people: IPeopleWithQueues[]) => {
      this.people = people;
      this.isLoading = true;
    });
  }
  get barracksBuilding(): IBuildingsWithUpdateRequests | undefined {
    return this._barracksBuilding;
  }

  isLoading: boolean = true;
  people: IPeopleWithQueues[] = [];
  peopleTypes: IPeopleType[] = [];
  num: number = 0;

  constructor(
    private configService: ConfigService,
    private peopleService: PeopleService
  ) {
    //signal
    effect(() => {
      this.peopleTypes = this.configService.peopleTypesSignal() || [];
    });
  }

  getPersonType(peopleTypeId: number) {
    return this.peopleTypes.find((pe) => pe.id === peopleTypeId);
  }
}
