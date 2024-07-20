import { Component, HostListener } from '@angular/core';
import { IMapBlock, IMapCoordinate, IMapDirection } from '../shared/models/map.model';
import { CommonModule } from '@angular/common';
import { MapService } from '../shared/services/map.service';
import { Router } from '@angular/router';
import { BlockComponent } from './block/block.component';

@Component({
  selector: 'pr-map',
  standalone: true,
  imports: [CommonModule, BlockComponent],
  templateUrl: './map.component.html',
  styleUrl: './map.component.scss',
})
export class MapComponent {
  blocks: IMapBlock[] = [];
  numRows: number = 0;
  numColumns: number = 0;

  centerWindow: IMapCoordinate = { x: 0, y: 0 };
  centerCoordinate: IMapCoordinate = { x: 1, y: 1 };

  //mouse events
  isDragging = false;
  lastX: number = 0;
  lastY: number = 0;
  dx: number = 0;
  dy: number = 0;

  //detectOverflow
  detectOverflow = true;
  directionOverflow: IMapDirection = {
    left: false,
    right: false,
    top: false,
    bottom: false,
  };

  constructor(private mapService: MapService, private router: Router) {}

  ngOnInit() {
    //user location
    const temp = localStorage.getItem('PR_coordinate')?.split(',');
    if (temp) {
      this.centerCoordinate = { x: +temp[0], y: +temp[1] };
    } else {
      this.router.navigate(['error']); //TODO:
    }

    setTimeout(() => {
      this.calculatePageSize();
      this.initialBlocks(); //TODO: the proper time to fetch data
    }, 1000);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.calculatePageSize(event);
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove2(event: MouseEvent) {
    this.checkMousePositionOutsideComponents(event.clientX, event.clientY);
  }

  calculatePageSize(event?: any) {
    const width = event?.target.innerWidth ?? window.innerWidth;
    const height = event?.target.innerHeight ?? window.innerHeight;

    this.centerWindow = { x: Math.floor(width / 2), y: Math.floor(height / 2) };

    this.numRows = Math.ceil(width / 174 + 2); //block width
    this.numColumns = Math.ceil(height / 200 + 2); //block height

    console.log(this.numRows, this.numColumns);
  }

  initialBlocks() {
    const request: IMapCoordinate[] = [];

    //TODO:
    for (let i = 0; i < this.numRows; i++)
      for (let j = 0; j < this.numColumns; j++) {
        request.push({
          x: this.calcRequestCoordinate(i, this.centerCoordinate.x, this.numRows),
          y: this.calcRequestCoordinate(j, this.centerCoordinate.y, this.numColumns),
        });
      }

    this.mapService.getBlocks(request).subscribe((blocks) => {
      blocks.forEach((block) => {
        block.position = this.calcPosition(block.coordinate, this.centerWindow);
      });
      this.blocks = blocks;
    });
  }

  isNewRequestSent = false;
  loadNewBlocks(direction: IMapDirection) {
    if (this.isNewRequestSent) return;
    this.isNewRequestSent = true;

    let request: IMapCoordinate[] = [];

    let lastTopRight = this.findMaximum('lastTopRight');
    const LatTopLeft = this.findMaximum('LatTopLeft');
    const lastBottomRight = this.findMaximum('lastBottomRight');
    const lastBottomLeft = this.findMaximum('lastBottomLeft');

    console.log(this.blocks, lastTopRight, LatTopLeft, lastBottomRight, lastBottomLeft);

    if (direction.right) {
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < this.numColumns; j++) {
          request.push({
            x: i + 1 + lastTopRight.coordinate.x,
            y: this.calcRequestCoordinate(j, this.centerCoordinate.y, this.numColumns),
          });
        }
    }

    //request
    this.mapService.getBlocks(request).subscribe((blocks) => {

      let lastTopRight = this.findMaximum('lastTopRight');

      blocks.forEach((block) => {
        block.position = this.calcPosition2(block.coordinate, lastTopRight);
        this.blocks.push(block);
      });

      this.isNewRequestSent = false;
    });
  }

  private findMaximum(mode: string) {
    return this.blocks.reduce((result, currentBlock) => {
      if (
        currentBlock.coordinate &&
        (!result.coordinate ||
          (mode === 'lastTopRight' &&
            currentBlock.coordinate.x >= result.coordinate.x &&
            currentBlock.coordinate.y <= result.coordinate.y) ||
          (mode === 'lastTopLeft' &&
            currentBlock.coordinate.x <= result.coordinate.x &&
            currentBlock.coordinate.y <= result.coordinate.y) ||
          (mode === 'lastBottomRight' &&
            currentBlock.coordinate.x >= result.coordinate.x &&
            currentBlock.coordinate.y >= result.coordinate.y) ||
          (mode === 'lastBottomLeft' &&
            currentBlock.coordinate.x <= result.coordinate.x &&
            currentBlock.coordinate.y >= result.coordinate.y))
      ) {
        return currentBlock;
      }
      return result;
    }, this.blocks[0]);
  }

  private calcPosition(coordinate: IMapCoordinate, position: { x: number; y: number }) {
    const tmp = {
      x: (coordinate.x - this.centerCoordinate.x) * 173 + position.x,
      y: (coordinate.y - this.centerCoordinate.y) * 199 + position.y,
    };
    tmp.y = coordinate.x % 2 === 0 ? tmp.y - 33 : tmp.y;
    return tmp;
  }

  private calcPosition2(coordinate: IMapCoordinate, last: IMapBlock) {
    const tmp = {
      x: (coordinate.x - last.coordinate.x) * 173 + last.position!.x,
      y: (coordinate.y - last.coordinate.y) * 199 + last.position!.y,
    };
    tmp.y = coordinate.x % 2 === 0 ? tmp.y - 33 : tmp.y;
    return tmp;
  }

  private calcRequestCoordinate(index: number, coordinate: number, num: number) {
    return index + coordinate - Math.floor(num / 2);
  }

  private findBlockWithMaxX(blocks: IMapBlock[]): IMapBlock | null {
    if (blocks.length === 0) return null;

    return blocks.reduce((maxBlock, currentBlock) => {
      if (currentBlock.position && (!maxBlock.position || currentBlock.position.x > maxBlock.position.x)) {
        return currentBlock;
      }
      return maxBlock;
    }, blocks[0]);
  }

  /**********************************************************************
   * Events
   **********************************************************************/
  onMouseDown(event: MouseEvent) {
    this.isDragging = true;
    this.lastX = event.clientX - this.dx;
    this.lastY = event.clientY - this.dy;
  }

  onMouseMove(event: MouseEvent) {
    this.updatePositions(event.clientX, event.clientY);
  }

  onMouseUp(event: MouseEvent) {
    this.isDragging = false;
  }

  onTouchStart(event: TouchEvent) {
    this.isDragging = true;
    this.lastX = event.touches[0].clientX - this.dx;
    this.lastY = event.touches[0].clientY - this.dy;
  }

  onTouchMove(event: TouchEvent) {
    this.updatePositions(event.touches[0].clientX, event.touches[0].clientY);
  }

  onTouchEnd(event: TouchEvent) {
    this.isDragging = false;
  }

  private updatePositions(clientX: number, clientY: number) {
    if (this.isDragging) {
      this.dx = clientX - this.lastX;
      this.dy = clientY - this.lastY;

      this.blocks.forEach((block) => {
        if (block.position) {
          block.position.x += this.dx * 0.3;
          block.position.y += this.dy * 0.3;
        }
      });

      this.lastX = clientX - this.dx * 0.3;
      this.lastY = clientY - this.dy * 0.3;
    }
  }

  outsideTimer: any;
  checkMousePositionOutsideComponents(clientX: number, clientY: number) {
    if (this.outsideTimer) return;

    this.outsideTimer = setTimeout(() => {
      let left = false;
      let right = false;
      let top = false;
      let bottom = false;

      this.detectOverflow = this.blocks.every((block) => {
        if (!block.position) return;

        const componentRect = {
          left: block.position.x,
          top: block.position.y,
          right: block.position.x + 174,
          bottom: block.position.y + 200,
        };

        left = clientX < componentRect.left;
        right = clientX > componentRect.right;
        top = clientY < componentRect.top;
        bottom = clientY > componentRect.bottom;

        return left || right || top || bottom;
      });

      this.outsideTimer = null;

      //to load new data
      if (this.detectOverflow) {
        this.loadNewBlocks({ left, right, top, bottom });
      }
      // this.directionOverflow = { left, right, top, bottom };
    }, 500);
  }
}
