import { Injectable } from '@angular/core';
import { IMapBlocks, IMapCoordinate } from '../models/map.model';

@Injectable({
  providedIn: 'root',
})
export class MapCalcService {
  isMobile = false;

  readonly maximumExpand = 5;
  numRows: number = 0;
  numColumns: number = 0;

  centerWindow: IMapCoordinate = { x: 0, y: 0 };

  private readonly size = {
    width: 719,
    height: 407,
  };

  constructor() {}

  calculatePageSize(event?: any) {
    const width = event?.target.innerWidth ?? window.innerWidth;
    const height = event?.target.innerHeight ?? window.innerHeight;

    this.centerWindow = { x: Math.floor(width / 2), y: Math.floor(height / 2) };

    //
    this.numRows = Math.min(this.maximumExpand, Math.ceil(width / this.size.width + 3)); //block width
    this.numColumns = Math.min(this.maximumExpand, Math.ceil(height / this.size.height + 3)); //block height

    //use for adding new blocks
    this.isMobile = event?.target.innerWidth ?? window.innerWidth <= 768;
  }

  /**
   *
   */
  getCoordinate4InitialBlocks(center: IMapCoordinate) {
    const request: IMapCoordinate[] = [];

    //TODO:
    for (let i = 0; i < this.numRows; i++)
      for (let j = 0; j < this.numColumns; j++) {
        request.push({
          x: this.calcRequestCoordinate(i, center.x, this.numRows),
          y: this.calcRequestCoordinate(j, center.y, this.numColumns),
        });
      }

    return request;
  }

  /**
   *
   */
  calcInitialPosition(
    coordinate: IMapCoordinate,
    center: IMapCoordinate,
    userTile: number,
    sumOfChangePosition: { x: number; y: number }
  ) {
    //try to navigate on the user's capital city
    const initialMargin = { x: -240 + 120 * (userTile % 6), y: 180 };
    const tmp = {
      x:
        (coordinate.x - center.x) * this.size.width +
        this.centerWindow.x -
        this.size.width / 2 -
        initialMargin.x +
        sumOfChangePosition.x,
      y:
        (coordinate.y - center.y) * this.size.height +
        this.centerWindow.y -
        this.size.height / 2 -
        initialMargin.y +
        sumOfChangePosition.y,
    };
    return tmp;
  }

  /**
   *
   */
  getCoordinate4NewBlocks(
    direction: 'top' | 'bottom' | 'right' | 'left',
    center: IMapCoordinate,
    lastTopRight: IMapBlocks,
    lastBottomLeft: IMapBlocks
  ) {
    let request: IMapCoordinate[] = [];

    if (direction === 'top') {
      for (let i = 0; i < 1; i++)
        for (let j = 0; j < this.numRows; j++) {
          request.push({
            x: lastTopRight.coordinate.x - j,
            y: lastTopRight.coordinate.y - i - 1,
          });
        }
    } else if (direction === 'bottom') {
      for (let i = 0; i < 1; i++)
        for (let j = 0; j < this.numRows; j++) {
          request.push({
            x: lastBottomLeft.coordinate.x + j,
            y: i + 1 + lastBottomLeft.coordinate.y,
          });
        }
    } else if (direction === 'right') {
      for (let i = 0; i < 1; i++)
        for (let j = 0; j < this.numColumns; j++) {
          request.push({
            x: i + 1 + lastTopRight.coordinate.x,
            y: lastTopRight.coordinate.y + j,
          });
        }
    } else if (direction === 'left') {
      for (let i = 0; i < 1; i++)
        for (let j = 0; j < this.numColumns; j++) {
          request.push({
            x: lastBottomLeft.coordinate.x - i - 1,
            y: lastBottomLeft.coordinate.y - j,
          });
        }
    }

    return request;
  }

  calcNewPosition(direction: 'top' | 'bottom' | 'right' | 'left', coordinate: IMapCoordinate, last: IMapBlocks) {
    let tmp: IMapCoordinate;
    if (direction === 'top') {
      tmp = {
        x: (coordinate.x - last.coordinate.x) * this.size.width + last.position!.x,
        y: (coordinate.y - last.coordinate.y) * this.size.height + last.position!.y,
      };
      // tmp.y = coordinate.x % 2 === 0 ? tmp.y - 33 : tmp.y;
      // if (this.isMobile) tmp.y = tmp.y + 33;
    } else if (direction === 'bottom') {
      tmp = {
        x: (coordinate.x - last.coordinate.x) * this.size.width + last.position!.x,
        y: (coordinate.y - last.coordinate.y) * this.size.height + last.position!.y,
      };
      // tmp.y = coordinate.x % 2 === 0 ? tmp.y - 33 : tmp.y;
      // if (this.isMobile) tmp.y = tmp.y + 33;
    } else if (direction === 'right') {
      tmp = {
        x: (coordinate.x - last.coordinate.x) * this.size.width + last.position!.x,
        y: (coordinate.y - last.coordinate.y) * this.size.height + last.position!.y,
      };
      // tmp.y = coordinate.x % 2 === 0 ? tmp.y - 33 : tmp.y;
      // if (this.isMobile) tmp.y = tmp.y + 33;
    } else {
      //left
      tmp = {
        x: (coordinate.x - last.coordinate.x) * this.size.width + last.position!.x,
        y: (coordinate.y - last.coordinate.y) * this.size.height + last.position!.y + 33,
      };
      tmp.y = tmp.y - 33;
    }

    return tmp;
  }

  private calcRequestCoordinate(index: number, coordinate: number, num: number) {
    return index + coordinate - Math.floor(num / 2);
  }
}
