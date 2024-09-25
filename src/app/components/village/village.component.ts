import { Component, ElementRef, HostListener, ViewChild, effect } from '@angular/core';
import { BuildingsComponent } from './buildings/buildings.component';
import { BuildingDialogComponent } from '../../shared/dialogs/building-dialog/building-dialog.component';
import { BuildingFixTypes, IBuildingsWithUpdateRequests } from '../../shared/models/building.model';
import { VillageService } from '../../shared/services/village.service';
import { IVillageWithBuildingAndPeople } from '../../shared/models/village.model';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule } from '@angular/forms';
import { ConfigService } from '../../shared/services/config.service';
import { IBuildingType, IPeopleType } from '../../shared/models/config.model';
import { TranslateModule } from '@ngx-translate/core';
import { fadeAnimation } from '../../shared/animations/fadeAnimation';
import { IPeople } from '../../shared/models/people.model';
import { CommonModule } from '@angular/common';
import { forkJoin, timer } from 'rxjs';

@Component({
  selector: 'pr-village',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, BuildingsComponent, BuildingDialogComponent, DropdownModule],
  templateUrl: './village.component.html',
  styleUrl: './village.component.scss',
  animations: [fadeAnimation],
})
export class VillageComponent {
  isLoading: boolean = true;

  dialog: {
    visible: boolean;
    capital: boolean;
    building: IBuildingsWithUpdateRequests | null;
    buildingName: BuildingFixTypes;
    people: IPeople[];
  } = {
    visible: false,
    capital: false,
    building: null,
    buildingName: 'bakery',
    people: [],
  };

  //signals
  buildingTypesSignal?: IBuildingType[];
  villageSignal?: IVillageWithBuildingAndPeople[];
  peopleTypesSignal?: IPeopleType[];

  selectedVillage?: IVillageWithBuildingAndPeople;

  stat: {
    attack: number;
    defense: number;
    people: number;
    warriors: number;
    unemployed: number;
    rate: number;
    max: number;
    block: number;
  } = {
    attack: 0,
    defense: 0,
    people: 0,
    warriors: 0,
    unemployed: 0,
    rate: 0,
    max: 0,
    block: 0,
  };

  //reload people
  isReloadPeople: boolean = false;

  @ViewChild('back', { static: false }) backImage!: ElementRef<HTMLImageElement>;
  backFactor: number = 1;

  constructor(
    private configService: ConfigService,
    private villageService: VillageService
  ) {
    //signals
    effect(() => {
      this.buildingTypesSignal = this.configService.buildingTypesSignal();
      this.villageSignal = this.villageService.villageSignal();
      if (this.villageSignal) this.selectedVillage = this.villageSignal[0];
      this.peopleTypesSignal = this.configService.peopleTypesSignal();

      //general info
      if (this.villageSignal) {
        this.isLoading = false;
        //set state after fetching data from signals
        this.setStat();
        //change the position of images in the correct place
        setTimeout(() => {
          this.getBackgroundSize();
        }, 0);
      }
    });
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.getBackgroundSize();
  }

  setStat() {
    if (!this.selectedVillage) {
      return;
    }

    const unemployedType = this.peopleTypesSignal?.find((x) => x.name === 'unemployed');

    this.stat.people = this.selectedVillage.people.reduce((personTotal, person) => personTotal + person.amount, 0);
    this.stat.unemployed = Math.max(
      this.selectedVillage.people.find((x) => x.peopleTypesId === unemployedType?.id)?.amount || 0,
      0
    );
    this.stat.max = this.selectedVillage.maxPeople;
    this.stat.rate = this.selectedVillage.peopleRate;

    //calculate warriors
    this.stat.warriors = this.selectedVillage.people.reduce((personTotal, person) => {
      const type = this.peopleTypesSignal?.find((x) => x.id === person.peopleTypesId);
      return type?.type ? personTotal + person.amount : personTotal;
    }, 0);

    //calculate in battles
    this.stat.block = this.selectedVillage.people.reduce((personTotal, person) => personTotal + person.block, 0);

    //defense and attack
    this.stat.attack = this.selectedVillage.people.reduce((personTotal, person) => {
      const type = this.peopleTypesSignal?.find((x) => x.id === person.peopleTypesId);
      return personTotal + (person.amount - person.block) * (type?.attack || 0);
    }, 0);

    this.stat.defense =
      this.selectedVillage.people.reduce((personTotal, person) => {
        const type = this.peopleTypesSignal?.find((x) => x.id === person.peopleTypesId);
        return personTotal + (person.amount - person.block) * (type?.defense || 0);
      }, 0) + this.selectedVillage.defense;
  }

  getBackgroundSize() {
    if (this.backImage) {
      const nativeElement = this.backImage.nativeElement;
      const width = nativeElement.width;
      const height = nativeElement.height;
      // console.log(`Image size: ${width} x ${height}`);
      this.backFactor = width / 336.6;
    }
  }

  getBuilding(name: BuildingFixTypes) {
    if (!this.selectedVillage) return undefined;

    const buildingType = this.buildingTypesSignal?.find((x) => x.name === name);
    if (!buildingType) return undefined;

    const target = this.selectedVillage.buildings.find((x) => x.buildingTypeId === buildingType.id);
    return target;
  }

  openDialog(building: IBuildingsWithUpdateRequests, buildingType: BuildingFixTypes) {
    this.dialog.capital = this.selectedVillage?.capital || false;
    this.dialog.building = building;
    this.dialog.buildingName = buildingType;
    this.dialog.people = this.selectedVillage?.people || [];

    setTimeout(() => {
      this.dialog.visible = true;
    }, 0);
  }

  reloadPeople() {
    if (this.isReloadPeople) return;
    this.isReloadPeople = true;

    forkJoin([this.villageService.getVillages(false), timer(4000)]).subscribe(() => {
      this.isReloadPeople = false;
    });
  }
}
