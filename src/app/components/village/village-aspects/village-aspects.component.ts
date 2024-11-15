import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, effect } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { GeneralService } from '../../../shared/services/general.service';
import { InfoButtonComponent } from '../../../shared/components/info-button/info-button.component';
import { IVillageWithBuildingAndPeople } from '../../../shared/models/village.model';
import { IPeopleType } from '../../../shared/models/config.model';
import { ResourceService } from '../../../shared/services/resource.service';
import { IResource } from '../../../shared/models/resource.model';
import { PeopleFixTypes } from '../../../shared/models/people.model';
import { PeopleDetailsComponent } from './people-details/people-details.component';

@Component({
  selector: 'pr-village-aspects',
  standalone: true,
  imports: [CommonModule, TranslateModule, InfoButtonComponent, PeopleDetailsComponent],
  templateUrl: './village-aspects.component.html',
  styleUrl: './village-aspects.component.scss',
})
export class VillageAspectsComponent {
  @Input() data: any;
  @Input() reloadActive: boolean = false;
  @Input() peopleTypesSignal?: IPeopleType[];
  @Output() reloadClicked = new EventEmitter<void>();

  private _selectedVillage?: IVillageWithBuildingAndPeople;
  @Input()
  set selectedVillage(value: IVillageWithBuildingAndPeople | undefined) {
    this._selectedVillage = value;
    this.setStat();
  }
  get selectedVillage(): IVillageWithBuildingAndPeople | undefined {
    return this._selectedVillage;
  }

  protected isExpanded: boolean = false;

  stat: {
    attack: number;
    defense: number;
    warriors: number;
    training: number;
    max: number;
    block: number;
  } = {
    attack: 0,
    defense: 0,
    warriors: 0,
    training: 0,
    max: 0,
    block: 0,
  };

  wood?: IResource;
  stone?: IResource;
  iron?: IResource;
  food?: IResource;

  constructor(
    protected generalService: GeneralService,
    private resourceService: ResourceService,
    private translateService: TranslateService
  ) {
    effect(() => {
      this.wood = this.resourceService.woodSignal();
      this.stone = this.resourceService.stoneSignal();
      this.iron = this.resourceService.ironSignal();
      this.food = this.resourceService.foodSignal();
    });
  }

  setStat() {
    if (!this.selectedVillage) {
      return;
    }

    this.stat.max = this.selectedVillage.maxPeople;

    //calculate warriors
    this.stat.warriors = this.selectedVillage.people.reduce((personTotal, person) => {
      const type = this.peopleTypesSignal?.find((x) => x.id === person.peopleTypesId);
      return type?.type ? personTotal + person.amount : personTotal;
    }, 0);

    this.stat.training = this.selectedVillage.people.reduce((personTotal, person) => personTotal + person.training, 0);

    //calculate in battles
    this.stat.block = this.selectedVillage.people.reduce((personTotal, person) => personTotal + person.block, 0);

    //defense and attack
    this.stat.attack = this.selectedVillage.people.reduce((personTotal, person) => {
      const type = this.peopleTypesSignal?.find((x) => x.id === person.peopleTypesId);
      const value = Math.max((person.amount - person.block) * (type?.attack || 0), 0);
      return personTotal + value;
    }, 0);

    this.stat.defense =
      this.selectedVillage.people.reduce((personTotal, person) => {
        const type = this.peopleTypesSignal?.find((x) => x.id === person.peopleTypesId);
        const value = Math.max((person.amount - person.block) * (type?.defense || 0), 0);
        return personTotal + value;
      }, 0) + this.selectedVillage.defense;
  }

  reload(event: any) {
    this.reloadClicked.emit();
    event.stopPropagation();
  }

  expand() {
    this.isExpanded = !this.isExpanded;
  }

  getPeopleData(inputType: PeopleFixTypes) {
    if (!this.selectedVillage)
      return {
        available: 0,
        training: 0,
        blocks: 0,
      };

    const _type = this.peopleTypesSignal?.find((x) => x.name === inputType);
    const person = this.selectedVillage.people.find((x) => x.peopleTypesId === _type?.id);
    if (!person)
      return {
        available: 0,
        training: 0,
        blocks: 0,
      };

    return {
      available: person.amount - person.block - person.training,
      training: person.training,
      blocks: person.block,
    };

    // const all = this.generalService.formatIntegers(person.amount);

    // if (['settler'].includes(_type?.name || '')) {
    //   return all;
    // } else {
    //   const available = this.generalService.formatIntegers(Math.max(person.amount - person.block, 0));
    //   return `${available} / ${all}`;
    // }
  }

  getPeopleTitle(inputType: PeopleFixTypes) {
    if (!this.selectedVillage) return '';

    const _type = this.peopleTypesSignal?.find((x) => x.name === inputType);
    const person = this.selectedVillage.people.find((x) => x.peopleTypesId === _type?.id);
    if (!person) return '';

    const translateMode = person.amount > 1 ? 'plural' : 'name';
    return this.translateService.instant(`people-types.${inputType}.${translateMode}`);
  }
}
