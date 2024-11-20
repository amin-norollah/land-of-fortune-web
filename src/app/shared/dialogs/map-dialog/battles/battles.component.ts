import { ChangeDetectorRef, Component, EventEmitter, Input, Output } from '@angular/core';
import { IMapCoordinate, IMapTiles, MapConquerTypes } from '../../../models/map.model';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { StepperModule } from 'primeng/stepper';
import { IconOptionsComponent } from '../icon-options/icon-options.component';
import { ArmyOptionsComponent } from './army-options/army-options.component';
import { IArmySelected, PeopleFixTypes } from '../../../models/people.model';
import { MapDialogService } from '../map-dialog.service';
import { DropdownModule } from 'primeng/dropdown';
import { IVillageWithBuildingAndPeople } from '../../../models/village.model';
import { DialogButtonComponent } from '../../../components/dialog-button/dialog-button.component';
import { AddArmyDialogComponent } from './add-army-dialog/add-army-dialog.component';
import { GreenButtonComponent } from '../../../components/green-button/green-button.component';
import { GeneralService } from '../../../services/general.service';
import { AttackService } from '../../../services/attack.service';
import { AttackType, ICreateAttack } from '../../../models/attack.model';
import { UserService } from '../../../services/user.service';
import { IRivalConfig } from '../../../models/user.model';
import { SpinnerComponent } from '../../../../components/spinner/spinner.component';

@Component({
  selector: 'pr-map-dialog-battles',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TitleCasePipe,
    TranslateModule,
    StepperModule,
    IconOptionsComponent,
    ArmyOptionsComponent,
    DropdownModule,
    DialogButtonComponent,
    GreenButtonComponent,
    AddArmyDialogComponent,
    SpinnerComponent,
  ],
  templateUrl: './battles.component.html',
  styleUrl: './battles.component.scss',
})
export class BattlesComponent {
  @Input() mapId?: number;
  @Input() block?: IMapCoordinate;
  @Input() tile?: IMapTiles;

  @Input() landState?:
    | MapConquerTypes
    | 'village'
    | 'battle-village'
    | 'battle-land'
    | 'no-territory'
    | 'not-developed'
    | 'desert' = 'no-territory';

  @Output() close = new EventEmitter<void>();

  //step 1
  selectMode: 'raiding' | 'capture' | 'destroy' | 'alliance' = 'raiding';
  isCaptureDisabled: boolean = true;
  isDestroyDisabled: boolean = true;

  //step 2
  selectedVillage?: IVillageWithBuildingAndPeople;
  army: IArmySelected[] = [
    { name: 'scout', available: 0, selected: 0, disabled: true },
    { name: 'archer', available: 0, selected: 0, disabled: true },
    { name: 'swordsman', available: 0, selected: 0, disabled: true },
    { name: 'spearman', available: 0, selected: 0, disabled: true },
    { name: 'axeman', available: 0, selected: 0, disabled: true },
    { name: 'cavalry', available: 0, selected: 0, disabled: true },
    { name: 'heavy cavalry', available: 0, selected: 0, disabled: true },
  ];
  armyDialog: {
    visible: boolean;
    available: number;
    value: number;
    selectedPeople: PeopleFixTypes;
  } = { visible: false, available: 0, value: 0, selectedPeople: 'scout' };

  //step3
  errorMessage: string = '';
  attackStats?: { defense: number; chance: number; lossAmbush: number; lossBattle: number; time: number };

  //tile defense
  defense: number = 0;

  //rivalUserConfig
  rivalUserConfig?: IRivalConfig;

  constructor(
    private cdr: ChangeDetectorRef,
    protected mapDialogService: MapDialogService,
    protected generalService: GeneralService,
    private attackService: AttackService,
    private userService: UserService,
    private translateService: TranslateService
  ) {}

  ngAfterViewInit(): void {
    setTimeout(() => {
      const { mapId, block, tile } = this;

      // Check if necessary properties are present
      if (!mapId || !block || !tile?.id) {
        this.isCaptureDisabled = true;
        this.isDestroyDisabled = true;
      } else {
        this.mapDialogService.canClaimOrCaptureLand(mapId, block, tile.id).subscribe((value) => {
          this.isCaptureDisabled = !value;
          this.cdr.detectChanges();
        });

        this.isDestroyDisabled = this.tile?.extra?.conquer?.type === 'none';
      }

      this.defense =
        tile?.extra?.properties
          ?.filter((x) => x.type === 'defense' && x.userConfigId === tile.extra?.conquer?.userConfigId)
          .reduce((acc, x) => acc + x.value, 0) || 0;

      //fetch rival user config
      const rivalConfigId = tile?.extra?.conquer?.userConfigId;
      if (rivalConfigId) {
        this.userService.rivalUserConfig(rivalConfigId).subscribe((config) => {
          this.rivalUserConfig = config;
        });
      }

      //select first village by default
      if (this.mapDialogService.villagesSignal && this.mapDialogService.villagesSignal.length > 0) {
        this.selectedVillage = this.mapDialogService.villagesSignal[0];
        this.selectVillage();
      }
    }, 100);
  }

  /**
   *
   */
  selectVillage() {
    for (const item of this.army) {
      const type = this.mapDialogService.peopleTypesSignal?.find((x) => x.name === item.name);
      const found = this.selectedVillage?.people.find((x) => x.peopleTypesId === type?.id);

      if (found) {
        item.available = found.amount - found.block - found.training;
        item.peopleId = found.id;
      } else {
        item.available = 0;
      }
      item.selected = 0;
      item.disabled = item.available === 0;
      item.peopleType = type;
    }
  }

  /**
   *
   */
  checkArmySelected() {
    return this.army.some((x) => x.selected > 0);
  }

  /**
   *
   */
  selectPeopleType(type: PeopleFixTypes) {
    const tmp = this.army.find((x) => x.name === type);
    this.armyDialog = {
      visible: true,
      value: tmp?.selected || 0,
      available: tmp?.available || 0,
      selectedPeople: type,
    };
  }

  /**
   *
   */
  armyDialogChangedValue(value: number) {
    const index = this.army.findIndex((x) => x.name === this.armyDialog.selectedPeople);
    if (index >= 0) {
      this.army[index].selected = value;
    }
  }

  /**
   *
   */
  calcStats() {
    this.errorMessage = '';
    if (!this.tile || !this.mapId || !this.block) return;

    this.attackStats = this.mapDialogService.calcBattleStates(
      this.tile,
      this.army,
      {
        mapId: this.selectedVillage!.mapId,
        blockCo: this.generalService.convertStringToMapCoordinate(this.selectedVillage!.coordinate),
        tileId: this.selectedVillage!.tileId,
      },
      {
        mapId: this.mapId,
        blockCo: this.block,
        tileId: this.tile.id!,
      }
    );
  }

  /**
   *
   */
  sendAttackRequest(type: AttackType) {
    if (
      !this.selectedVillage ||
      this.mapId == null ||
      !this.block ||
      !this.tile ||
      this.tile.id == null ||
      !this.tile.extra ||
      !this.tile.extra.conquer
    )
      return;

    const payload: ICreateAttack = {
      agents: this.army
        .map((x) => {
          return { num: x.selected, peopleId: x.peopleId || 0 };
        })
        .filter((x) => x.num > 0 && x.peopleId > 0),
      type: type,
      src: {
        villageId: this.selectedVillage.id,
        address: {
          mapId: this.selectedVillage.mapId,
          blockCo: this.selectedVillage.coordinate,
          tileId: this.selectedVillage.tileId,
        },
        userConfigId: this.selectedVillage.usersConfigId,
      },
      des: {
        villageId: type === 'raiding' ? this.tile?.extra?.village?.id : undefined,
        address: {
          mapId: this.mapId,
          blockCo: `${this.block.x},${this.block.y}`,
          tileId: this.tile.id,
        },
        userConfigId: this.tile.extra.conquer.userConfigId,
      },
    };
    this.attackService.createAttack(payload).subscribe((result: boolean) => {
      if (result) {
        this.close.emit();
      } else {
        //show error
        this.errorMessage = 'This attack cannot be executed!';
      }
    });
  }

  getPrefix() {
    return this.rivalUserConfig
      ? this.translateService.instant('user-prefix.' + this.rivalUserConfig?.prefix.toLowerCase())
      : '';
  }
}
