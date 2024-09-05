import { ChangeDetectorRef, Component, EventEmitter, Input, Output, effect } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
import { DialogButtonComponent } from '../../components/dialog-button/dialog-button.component';
import { RadioButtonModule } from 'primeng/radiobutton';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StepperModule } from 'primeng/stepper';
import { DividerModule } from 'primeng/divider';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { IMapBlocks, IMapTiles, MapConquerTypes, MapItemType } from '../../models/map.model';
import { TerritoriesComponent } from './territories/territories.component';
import { VillageService } from '../../services/village.service';
import { IVillageWithBuildingAndPeople } from '../../models/village.model';
import { UserService } from '../../services/user.service';
import { IUserConfig } from '../../models/user.model';
import { BattlesComponent } from './battles/battles.component';
import { VillagesComponent } from './villages/villages.component';

@Component({
  selector: 'pr-map-dialog',
  standalone: true,
  imports: [BaseDialogComponent, TerritoriesComponent, BattlesComponent, VillagesComponent],
  templateUrl: './map-dialog.component.html',
  styleUrl: './map-dialog.component.scss',
})
export class MapDialogComponent {
  private _visible = false;
  @Input()
  get visible(): boolean {
    return this._visible;
  }

  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(value);
  }

  @Input() mapId?: number;
  @Input() block?: IMapBlocks;
  @Input() tile?: IMapTiles;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() rerender = new EventEmitter<boolean>();

  mode: 'battle' | 'village' | 'territory' | 'none' = 'none';
  image: string = '';
  landState:
    | MapConquerTypes
    | 'village'
    | 'battle-village'
    | 'battle-land'
    | 'no-territory'
    | 'not-developed'
    | 'desert' = 'no-territory';

  //signals
  userConfig?: IUserConfig;
  userVillages?: IVillageWithBuildingAndPeople[] = [];

  constructor(
    private cdr: ChangeDetectorRef,
    private userService: UserService,
    protected villageService: VillageService
  ) {
    //effects
    effect(() => {
      this.userConfig = this.userService.configSignal();
      this.userVillages = this.villageService.villageSignal();
    });
  }

  onShow() {
    //assign image if it is conquered
    if (this.tile?.extra?.conquer && !this.tile.extra.village) {
      const rivalLand = this.tile?.extra?.conquer.userConfigId !== this.userConfig?.id;
      switch (this.tile?.extra?.conquer.type as MapConquerTypes) {
        //when it is your territory but you are not using it well
        case 'none':
          const tileType = this.getTileType(this.tile.code);
          switch (tileType) {
            case 'land':
            case 'desert':
            case 'mountain':
            case 'forest':
            case 'sea':
              this.image = `assets/dialogs/map/${tileType}.jpg`;
              break;
            // case 'none':
            // case 'village':
            // case 'city':
            default:
              this.image = 'assets/dialogs/map/other.jpg';
              break;
          }
          this.landState = rivalLand ? 'battle-land' : 'not-developed';
          break;
        case 'forestry':
        case 'mining':
        case 'agriculture':
        case 'fishing':
          this.image = `assets/dialogs/map/${this.tile?.extra?.conquer.type}.jpg`;
          this.landState = rivalLand ? 'battle-land' : (this.tile?.extra?.conquer.type as MapConquerTypes);
          break;
        case 'outpost_1':
        case 'outpost_2':
        case 'outpost_3':
        case 'outpost_4':
          this.image = `assets/dialogs/map/outpost.jpg`;
          this.landState = rivalLand ? 'battle-land' : (this.tile?.extra?.conquer.type as MapConquerTypes);
          break;
        default:
          this.image = 'assets/dialogs/map/other.jpg';
          this.landState = rivalLand ? 'battle-land' : 'not-developed';
          break;
      }

      //add dialog mode
      this.mode = 'territory';
    }
    //assign image if it is not conquered (attach and village modes)
    else {
      if (this.tile?.extra?.village) {
        if (this.userVillages?.some((village) => village.id === this.tile?.extra?.village?.id)) {
          this.image = 'assets/dialogs/map/other.jpg';
          this.mode = 'village';
          this.landState = 'village';
        } else {
          this.image = 'assets/dialogs/map/battle.jpg';
          this.mode = 'battle';
          this.landState = 'battle-village';
        }
      } else {
        if (!this.tile) return;

        const tileType = this.getTileType(this.tile.code);
        switch (tileType) {
          case 'land':
          case 'desert':
          case 'mountain':
          case 'forest':
          case 'sea':
            this.image = `assets/dialogs/map/${tileType}.jpg`;
            break;
          // case 'none':
          // case 'village':
          // case 'city':
          default:
            this.image = 'assets/dialogs/map/other.jpg';
            break;
        }

        //add dialog mode
        this.mode = 'territory';
        this.landState = 'no-territory';
      }
    }

    this.cdr.detectChanges();
  }

  onHide() {
    this.image = '';
    this.mode = 'none';
    this.visible = false;
  }

  /**
   *
   */
  onHideAndRerender() {
    this.rerender.emit();
    this.onHide();
  }

  /**
   *
   */
  private getTileType(code: string): MapItemType {
    switch (code.substring(0, 2)) {
      case 'de':
        return 'desert';
      case 'fo':
        return 'forest';
      case 'no':
        return 'none';
      case 'la':
        return 'land';
      case 'mo':
        return 'mountain';
      case 'se':
        return 'sea';
      case 'vi':
        return 'village';
      case 'ci':
        return 'city';
      // case 'no':
      default:
        return 'none';
    }
  }
}
