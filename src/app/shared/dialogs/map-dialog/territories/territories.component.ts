import { CommonModule, TitleCasePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { IMapCoordinate, IMapTiles } from '../../../models/map.model';
import { ResourceService } from '../../../services/resource.service';
import { GeneralService } from '../../../services/general.service';
import { ICoin } from '../../../models/coin.model';
import { UserService } from '../../../services/user.service';
import { IUserConfig } from '../../../models/user.model';
import { MapDialogService } from '../map-dialog.service';
import { IconOptionsComponent } from '../icon-options/icon-options.component';
import { MapService } from '../../../services/map.service';

@Component({
  selector: 'pr-map-dialog-territories',
  standalone: true,
  imports: [CommonModule, IconOptionsComponent, FormsModule, TitleCasePipe, TranslateModule],
  templateUrl: './territories.component.html',
  styleUrl: './territories.component.scss',
})
export class TerritoriesComponent {
  @Input() mapId?: number;
  @Input() block?: IMapCoordinate;
  @Input() tile?: IMapTiles;

  @Input() landState?:
    | 'village'
    | 'battle-village'
    | 'battle-land'
    | 'no-territory'
    | 'not-developed'
    | 'desert'
    | 'forestry'
    | 'mining'
    | 'agriculture'
    | 'fishing'
    | 'fortress';

  @Output() close = new EventEmitter<void>();

  conquerable: boolean = true;
  isLoading: boolean = false;
  isClaimable: boolean = true;
  isSettlerAvailable: boolean = false;

  //get available resources from tile extra data
  availableResources: { name: string; value: number }[] = [];

  constructor(
    protected generalService: GeneralService,
    protected mapService: MapService,
    protected mapDialogService: MapDialogService
  ) {}

  ngAfterViewInit(): void {
    this.conquerable = true;

    setTimeout(() => {
      //check isClaimable or not
      if (this.landState === 'no-territory') {
        if (this.mapId && this.block && this.tile && this.tile.id) {
          this.isLoading = true;
          this.mapDialogService.isNewLandClaimable(this.mapId, this.block, this.tile.id).subscribe((value: boolean) => {
            this.conquerable = value;
            this.isLoading = false;
          });
        } else this.conquerable = false;
      } else {
        this.isSettlerAvailable = this.mapDialogService.isSettlerAvailable();
      }

      //works for both types
      this.isClaimable = this.mapDialogService.hasEnoughCoinForNewLand();

      //get available resources
      this.availableResources = this.mapDialogService.getAvailableResources(this.tile?.extra);
    }, 100);
  }

  /**
   *
   */
  conquerNewLand() {
    if (this.mapId && this.block && this.tile && this.tile.id) {
      this.isLoading = true;
      this.mapService
        .conquerNewLand({
          mapId: this.mapId,
          blockCo: `${this.block.x},${this.block.y}`,
          tileId: this.tile.id,
        })
        .subscribe(() => {
          this.isLoading = false;
          this.close.emit();
        });
    }
  }
}
