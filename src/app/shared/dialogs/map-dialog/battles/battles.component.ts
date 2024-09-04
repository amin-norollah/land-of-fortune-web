import { Component, Input } from '@angular/core';
import { IMapTiles, MapConquerTypes } from '../../../models/map.model';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'pr-map-dialog-battles',
  standalone: true,
  imports: [CommonModule, FormsModule, TitleCasePipe, TranslateModule],
  templateUrl: './battles.component.html',
  styleUrl: './battles.component.scss',
})
export class BattlesComponent {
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
