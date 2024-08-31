import { Component, ElementRef, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { IMapBlocks, IMapCoordinate, IMapTiles } from '../../../shared/models/map.model';

@Component({
  selector: 'pr-block-canvas',
  standalone: true,
  imports: [],
  templateUrl: './block-canvas.component.html',
  styleUrl: './block-canvas.component.scss',
})
export class MapBlockCanvasComponent {
  private readonly tileSize = { width: 120, height: 100 };
  private readonly tilesNeedGradient = ['mo', 'vi', 'ci'];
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
    this._block = value;
    this.initial().then(() => {});
  }

  //to rerender after user click on one item
  private _selectedItem: {
    blockCoordinate: IMapCoordinate;
    itemId: number;
  } = {
    blockCoordinate: { x: 0, y: 0 },
    itemId: 0,
  };
  @Input() set selectedItem(value: { blockCoordinate: IMapCoordinate; itemId: number }) {
    this._selectedItem = value;
    //rerender if previously changed, otherwise do not render
    const selected = this._selectedItem.blockCoordinate === this.block.coordinate;
    this.selectedTileActivated = selected;

    this.block.tiles.forEach((item, row) => {
      if (this._selectedItem.blockCoordinate === this.block.coordinate && this._selectedItem.itemId === item.id) {
        const column = Math.floor(row / 6);
        const extra = column % 2 === 0 ? 60 : 0; //extra move to connect
        this.selectedTilePosition = {
          left: (row % 6) * 120 + extra,
          top: column * 69,
        };
      }
    });
  }
  @Input() scaleFactor: number = 1;
  @Output() hexagonClicked = new EventEmitter<IMapTiles>();

  private isFilterAdded: boolean = false;
  private lastTapTime: number = 0;
  protected selectedTileActivated = false;
  protected selectedTilePosition = {
    top: 0,
    left: 0,
  };

  /**
   * main initialization
   *
   *
   */
  async initial(): Promise<void> {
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
      await this.drawHexagon(canvas, (row % 6) * 120 + extra, column * 69, `/assets/textures/${item.code}.png`, item);
    }
  }
  private async drawHexagon(
    canvas: HTMLCanvasElement,
    x: number,
    y: number,
    imageUrl: string,
    item: IMapTiles
  ): Promise<void> {
    const img = await this.loadImage(imageUrl);

    if (!this.context) return;

    this.context.drawImage(img, x, y, this.tileSize.width, this.tileSize.height);

    //adding conquer path
    if (item.extra && item.extra?.conquer) {
      this.drawConquerPolygon(this.context, {
        x: x + 4,
        y: y + 13,
        width: this.tileSize.width - 8,
        height: this.tileSize.height - 19,
        color: item.extra?.conquer.color + '90', //adding 70 for opacity
        isGradient: this.tilesNeedGradient.includes(item.code.substring(0, 2)),
      });
    }

    //set village name
    if (item.extra?.village) {
      this.drawVillageName(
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

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = src;
      img.onload = () => resolve(img);
      img.onerror = reject;
    });
  }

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

  /**
   * draw rect with village title and level
   */
  private drawVillageName(
    ctx: CanvasRenderingContext2D,
    rec: {
      x: number;
      y: number;
      width: number;
      height: number;
      radius: number;
    },
    text?: {
      level: string;
      title: string;
    }
  ) {
    ctx.fillStyle = '#ffffffa0';
    ctx.beginPath();
    ctx.moveTo(rec.x + rec.radius, rec.y);
    ctx.lineTo(rec.x + rec.width - rec.radius, rec.y);
    ctx.arcTo(rec.x + rec.width, rec.y, rec.x + rec.width, rec.y + rec.radius, rec.radius);
    ctx.lineTo(rec.x + rec.width, rec.y + rec.height - rec.radius);
    ctx.arcTo(rec.x + rec.width, rec.y + rec.height, rec.x + rec.width - rec.radius, rec.y + rec.height, rec.radius);
    ctx.lineTo(rec.x + rec.radius, rec.y + rec.height);
    ctx.arcTo(rec.x, rec.y + rec.height, rec.x, rec.y + rec.height - rec.radius, rec.radius);
    ctx.lineTo(rec.x, rec.y + rec.radius);
    ctx.arcTo(rec.x, rec.y, rec.x + rec.radius, rec.y, rec.radius);
    ctx.closePath();
    ctx.fill();

    // Add text
    if (text) {
      //village level
      ctx.font = `bold 12px 'Roboto', sans-serif, Helvetica`;
      ctx.fillStyle = '#000';
      const textWidth1 = ctx.measureText(text.level).width;
      const textX1 = rec.x + 10 - textWidth1 / 2;
      const textY1 = rec.y + rec.height / 2 + 4;
      ctx.fillText(text.level, textX1, textY1);

      //village title
      ctx.font = `bold 12px 'Roboto', sans-serif, Helvetica`;
      ctx.fillStyle = '#000';
      const textWidth2 = ctx.measureText(text.title).width;
      const textX2 = rec.x + rec.width / 2 + 8 - textWidth2 / 2;
      const textY2 = rec.y + rec.height / 2 + 4;
      ctx.fillText(text.title, textX2, textY2);
    }
  }

  /**
   * Draw rect for conquered tiles
   */
  private drawConquerPolygon(
    ctx: CanvasRenderingContext2D,
    rec: {
      x: number;
      y: number;
      width: number;
      height: number;
      color: string;
      isGradient: boolean;
    }
  ) {
    if (rec.isGradient) {
      const gradient = ctx.createLinearGradient(rec.x, rec.y, rec.x, rec.y + rec.height);

      gradient.addColorStop(0, '#00000000');
      gradient.addColorStop(0.25, '#00000000');
      gradient.addColorStop(0.35, rec.color);
      gradient.addColorStop(1, rec.color);

      ctx.fillStyle = gradient;
    } else ctx.fillStyle = rec.color;
    ctx.beginPath();

    //external hexagon path (outer border)
    ctx.moveTo(rec.x + rec.width / 2, rec.y); // Move to top center
    ctx.lineTo(rec.x, rec.y + rec.height * 0.25); // Top left
    ctx.lineTo(rec.x, rec.y + rec.height * 0.75); // Bottom left
    ctx.lineTo(rec.x + rec.width / 2, rec.y + rec.height); // Bottom center
    ctx.lineTo(rec.x + rec.width, rec.y + rec.height * 0.75); // Bottom right
    ctx.lineTo(rec.x + rec.width, rec.y + rec.height * 0.25); // Top right
    ctx.closePath(); //close the path for the outer hexagon

    //internal hexagon path (inner border)
    const innerXOffset = 4;
    const innerYOffset = 4;
    const innerWidth = rec.width - 2 * innerXOffset;
    const innerHeight = rec.height - 2 * innerYOffset;

    ctx.moveTo(rec.x + rec.width / 2, rec.y + innerYOffset); // Move to top center
    ctx.lineTo(rec.x + innerXOffset + innerWidth / 2, rec.y + innerYOffset); // Top right
    ctx.lineTo(rec.x + innerXOffset + innerWidth, rec.y + innerYOffset + innerHeight * 0.25); // Top right
    ctx.lineTo(rec.x + innerXOffset + innerWidth, rec.y + innerYOffset + innerHeight * 0.75); // Bottom right
    ctx.lineTo(rec.x + innerXOffset + innerWidth / 2, rec.y + innerYOffset + innerHeight); // Bottom center
    ctx.lineTo(rec.x + innerXOffset, rec.y + innerYOffset + innerHeight * 0.75); // Bottom left
    ctx.lineTo(rec.x + innerXOffset, rec.y + innerYOffset + innerHeight * 0.25); // Top left
    ctx.closePath(); //close the path for the inner hexagon

    ctx.fill(); //fill the inner hexagon with the specified color
  }
}
