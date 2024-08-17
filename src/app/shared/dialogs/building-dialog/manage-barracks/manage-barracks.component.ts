import { Component, Input, effect } from '@angular/core';
import { InputNumberModule } from 'primeng/inputnumber';
import { DialogButtonComponent } from '../../../components/dialog-button/dialog-button.component';
import { GreenButtonComponent } from '../../../components/green-button/green-button.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { DividerModule } from 'primeng/divider';
import { AccordionModule } from 'primeng/accordion';
import { IPeople, IPeopleWithQueues } from '../../../models/people.model';
import { ConfigService } from '../../../services/config.service';
import { ConfigFixTypes, IPeopleReq, IPeopleType, IResourceType } from '../../../models/config.model';
import { PeopleService } from '../../../services/people.service';
import { IBuildingsWithUpdateRequests } from '../../../models/building.model';
import { ResourceFixTypes } from '../../../models/resource.model';
import { ManageBarracksItemComponent } from './manage-barracks-item/manage-barracks-item.component';
import { SpinnerComponent } from '../../../../components/spinner/spinner.component';

@Component({
  selector: 'pr-manage-barracks',
  standalone: true,
  imports: [ManageBarracksItemComponent, SpinnerComponent],
  templateUrl: './manage-barracks.component.html',
  styleUrl: './manage-barracks.component.scss',
})
export class ManageBarracksComponent {
  @Input() set barracksBuilding(value: IBuildingsWithUpdateRequests) {
    this.isLoading = false;
    this.peopleService.getPeopleWithQueues(value.villageId).subscribe((people: IPeopleWithQueues[]) => {
      this.people = people;
      this.isLoading = true;

      console.log(people);
    });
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

  calcAction() {}

  sendRequest() {}
}
