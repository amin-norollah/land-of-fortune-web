import { CommonModule, TitleCasePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { IMapCoordinate, IMapTileUpgradeQueues, IMapTiles, MapConquerTypes } from '../../../models/map.model';
import { GeneralService } from '../../../services/general.service';
import { MapDialogService } from '../map-dialog.service';
import { IconOptionsComponent } from '../icon-options/icon-options.component';
import { MapService } from '../../../services/map.service';
import { KnobModule } from 'primeng/knob';
import { fadeAnimation } from '../../../animations/fadeAnimation';

@Component({
  selector: 'pr-map-dialog-territories',
  standalone: true,
  imports: [CommonModule, IconOptionsComponent, FormsModule, TitleCasePipe, TranslateModule, KnobModule],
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
  ableToDevelop: boolean = true;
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

  constructor(
    protected generalService: GeneralService,
    protected mapService: MapService,
    protected mapDialogService: MapDialogService
  ) {}

  ngAfterViewInit(): void {
    this.conquerable = true;
    this.isLoading = true;

    setTimeout(() => {
      //check isClaimable or not
      if (this.landState === 'no-territory') {
        if (this.mapId && this.block && this.tile && this.tile.id) {
          this.wait4API = true;
          this.mapDialogService.isNewLandClaimable(this.mapId, this.block, this.tile.id).subscribe((value: boolean) => {
            this.conquerable = value;
            this.wait4API = false;
          });
        } else this.conquerable = false;

        this.isClaimable = this.mapDialogService.hasEnoughCoinForNewLand();
      } else {
        this.isSettlerAvailable = this.mapDialogService.isSettlerAvailable();
        this.ableToDevelop = this.mapDialogService.hasEnoughCoinForDevelop();
      }

      //get available resources
      this.availableResources = this.mapDialogService.getAvailableResources(this.tile?.extra);

      //check if the tile is developing
      this.mapService.getAndUpdateMapTileQueues().subscribe((queues) => {
        if (this.mapId && this.block && this.tile && this.tile.id) {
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
  }

  ngOnDestroy(): void {
    this.removeProgressInterval();
  }

  /**
   *
   */
  conquerNewLand() {
    if (this.mapId && this.block && this.tile && this.tile.id) {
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
    if (this.mapId && this.block && this.tile && this.tile.id) {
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
  createNewVillage() {}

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
