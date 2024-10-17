import { Component, ElementRef, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { IMapBlocks, IMapCoordinate, IMapTiles, MapConquerTypes } from '../../../shared/models/map.model';
import { CanvasService } from '../../../shared/services/canvas.service';

@Component({
  selector: 'pr-block-canvas',
  standalone: true,
  imports: [],
  templateUrl: './block-canvas.component.html',
  styleUrl: './block-canvas.component.scss',
})
export class MapBlockCanvasComponent {
  private readonly tileSize = { width: 120, height: 100 };
  private readonly tilesNeedGradient = ['mo', 'ci'];
  @ViewChild('mapCanvas', { static: true }) canvasRef?: ElementRef<HTMLCanvasElement>;
  private context: CanvasRenderingContext2D | null = null;

  //store event handler references
  private eventHandlers: { element: HTMLElement; handler: any }[] = [];

  //inputs and outputs
  private _block: IMapBlocks = {
    mapId: 1,
    coordinate: { x: 0, y: 0 },
    tiles: [],
  };
  @Input() get block() {
    return this._block;
  }
  set block(value: IMapBlocks) {
    if (!value || !value.tiles) {
      console.error(
        `Received block has no tiles data. coordinate: ${value?.mapId} ${value?.coordinate?.x},${value?.coordinate?.y}`
      );
      return;
    }

    this._block = value;
    this.initial();
  }

  @Input() userConfigId: number = 0;

  //to rerender after user click on one item
  private _selectedItem: {
    blockCoordinate: IMapCoordinate;
    itemId: number;
  } = {
    blockCoordinate: { x: 0, y: 0 },
    itemId: 0,
  };
  @Input() set selectedItem(value: { blockCoordinate: IMapCoordinate; itemId: number } | undefined) {
    if (!value) return;

    this._selectedItem = value;

    //rerender if previously changed, otherwise do not render
    const selected =
      this._selectedItem.blockCoordinate.x === this.block.coordinate.x &&
      this._selectedItem.blockCoordinate.y === this.block.coordinate.y;

    this.selectedTileActivated = selected;
    this.block.tiles.forEach((item, row) => {
      if (selected && this._selectedItem.itemId === item.id) {
        const column = Math.floor(row / 6);
        const extra = column % 2 === 0 ? 60 : 0; //extra move to connect
        this.selectedTilePosition = {
          left: (row % 6) * 120 + extra,
          top: column * 68,
        };
      }
    });
  }
  @Input() scaleFactor: number = 1;
  @Output() hexagonClicked = new EventEmitter<IMapTiles>();

  private lastTapTime: number = 0;
  protected selectedTileActivated = false;
  protected selectedTilePosition = {
    top: 0,
    left: 0,
  };

  constructor(private canvasService: CanvasService) {}

  /**
   * main initialization
   *
   *
   */
  initial() {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    //remove all previous event listeners
    this.eventHandlers.forEach(({ element, handler }) => {
      element.removeEventListener('dblclick', handler);
      element.removeEventListener('touchstart', handler);
    });
    this.eventHandlers = [];

    this.context = canvas.getContext('2d');
    canvas.width = 780; //width required to 6 hexagon
    canvas.height = 540; //height required to 6 hexagon

    for (const [row, item] of this.block.tiles.entries()) {
      const column = Math.floor(row / 6);
      const extra = column % 2 === 0 ? 60 : 0; // extra move to connect

      //check if tile is developed, then
      let image: string = '';
      let overlay: string = '';
      if (item.extra && item.extra?.conquer) {
        switch (item.extra?.conquer?.type as MapConquerTypes) {
          case 'none':
          case 'village':
            image = `/assets/textures/${item.code}.png`;
            break;

          case 'agriculture':
            if (item.extra.resource && item.extra.resource.length > 0 && item.extra.resource[0].rate >= 10) {
              image = `/assets/textures/${item.extra.conquer.type}.png`;
            } else {
              image = `/assets/textures/${item.extra.conquer.type}-no.png`;
            }
            break;

          case 'forestry':
          case 'mining':
          case 'fishing':
          case 'outpost_1':
          case 'outpost_2':
          case 'outpost_3':
          case 'outpost_4':
            image = `/assets/textures/${item.code}.png`;
            overlay = `/assets/textures/${item.extra.conquer.type}.png`;
            break;
        }
      } else image = `/assets/textures/${item.code}.png`;

      this.drawHexagon(canvas, (row % 6) * 120 + extra, column * 68, image, overlay, item);
    }
  }

  /**
   *
   * @param canvas
   * @param x
   * @param y
   * @param imageUrl
   * @param item
   * @returns
   */
  private drawHexagon(
    canvas: HTMLCanvasElement,
    x: number,
    y: number,
    imageUrl: string,
    overlayUrl: string,
    item: IMapTiles
  ) {
    if (!this.context) return;

    //get prefetched tile image
    const img = this.canvasService.getImage(imageUrl);
    if (!img) {
      return;
    }

    // Set brightness filter for out territory only
    if (item.extra && item.extra.conquer && item.extra.conquer.userConfigId === this.userConfigId) {
      this.context.filter = `brightness(1.15)`;
    } else {
      this.context.filter = `brightness(0.8)`;
    }
    this.context.drawImage(img, x, y, this.tileSize.width, this.tileSize.height);

    //add overlay if exist
    if (overlayUrl !== '') {
      const overlay = this.canvasService.getImage(overlayUrl);
      if (!overlay) {
        return;
      }

      this.context.drawImage(overlay, x, y, this.tileSize.width, this.tileSize.height);
    }
    //reset filter
    this.context.filter = 'none';

    //adding conquer path
    if (item.extra && item.extra.conquer) {
      this.canvasService.drawConquerPolygon(this.context, {
        x: x + 4,
        y: y + 13,
        width: this.tileSize.width - 8,
        height: this.tileSize.height - 19,
        color: item.extra?.conquer.color + '90', //adding 90 for opacity
        isGradient:
          this.tilesNeedGradient.includes(item.code.substring(0, 2)) || item.extra.conquer.type.startsWith('outpost'),
      });
    }

    //set village name
    if (item.extra?.village) {
      this.canvasService.drawVillageName(
        this.context,
        {
          x: x + 5,
          y: y + 60,
          width: this.tileSize.width - 10,
          height: this.tileSize.height - 80,
          radius: 10,
        },
        {
          level: item.extra.village.level.toString(),
          title: item.extra.village.title.slice(0, 14),
        }
      );
    }

    //add click event listener to the canvas
    const handler = (event: Event) => this.dblclickHandler(event, x, y, item);

    canvas.addEventListener('dblclick', handler);
    canvas.addEventListener('touchstart', handler);

    //store the reference to remove it later
    this.eventHandlers.push({ element: canvas, handler });
  }

  /**
   *
   */
  private dblclickHandler = (event: Event, x: number, y: number, item: IMapTiles) => {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    let _x: number, _y: number;

    //event type
    const touchType = event instanceof TouchEvent;
    if (event instanceof MouseEvent) {
      _x = (event.clientX - rect.left) / this.scaleFactor;
      _y = (event.clientY - rect.top) / this.scaleFactor;
    } else if (event instanceof TouchEvent) {
      const touch = event.touches[0];
      _x = (touch.clientX - rect.left) / this.scaleFactor;
      _y = (touch.clientY - rect.top) / this.scaleFactor;
    } else {
      return;
    }

    if (_x >= x && _x <= x + this.tileSize.width && _y >= y + 20 && _y <= y + this.tileSize.height - 20) {
      if (touchType) {
        const currentTime = new Date().getTime();
        const tapInterval = currentTime - this.lastTapTime;
        if (tapInterval < 300 && tapInterval > 0) {
          this.hexagonClicked.emit(item);
        }
        this.lastTapTime = currentTime;
      } else {
        this.hexagonClicked.emit(item);
      }
    }
  };
}
