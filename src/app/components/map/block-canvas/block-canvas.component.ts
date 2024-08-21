import {
  Component,
  AfterViewInit,
  ElementRef,
  ViewChild,
  HostListener,
  Output,
  EventEmitter,
  Input,
} from '@angular/core';
import { IMapBlock, IMapCoordinate, IMapItem } from '../../../shared/models/map.model';

@Component({
  selector: 'pr-block-canvas',
  standalone: true,
  imports: [],
  templateUrl: './block-canvas.component.html',
  styleUrl: './block-canvas.component.scss',
})
export class MapBlockCanvasComponent {
  private readonly tileSize = { width: 120, height: 90 };
  @ViewChild('mapCanvas', { static: true }) canvasRef?: ElementRef<HTMLCanvasElement>;
  private context: CanvasRenderingContext2D | null = null;

  //store event handler references
  private eventHandlers: { element: HTMLElement; handler: any }[] = [];

  //inputs and outputs
  private _block: IMapBlock = {
    id: 0,
    coordinate: { x: 0, y: 0 },
    items: [],
  };
  @Input() get block() {
    return this._block;
  }
  set block(value: IMapBlock) {
    this._block = value;
    this.initial();
  }

  //to rerender after user click on one item
  private _selectedItem: {
    blockCoordinate: IMapCoordinate;
    itemCoordinate: IMapCoordinate;
  } = {
    blockCoordinate: { x: 0, y: 0 },
    itemCoordinate: { x: -1, y: -1 },
  };
  @Input() set selectedItem(value: { blockCoordinate: IMapCoordinate; itemCoordinate: IMapCoordinate }) {
    this._selectedItem = value;
    //rerender if previously changed, otherwise do not render
    const selected = this._selectedItem.blockCoordinate === this.block.coordinate;
    if (selected || this.isFilterAdded) {
      this.isFilterAdded = false;
      this.initial();
    }
  }
  @Output() hexagonClicked = new EventEmitter<IMapItem>();

  private isFilterAdded: boolean = false;

  /**
   * main initialization
   *
   *
   */
  initial(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    //remove all previous event listeners
    this.eventHandlers.forEach(({ element, handler }) => {
      element.removeEventListener('dblclick', handler);
    });
    this.eventHandlers = [];

    this.context = canvas.getContext('2d');
    canvas.width = 780; //width required to 6 hexagon
    canvas.height = 540; //height required to 6 hexagon

    this.block.items.forEach((item, row) => {
      const selected =
        this._selectedItem.blockCoordinate === this.block.coordinate &&
        this._selectedItem.itemCoordinate === item.coordinate;

      const column = Math.floor(row / 6);
      const extra = column % 2 === 0 ? 60 : 0; //extra move to connect
      this.drawHexagon(
        canvas,
        (row % 6) * 120 + extra,
        column * 62,
        `/assets/textures/${item.code}.png`,
        item,
        selected
      );
    });
  }

  private drawHexagon(
    canvas: HTMLCanvasElement,
    x: number,
    y: number,
    imageUrl: string,
    item: IMapItem,
    selected: boolean = false
  ): void {
    const img = new Image();
    img.src = imageUrl;
    img.onload = () => {
      if (!this.context) return;

      //selected one
      if (selected) {
        this.context.filter = 'sepia(1)';
        this.isFilterAdded = true;
      } else this.context.filter = 'none';

      this.context.drawImage(img, x, y, this.tileSize.width, this.tileSize.height);

      // //test touch area
      // this.context.fillStyle = this.getRandomColor();
      // this.context.fillRect(x, y + 20, this.tileSize.width, this.tileSize.height - 40);

      //add click event listener to the canvas
      //bind the handler so it can access `x`, `y`, and `item`
      const handler = (event: MouseEvent) => this.dblclickHandler(event, x, y, item);
      canvas.addEventListener('dblclick', handler);

      //store the reference to remove it later
      this.eventHandlers.push({ element: canvas, handler });
    };
  }

  private dblclickHandler = (event: MouseEvent, x: number, y: number, item: IMapItem) => {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const _x = event.clientX - rect.left;
    const _y = event.clientY - rect.top;

    if (_x >= x && _x <= x + this.tileSize.width && _y >= y + 20 && _y <= y + this.tileSize.height - 20) {
      this.hexagonClicked.emit(item);
    }
  };

  //  //test touch area
  // getRandomColor() {
  //   const letters = '0123456789ABCDEF';
  //   let color = '#';
  //   for (let i = 0; i < 6; i++) {
  //     color += letters[Math.floor(Math.random() * 16)];
  //   }
  //   return color + '60';
  // }
}
