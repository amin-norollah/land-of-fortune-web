import { Component, Input, ViewEncapsulation } from '@angular/core';
import { HexagonComponent } from '../hexagon/hexagon.component';
import { IMapBlock, IMapItem } from '../../../shared/models/map.model';

@Component({
  selector: 'pr-block',
  standalone: true,
  imports: [HexagonComponent],
  templateUrl: './block.component.html',
  styleUrl: './block.component.scss',
  encapsulation: ViewEncapsulation.None
})
export class BlockComponent {
  @Input() block: IMapBlock = {
    id: 0,
    coordinate: { x: 0, y: 0 },
    items: [],
  };

  test: boolean = false;

  constructor() {}

  hexClicked(item: IMapItem) {
    console.log(item);
  }
}
