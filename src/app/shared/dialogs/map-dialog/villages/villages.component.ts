import { Component, Input } from '@angular/core';
import { IMapTiles, MapConquerTypes } from '../../../models/map.model';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'pr-map-dialog-villages',
  standalone: true,
  imports: [CommonModule, FormsModule, TitleCasePipe, TranslateModule],
  templateUrl: './villages.component.html',
  styleUrl: './villages.component.scss',
})
export class VillagesComponent {
  @Input() tile?: IMapTiles;

  @Input() landState?:
    | MapConquerTypes
    | 'village'
    | 'battle-village'
    | 'battle-land'
    | 'no-territory'
    | 'not-developed'
    | 'desert' = 'no-territory';
}
