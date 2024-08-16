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
import { LetDirective } from '../../shared/directives/ngLet.directive';
import { TranslateModule } from '@ngx-translate/core';
import { fadeAnimation } from '../../shared/animations/fadeAnimation';
import { IPeople } from '../../shared/models/people.model';

@Component({
  selector: 'pr-village',
  standalone: true,
  imports: [FormsModule, TranslateModule, BuildingsComponent, BuildingDialogComponent, DropdownModule, LetDirective],
  templateUrl: './village.component.html',
  styleUrl: './village.component.scss',
  animations: [fadeAnimation],
})
export class VillageComponent {
  isLoading: boolean = true;

  dialog: {
    visible: boolean;
    building: IBuildingsWithUpdateRequests | null;
    buildingName: BuildingFixTypes;
    people: IPeople[];
  } = {
    visible: false,
    building: null,
    buildingName: 'bakery',
    people: [],
  };

  //signals
  buildingTypesSignal?: IBuildingType[];
  villageSignal?: IVillageWithBuildingAndPeople[];
  peopleTypesSignal?: IPeopleType[];

  selectedVillage?: IVillageWithBuildingAndPeople;

  numVillages: number = 1;
  numPeople: number = 0;
  numWarriors: number = 0;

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
        this.numVillages = this.villageSignal.length;
        this.numPeople = this.villageSignal.reduce((total, village) => {
          return total + village.people.reduce((personTotal, person) => personTotal + person.amount, 0);
        }, 0);
        this.numWarriors = this.villageSignal.reduce((total, village) => {
          return (
            total +
            village.people.reduce((personTotal, person) => {
              const type = this.peopleTypesSignal?.find((x) => x.id === person.peopleTypesId);
              return type?.type ? personTotal + person.amount : 0;
            }, 0)
          );
        }, 0);

        this.isLoading = false;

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

  getBackgroundSize() {
    if (this.backImage) {
      const nativeElement = this.backImage.nativeElement;
      const width = nativeElement.width;
      const height = nativeElement.height;
      console.log(`Image size: ${width} x ${height}`);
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
    this.dialog.building = building;
    this.dialog.buildingName = buildingType;
    this.dialog.people = this.selectedVillage?.people || [];

    setTimeout(() => {
      this.dialog.visible = true;
    }, 0);
  }
}
