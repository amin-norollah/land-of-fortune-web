import { Component } from '@angular/core';
import { IMapBlock, IMapItem } from '../../shared/models/map.model';
import { HexagonComponent } from '../hexagon/hexagon.component';

@Component({
  selector: 'app-block',
  standalone: true,
  imports: [HexagonComponent],
  templateUrl: './block.component.html',
  styleUrl: './block.component.scss',
})
export class BlockComponent {
  block: IMapBlock = {
    id: 0,
    coordinate: { lat: 0, lng: 0 },
    items: [
      {
        id: 0,
        image: 'assets/textures/unknown.png',
        type: 'land',
        neighbors: [],
        resources: {
          coin: 0,
          wood: 0,
          iron: 0,
          stone: 0,
          wheat: 0,
        },
        seed: 0,
        rotate: 0,
      },
    ],
  };

  hexClicked(item: IMapItem) {
    console.log(item);
  }
}
