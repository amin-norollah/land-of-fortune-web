import { Component, Input } from '@angular/core';
import { IMapBlock, IMapItem } from '../../shared/models/map.model';
import { HexagonComponent } from '../hexagon/hexagon.component';

@Component({
  selector: 'pr-block',
  standalone: true,
  imports: [HexagonComponent],
  templateUrl: './block.component.html',
  styleUrl: './block.component.scss',
})
export class BlockComponent {
  @Input() block: IMapBlock = {
    id: 0,
    coordinate: { x: 0, y: 0 },
    items: [],
  };

  constructor() {
  }

  hexClicked(item: IMapItem) {
    console.log(item);
  }
}
