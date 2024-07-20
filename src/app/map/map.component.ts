import { Component, HostListener, afterRender } from '@angular/core';
import { HexagonComponent } from './hexagon/hexagon.component';
import { IMapItem, IMapItemType } from '../shared/models/map.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'pr-map',
  standalone: true,
  imports: [CommonModule, HexagonComponent],
  templateUrl: './map.component.html',
  styleUrl: './map.component.scss',
})
export class MapComponent {
  items: IMapItem[][] = [];
  numRows: number = 0;
  numColumns: number = 0;

  constructor() {
    this.calculatePageSize();
  }

  ngOnInit() {}

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.calculatePageSize(event);
  }

  calculatePageSize(event?: any) {
    const width = event?.target.innerWidth ?? window.innerWidth;
    const height = event?.target.innerHeight ?? window.innerHeight;
    this.numRows = width / 62 + 2; //(80*2 -18 -18)/2
    this.numColumns = height / 53 + 2; // 80-27

    //TODO: generate data for test
    this.items = [];
    const mapItemTypes: IMapItemType[] = [
      'land',
      'mountain',
      'forest',
      'sea',
      'village',
    ];
    for (let j = 0; j < this.numColumns; j++) {
      const tmpItems: IMapItem[] = [];
      for (let i = 0; i < this.numRows; i++) {
        const randomIndex = Math.floor(Math.random() * mapItemTypes.length);

        const tmp: IMapItem = {
          id: j * 1000 + i,
          type: mapItemTypes[randomIndex],
          seed: Math.floor(Math.random() * 10),
          rotate: 0,
          neighbors: [],
          resources: {
            coin: Math.ceil(Math.random() * 100),
            wood: Math.ceil(Math.random() * 500),
            iron: Math.ceil(Math.random() * 500),
            stone: Math.ceil(Math.random() * 500),
            wheat: Math.ceil(Math.random() * 500),
          },
        };
        tmp.rotate = this.setRotate(tmp.type);
        tmp.image = this.findImage(tmp.type, tmp.seed);
        tmpItems.push(tmp);
      }
      this.items.push(tmpItems);
    }
  }

  hexClicked(item: IMapItem) {
    console.log(item);
  }

  private setRotate(type: IMapItemType) {
    return type === 'forest' || type === 'land'
      ? Math.floor(Math.random() * 6)
      : 0;
  }

  private findImage(type: IMapItemType, seed: number) {
    switch (type) {
      case 'land':
        return `assets/textures/la.png`;
      case 'forest':
        return `assets/textures/fa${Math.ceil(Math.random() * 5)}.png`;
      case 'mountain':
        return `assets/textures/mo${Math.ceil(Math.random() * 3)}.png`;
      case 'sea':
        return 'assets/textures/sea0.png';
      case 'village':
        return `assets/textures/vi-l1.png`;
    }
  }
}
