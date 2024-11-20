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
import { Subscription, forkJoin, interval, takeWhile, timer } from 'rxjs';
import { InfoButtonComponent } from '../../shared/components/info-button/info-button.component';
import { GeneralService } from '../../shared/services/general.service';
import { VillageAspectsComponent } from './village-aspects/village-aspects.component';
import { VillageAnimationComponent } from './village-animation/village-animation.component';

@Component({
  selector: 'pr-village',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    BuildingsComponent,
    BuildingDialogComponent,
    DropdownModule,
    InfoButtonComponent,
    VillageAspectsComponent,
    VillageAnimationComponent,
  ],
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

  //reload people
  isReloadPeople: boolean = false;

  @ViewChild('back', { static: false }) backImage!: ElementRef<HTMLImageElement>;
  backFactor: number = 1;

  //for adding new unemployed dynamically
  subscription?: Subscription;

  constructor(
    protected generalService: GeneralService,
    private configService: ConfigService,
    private villageService: VillageService
  ) {
    //signals
    effect(() => {
      this.buildingTypesSignal = this.configService.buildingTypesSignal();
      this.villageSignal = this.villageService.villageSignal();
      if (this.villageSignal) {
        this.selectedVillage = this.villageSignal[0];
        setTimeout(() => {
          this.villageService.selectedVillage.set(this.selectedVillage);
        }, 100);
      }
      this.peopleTypesSignal = this.configService.peopleTypesSignal();

      //general info
      if (this.villageSignal) {
        this.isLoading = false;
        //change the position of images in the correct place
        setTimeout(() => {
          this.getBackgroundSize();
        }, 0);

        const selectedVillageId = localStorage.getItem('pr_selected_village');
        if (selectedVillageId) {
          this.selectedVillage = this.villageSignal?.find((x) => x.id === +selectedVillageId);
        }
      }
    });
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.getBackgroundSize();
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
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

    //if the building is automatically upgraded and the user clicks on it, update the data to ensure that there is no upgraded sign displayed at the front
    if (building.isUpdated) {
      const buildingIndex = this.selectedVillage?.buildings.findIndex((x) => x.id === building.id);
      if (buildingIndex && buildingIndex >= 0 && this.villageSignal) {
        const vilIndex = this.villageSignal.findIndex((x) => x.id === this.selectedVillage?.id);
        if (vilIndex >= 0) {
          this.villageSignal[vilIndex].buildings[buildingIndex].isUpdated = undefined;
        }
      }
    }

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

  /**
   * set selected village to signal to let other component(buildings) find it
   */
  selectVillage() {
    setTimeout(() => {
      this.villageService.selectedVillage.set(this.selectedVillage);
      if (this.selectedVillage) {
        localStorage.setItem('pr_selected_village', this.selectedVillage.id.toString());
      }
    }, 250);
  }
}
