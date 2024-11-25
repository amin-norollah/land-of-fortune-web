import { Component, HostListener, Input, ViewEncapsulation, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IMapBlocks, IMapCoordinate, IMapTiles } from '../../shared/models/map.model';
import { MapCalcService } from '../../shared/services/map-calc.service';
import { MapService } from '../../shared/services/map.service';
import { SpinnerComponent } from '../spinner/spinner.component';
import { InternalErrorMessageComponent } from '../internal-error-message/internal-error-message.component';
import { fadeAnimation } from '../../shared/animations/fadeAnimation';
import { MapBlockCanvasComponent } from './block-canvas/block-canvas.component';
import { MapDialogComponent } from '../../shared/dialogs/map-dialog/map-dialog.component';
import { ButtonModule } from 'primeng/button';
import { CanvasService } from '../../shared/services/canvas.service';
import { ActivatedRoute, Router } from '@angular/router';
import { WorldMode } from '../../pages/main/world/world.component';
import { UserService } from '../../shared/services/user.service';
import { InfoButtonComponent } from '../../shared/components/info-button/info-button.component';

@Component({
  selector: 'pr-map-element',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    MapDialogComponent,
    SpinnerComponent,
    InternalErrorMessageComponent,
    MapBlockCanvasComponent,
    InfoButtonComponent,
  ],
  templateUrl: './map-element.component.html',
  styleUrl: './map-element.component.scss',
  encapsulation: ViewEncapsulation.None,
  animations: [fadeAnimation],
})
export class MapElementComponent {
  readonly slowDownFactor = 0.5;

  @Input()
  userMap: number = 1;
  @Input()
  userCoordinate: IMapCoordinate = { x: 0, y: 0 };
  @Input()
  userTile: number = 9;
  protected userConfigId: number = 0;

  //from path for search
  searchAddress?: {
    mapId: number;
    coordinate: IMapCoordinate;
    tileId: number;
  };

  blocks: IMapBlocks[] = [];

  //mouse events
  isDragging = false;
  lastX: number = 0;
  lastY: number = 0;
  dx: number = 0;
  dy: number = 0;

  //detectOverflow
  isNewRequestSent = false;

  //general
  isLoading = true;
  isError = false;

  //selected hex item
  selectedItem?: {
    blockCoordinate: IMapCoordinate;
    itemId: number;
  };
  dialog: {
    visible: boolean;
    mapId?: number;
    block?: IMapBlocks;
    tile?: IMapTiles;
  } = {
    visible: false,
  };

  //zoom section
  scaleFactor = 0.625;
  scaleRatio = 1;

  //signals
  mapReloadSignal?: boolean;

  //current location on map
  sumOfChangePosition: { x: number; y: number } = { x: 0, y: 0 };

  constructor(
    private userService: UserService,
    private mapService: MapService,
    private calcService: MapCalcService,
    private canvasService: CanvasService,
    private activatedRoute: ActivatedRoute,
    private router: Router
  ) {
    //effects
    effect(() => {
      this.userConfigId = this.userService.configSignal()?.id || 0;
      this.mapReloadSignal = this.mapService.mapReloadSignal() || false;

      //perform map initialize without cache again when the signal fires
      if (this.mapReloadSignal) {
        this.initialBlocks(false);
      }
    });

    //check route's query params
    this.activatedRoute.queryParams.subscribe((params) => {
      const address = params['location'] || null;
      this.searchLocation(address);
    });
  }

  ngOnInit() {
    this.isError = false;
    this.isLoading = true;

    //prefetch tile images and then initial map
    this.canvasService.preFetchImages().subscribe({
      next: () => {
        this.calcService.calculatePageSize();
        if (!this.searchAddress) {
          this.initialBlocks();
        } else {
          this.initialBlocks(false, this.searchAddress.mapId, this.searchAddress.coordinate);
        }
      },
      error: () => {
        this.isLoading = false;
        this.isError = true;
      },
    });
  }

  /////////////////////////////////////////////////////////
  // HostListener
  /////////////////////////////////////////////////////////
  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.calcService.calculatePageSize(event);
  }

  @HostListener('document:mousemove', ['$event'])
  detectionWithMouse(event: MouseEvent) {
    this.checkMousePositionOutsideComponents(event.clientX, event.clientY);
  }
  @HostListener('document:touchmove', ['$event'])
  detectionWithTouch(event: TouchEvent) {
    this.checkMousePositionOutsideComponents(event.touches[0].clientX, event.touches[0].clientY);
  }

  /////////////////////////////////////////////////////////
  // Initialize
  /////////////////////////////////////////////////////////
  initialBlocks(useCache: boolean = true, mapId?: number, _coordinate?: IMapCoordinate) {
    const coordinate = _coordinate ?? this.userCoordinate;

    //first get queue and update user tiles
    this.mapService.getAndUpdateMapTileQueues().subscribe(() => {
      //get required block data to show
      this.mapService
        .getBlocks(mapId ?? this.userMap, this.calcService.getCoordinate4InitialBlocks(coordinate), useCache)
        .subscribe({
          next: (blocks) => {
            blocks.forEach((block) => {
              block.position = this.calcService.calcInitialPosition(
                block.coordinate,
                coordinate,
                this.userTile,
                this.sumOfChangePosition
              );
            });
            this.blocks = blocks;

            this.isLoading = false;

            //select tile if in the search mode
            if (this.searchAddress)
              this.selectedItem = {
                blockCoordinate: this.searchAddress.coordinate,
                itemId: this.searchAddress.tileId,
              };
          },
          error: (error) => {
            this.isError = true;
            this.isLoading = false;
          },
        });
    });
  }

  /////////////////////////////////////////////////////////
  // Detect and render new blocks
  /////////////////////////////////////////////////////////
  loadNewBlocks(direction: 'top' | 'bottom' | 'right' | 'left') {
    if (this.isNewRequestSent) return;
    this.isNewRequestSent = true;

    // return;

    //find related last blocks
    const lastTopRight = this.lastBlock('lastTopRight');
    const lastBottomLeft = this.lastBlock('lastBottomLeft');

    //get requests
    const requests = this.calcService.getCoordinate4NewBlocks(
      direction,
      this.userCoordinate,
      lastTopRight,
      lastBottomLeft
    );

    //for top blocks
    if (direction === 'top' && requests.length > 0)
      this.mapService.getBlocks(this.userMap, requests).subscribe((blocks) => {
        const lastTopRight = this.lastBlock('lastTopRight');
        const lastBottomLeft = this.lastBlock('lastBottomLeft');

        //add new blocks
        blocks.forEach((block) => {
          block.position = this.calcService.calcNewPosition('top', block.coordinate, lastTopRight);
          this.blocks.push(block);
        });

        //remove old blocks
        this.blocks = this.blocks.filter((block) => !(lastBottomLeft.coordinate.y - block.coordinate.y <= 0));

        this.isNewRequestSent = false;
      });

    //for bottom blocks
    if (direction === 'bottom' && requests.length > 0)
      this.mapService.getBlocks(this.userMap, requests).subscribe((blocks) => {
        const lastBottomRight = this.lastBlock('lastBottomRight');
        const lastTopLeft = this.lastBlock('lastTopLeft');

        //add new blocks
        blocks.forEach((block) => {
          block.position = this.calcService.calcNewPosition('bottom', block.coordinate, lastBottomRight);
          this.blocks.push(block);
        });

        //remove old blocks
        this.blocks = this.blocks.filter((block) => !(block.coordinate.y - lastTopLeft.coordinate.y <= 0));
        this.isNewRequestSent = false;
      });

    //for right blocks
    if (direction === 'right' && requests.length > 0)
      this.mapService.getBlocks(this.userMap, requests).subscribe((blocks) => {
        const lastTopRight = this.lastBlock('lastTopRight');
        const lastBottomLeft = this.lastBlock('lastBottomLeft');

        //add new blocks
        blocks.forEach((block) => {
          block.position = this.calcService.calcNewPosition('right', block.coordinate, lastTopRight);
          this.blocks.push(block);
        });

        //remove old blocks
        this.blocks = this.blocks.filter((block) => !(block.coordinate.x - lastBottomLeft.coordinate.x <= 0));

        this.isNewRequestSent = false;
      });

    //for left blocks
    if (direction === 'left' && requests.length > 0)
      this.mapService.getBlocks(this.userMap, requests).subscribe((blocks) => {
        const lastTopRight = this.lastBlock('lastTopRight');
        const lastTopLeft = this.lastBlock('lastTopLeft');

        //add new blocks
        blocks.forEach((block) => {
          block.position = this.calcService.calcNewPosition('left', block.coordinate, lastTopLeft);
          this.blocks.push(block);
        });

        //remove old blocks
        this.blocks = this.blocks.filter((block) => !(lastTopRight.coordinate.x - block.coordinate.x <= 0));

        this.isNewRequestSent = false;
      });
  }

  private lastBlock(mode: string) {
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

  /////////////////////////////////////////////////////////
  // Mouse and touch events
  /////////////////////////////////////////////////////////
  onMouseDown(event: MouseEvent) {
    this.isDragging = true;
    this.lastX = event.clientX - this.dx;
    this.lastY = event.clientY - this.dy;
  }

  onMouseMove(event: MouseEvent) {
    if (!this.dialog.visible) {
      this.updatePositions(event.clientX, event.clientY);
    }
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
    if (!this.dialog.visible) {
      this.updatePositions(event.touches[0].clientX, event.touches[0].clientY);
    }
  }

  onTouchEnd(event: TouchEvent) {
    this.isDragging = false;
  }

  private updatePositions(clientX: number, clientY: number) {
    //drag and drop
    if (this.isDragging) {
      this.dx = clientX - this.lastX;
      this.dy = clientY - this.lastY;
      const factor = this.slowDownFactor + (1 - this.scaleFactor) * 0.2;

      this.blocks.forEach((block) => {
        if (block.position) {
          block.position.x += this.dx * factor;
          block.position.y += this.dy * factor;
        }
      });

      //save last position
      this.sumOfChangePosition.x += this.dx * factor;
      this.sumOfChangePosition.y += this.dy * factor;

      this.lastX = clientX - this.dx * factor;
      this.lastY = clientY - this.dy * factor;
    }
  }

  /////////////////////////////////////////////////////////
  // Detect when mouse or touch are in outside of blocks
  // then add new blocks and remove old blocks
  /////////////////////////////////////////////////////////
  outsideTimer: any;
  checkMousePositionOutsideComponents(clientX: number, clientY: number) {
    if (this.outsideTimer || this.isNewRequestSent) return;

    this.outsideTimer = setTimeout(() => {
      let left = this.blocks.every((block) => {
        if (!block.position) return false;
        return clientX < block.position.x + 200;
      });
      let right = this.blocks.every((block) => {
        if (!block.position) return false;
        return clientX > block.position.x + 400;
      });
      let top = this.blocks.every((block) => {
        if (!block.position) return false;
        return clientY < block.position.y + 300;
      });
      let bottom = this.blocks.every((block) => {
        if (!block.position) return false;
        return clientY > block.position.y + 300;
      });

      //to load new data after detect overflow
      if (left || right || top || bottom) {
        if (!bottom && !top && !right && !left) {
          return;
        }

        //manage blocks
        if (left && !right && !top && !bottom) this.loadNewBlocks('left');
        else if (!left && right && !top && !bottom) this.loadNewBlocks('right');
        else if (!left && !right && top && !bottom) this.loadNewBlocks('top');
        else if (!left && !right && !top && bottom) this.loadNewBlocks('bottom');
      }

      //reset for next detection
      this.outsideTimer = null;
    }, 100);
  }

  /**
   *
   */
  hexagonClicked(block: IMapBlocks, item: IMapTiles) {
    this.selectedItem = {
      blockCoordinate: block.coordinate,
      itemId: item.id || 0,
    };

    setTimeout(() => {
      //open map dialog
      this.dialog = {
        visible: true,
        mapId: block.mapId,
        block: block,
        tile: item,
      };
    }, 200);
  }

  /**
   *
   */
  zoomIn() {
    this.scaleFactor += 0.125;
  }

  /**
   *
   */
  zoomOut() {
    this.scaleFactor -= 0.125;
  }

  /**
   * to rerender, it is simply just fetch blocks again
   */
  onRerender() {
    this.initialBlocks();
  }

  /**
   *
   */

  searchLocation(address: string) {
    if (address) {
      const str = address.split(',');
      if (str.length !== 4) this.searchAddress = undefined;

      this.searchAddress = {
        mapId: +str[0],
        coordinate: { x: +str[1], y: +str[2] } as IMapCoordinate,
        tileId: +str[3],
      };
    } else {
      this.searchAddress = undefined;
    }
  }

  /**
   *
   */
  goToUserLocation() {
    const mode: WorldMode = 'map';

    //remove location from route
    this.router.navigate([], {
      relativeTo: this.activatedRoute,
      queryParams: { mode: mode, location: null },
      queryParamsHandling: 'merge',
    });

    //remove search object
    this.searchAddress = undefined;

    //initial again
    this.initialBlocks();
  }
}
