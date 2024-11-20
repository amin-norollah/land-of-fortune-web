import { CommonModule, TitleCasePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { IMapCoordinate, IMapTileUpgradeQueues, IMapTiles, MapConquerTypes } from '../../../models/map.model';
import { GeneralService } from '../../../services/general.service';
import { MapDialogService } from '../map-dialog.service';
import { IconOptionsComponent } from '../icon-options/icon-options.component';
import { MapService } from '../../../services/map.service';
import { KnobModule } from 'primeng/knob';
import { fadeAnimation } from '../../../animations/fadeAnimation';
import { IMapTileUpgradeBenefits } from '../../../models/config.model';
import { SettlerDialogComponent } from './settler-dialog/settler-dialog.component';

@Component({
  selector: 'pr-map-dialog-territories',
  standalone: true,
  imports: [
    CommonModule,
    IconOptionsComponent,
    FormsModule,
    TitleCasePipe,
    TranslateModule,
    KnobModule,
    SettlerDialogComponent,
  ],
  templateUrl: './territories.component.html',
  styleUrl: './territories.component.scss',
  animations: [fadeAnimation],
})
export class TerritoriesComponent {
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

  conquerable: boolean = true;
  isLoading: boolean = true;
  wait4API: boolean = false;
  isClaimable: boolean = true;
  isSettlerAvailable: boolean = false;

  //get available resources from tile extra data
  availableResources: { name: string; value: number }[] = [];

  //in progress
  queue?: IMapTileUpgradeQueues;
  progress: { percent: number; time: number } = {
    percent: 0,
    time: 0,
  };
  progressInterval: any;

  //benefits
  ableToDevelop?: {
    agriculture: boolean;
    forestry: boolean;
    mining: boolean;
    fishing: boolean;
    outpost_1: boolean;
    outpost_2: boolean;
    outpost_3: boolean;
    outpost_4: boolean;
  };
  benefits?: {
    agriculture?: IMapTileUpgradeBenefits;
    forestry?: IMapTileUpgradeBenefits;
    mining?: IMapTileUpgradeBenefits;
    fishing?: IMapTileUpgradeBenefits;
    outpost_1?: IMapTileUpgradeBenefits;
    outpost_2?: IMapTileUpgradeBenefits;
    outpost_3?: IMapTileUpgradeBenefits;
    outpost_4?: IMapTileUpgradeBenefits;
  };

  //settler dialog
  settlerDialogVisible = false;

  //
  hoursTranslated: string = '';

  constructor(
    protected generalService: GeneralService,
    protected mapService: MapService,
    protected mapDialogService: MapDialogService,
    private translateService: TranslateService
  ) {}

  ngAfterViewInit(): void {
    this.conquerable = true;
    this.isLoading = true;

    this.benefits = {
      agriculture: this.mapDialogService.getUpgradeBenefits('agriculture'),
      forestry: this.mapDialogService.getUpgradeBenefits('forestry'),
      mining: this.mapDialogService.getUpgradeBenefits('mining'),
      fishing: this.mapDialogService.getUpgradeBenefits('fishing'),
      outpost_1: this.mapDialogService.getUpgradeBenefits('outpost_1'),
      outpost_2: this.mapDialogService.getUpgradeBenefits('outpost_2'),
      outpost_3: this.mapDialogService.getUpgradeBenefits('outpost_3'),
      outpost_4: this.mapDialogService.getUpgradeBenefits('outpost_4'),
    };

    setTimeout(() => {
      //check isClaimable or not
      if (this.landState === 'no-territory') {
        if (this.mapId != null && this.block && this.tile && this.tile.id != null) {
          this.wait4API = true;
          this.mapDialogService
            .canClaimOrCaptureLand(this.mapId, this.block, this.tile.id)
            .subscribe((value: boolean) => {
              this.conquerable = value;
              this.wait4API = false;
            });
        } else this.conquerable = false;

        this.isClaimable = this.mapDialogService.hasEnoughCoinForNewLand();
      } else {
        this.isSettlerAvailable = this.mapDialogService.isSettlerAvailable();
        this.ableToDevelop = {
          agriculture: this.mapDialogService.hasEnoughCoinForDevelop('agriculture'),
          forestry: this.mapDialogService.hasEnoughCoinForDevelop('forestry'),
          mining: this.mapDialogService.hasEnoughCoinForDevelop('mining'),
          fishing: this.mapDialogService.hasEnoughCoinForDevelop('fishing'),
          outpost_1: this.mapDialogService.hasEnoughCoinForDevelop('outpost_1'),
          outpost_2: this.mapDialogService.hasEnoughCoinForDevelop('outpost_2'),
          outpost_3: this.mapDialogService.hasEnoughCoinForDevelop('outpost_3'),
          outpost_4: this.mapDialogService.hasEnoughCoinForDevelop('outpost_4'),
        };
      }

      //get available resources
      this.availableResources = this.mapDialogService.getAvailableResources(this.tile?.extra);

      //get available defense
      const availableDefense = this.getTileDefense();
      if (availableDefense > 0) {
        this.availableResources.push({ name: 'defense', value: availableDefense });
      }

      //check if the tile is developing
      this.mapService.getAndUpdateMapTileQueues().subscribe((queues) => {
        if (this.mapId != null && this.block && this.tile && this.tile.id != null) {
          this.queue = queues.find(
            (x) =>
              x.mapId === this.mapId &&
              x.coordinate === `${this.block?.x},${this.block?.y}` &&
              x.tileId === this.tile?.id
          );
          this.initialProgress();
        } else this.queue = undefined;

        //let page to be shown
        this.isLoading = false;
      });
    }, 100);

    this.hoursTranslated = this.translateService.instant('general.hours');
  }

  ngOnDestroy(): void {
    this.removeProgressInterval();
  }

  /**
   *
   */
  private getTileDefense() {
    let defense = 0;
    if (this.tile && this.tile.extra && this.tile.extra.properties)
      for (const property of this.tile?.extra?.properties) {
        if (property.type === 'defense' && property.userConfigId === this.tile.extra.conquer?.userConfigId)
          defense += property.value;
      }
    return defense;
  }

  /**
   *
   */
  conquerNewLand() {
    if (this.mapId != null && this.block && this.tile && this.tile.id != null) {
      this.wait4API = true;
      this.mapService
        .conquerNewLand({
          mapId: this.mapId,
          blockCo: `${this.block.x},${this.block.y}`,
          tileId: this.tile.id,
        })
        .subscribe(() => {
          this.wait4API = false;
          this.close.emit();
        });
    }
  }

  /**
   *
   */
  developLand(type: MapConquerTypes) {
    if (this.mapId != null && this.block && this.tile && this.tile.id != null) {
      this.wait4API = true;
      this.mapService
        .developLand({
          mapId: this.mapId,
          blockCo: `${this.block.x},${this.block.y}`,
          tileId: this.tile.id,
          type: type,
        })
        .subscribe(() => {
          this.wait4API = false;
          this.close.emit();
        });
    }
  }

  /**
   *
   */
  openSettlerDialog() {
    this.settlerDialogVisible = true;
  }

  /**
   * initial progress bar
   */
  private initialProgress() {
    if (!this.queue) return;

    const finish = new Date(this.queue.finishAt).getTime();
    const now = new Date().getTime();
    const all = 10800; //3 hours
    let remaining = Math.floor((finish - now) / 1000);
    this.progress.time = remaining > 0 ? remaining : 0;
    this.progress.percent = remaining > 0 ? 0 : 100;

    if (remaining <= 0) {
      remaining = 0;
      setTimeout(() => {
        this.close.emit();
      }, 500);
    } else {
      this.progressIntervalFunction(remaining, all);
    }
  }

  private progressIntervalFunction(remaining: number, all: number) {
    remaining -= 1;
    this.progress.percent = Math.floor((1 - remaining / all) * 1000) / 10;
    this.progress.time = remaining;

    if (remaining <= 0) {
      remaining = 0;
      setTimeout(() => {
        this.close.emit();
      }, 500);
    } else
      this.progressInterval = setTimeout(() => {
        this.progressIntervalFunction(remaining, all);
      }, 1000);
  }

  /**
   *
   */
  private removeProgressInterval() {
    if (this.progressInterval) clearInterval(this.progressInterval);
  }
}
