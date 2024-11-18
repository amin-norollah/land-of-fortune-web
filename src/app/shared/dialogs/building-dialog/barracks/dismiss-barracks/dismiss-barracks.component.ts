import { Component, Input, effect } from '@angular/core';
import { SpinnerComponent } from '../../../../../components/spinner/spinner.component';
import { IBuildingsWithUpdateRequests } from '../../../../models/building.model';
import { IPeopleType } from '../../../../models/config.model';
import { ConfigService } from '../../../../services/config.service';
import { DismissBarracksItemComponent } from './dismiss-barracks-item/dismiss-barracks-item.component';
import { TranslateModule } from '@ngx-translate/core';
import { VillageService } from '../../../../services/village.service';
import { IPeople } from '../../../../models/people.model';

@Component({
  selector: 'pr-dismiss-barracks',
  standalone: true,
  imports: [TranslateModule, DismissBarracksItemComponent, SpinnerComponent],
  templateUrl: './dismiss-barracks.component.html',
  styleUrl: './dismiss-barracks.component.scss',
})
export class DismissBarracksComponent {
  _barracksBuilding?: IBuildingsWithUpdateRequests;
  @Input() set barracksBuilding(value: IBuildingsWithUpdateRequests) {}
  get barracksBuilding(): IBuildingsWithUpdateRequests | undefined {
    return this._barracksBuilding;
  }

  people: IPeople[] = [];
  peopleTypes: IPeopleType[] = [];
  num: number = 0;

  constructor(
    private configService: ConfigService,
    protected villageService: VillageService
  ) {
    //signal
    effect(() => {
      this.people =
        this.villageService
          .selectedVillage()
          ?.people.filter(
            (x) => x.amount > 0 && x.peopleTypesId !== this.peopleTypes.find((y) => y.name === 'settler')?.id
          )
          .sort((a, b) => a.peopleTypesId - b.peopleTypesId) ?? [];
      this.peopleTypes = this.configService.peopleTypesSignal() || [];
    });
  }

  getPersonType(peopleTypeId: number) {
    return this.peopleTypes.find((pe) => pe.id === peopleTypeId);
  }
}
