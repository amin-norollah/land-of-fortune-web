import { Injectable } from '@angular/core';
import { IMapBlockTiles, IMapCoordinate, IMapNeighborsBlocks, IMapTiles } from '../models/map.model';
import { MapService } from './map.service';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MapNeighborsService {
  constructor(private mapService: MapService) {}

  /**
   *
   */
  findNeighborsBlocks(mapId: number, blockCo: IMapCoordinate, tileId: number): Observable<IMapNeighborsBlocks> {
    //find all neighbors if any
    const neighbors = this.findNeighborsBlockIds(blockCo, tileId);

    //find this block and other neighbors if they exist
    return this.mapService.getBlocks(mapId, [blockCo, ...neighbors]).pipe(
      map((blocks: IMapBlockTiles[]) => {
        //find all neighbors addresses
        const addresses = this.findNeighborsTileAddresses(blockCo, tileId);

        const [targetBlock, ...neighborsBlocks] = blocks;
        return { targetBlock, neighborsBlocks, addresses } as IMapNeighborsBlocks;
      })
    );
  }

  /**
   *
   */
  extractTiles(data: IMapNeighborsBlocks, targetTileId: number): { targetTile: IMapTiles; otherTiles: IMapTiles[] } {
    const targetTile = data.targetBlock.tiles.find((x) => x.id === targetTileId)!;

    const otherTiles: IMapTiles[] = data.addresses.map((address) => {
      const tmp =
        data.neighborsBlocks.find(
          (neighborBlock) =>
            address.block.x === neighborBlock.coordinate.x && address.block.y === neighborBlock.coordinate.y
        ) || data.targetBlock;

      return tmp.tiles.find((tile) => tile.id === address.tileId)!;
    });

    console.log(otherTiles);
    return { targetTile, otherTiles };
  }

  /**
   *
   */
  private findNeighborsBlockIds(coordinate: IMapCoordinate, tileId: number) {
    const row = Math.floor(tileId / 6);
    const col = tileId % 6;

    //return no neighbors
    if (row > 0 && row < 5 && col > 0 && col < 5) return [];

    //north west
    if (row === 0 && col === 0) {
      return [
        this.createCoordinate(coordinate.x, coordinate.y - 1),
        this.createCoordinate(coordinate.x - 1, coordinate.y),
      ];
    }

    //north east
    if (row === 0 && col === 5) {
      return [
        this.createCoordinate(coordinate.x, coordinate.y - 1),
        this.createCoordinate(coordinate.x + 1, coordinate.y - 1),
        this.createCoordinate(coordinate.x + 1, coordinate.y),
      ];
    }

    //south east
    if (row === 5 && col === 5) {
      return [
        this.createCoordinate(coordinate.x, coordinate.y + 1),
        this.createCoordinate(coordinate.x + 1, coordinate.y),
      ];
    }

    //south west
    if (row === 5 && col === 0) {
      return [
        this.createCoordinate(coordinate.x - 1, coordinate.y),
        this.createCoordinate(coordinate.x - 1, coordinate.y + 1),
        this.createCoordinate(coordinate.x, coordinate.y + 1),
      ];
    }

    //north
    if (row === 0) {
      return [this.createCoordinate(coordinate.x, coordinate.y - 1)];
    }

    //east
    if (col === 5) {
      return [this.createCoordinate(coordinate.x + 1, coordinate.y)];
    }

    //south
    if (row === 5) {
      return [this.createCoordinate(coordinate.x, coordinate.y + 1)];
    }

    //west
    if (col === 0) {
      return [this.createCoordinate(coordinate.x - 1, coordinate.y)];
    }

    return [];
  }

  /**
   *
   */
  private createCoordinate(x: number, y: number): IMapCoordinate {
    return { x, y };
  }

  private findNeighborsTileAddresses(coordinate: IMapCoordinate, tileId: number) {
    const row = Math.floor(tileId / 6);
    const col = tileId % 6;

    //helper
    const blockAt = (xOffset: number, yOffset: number, tileOffset: number) => ({
      block: this.createCoordinate(coordinate.x + xOffset, coordinate.y + yOffset),
      tileId: tileOffset,
    });

    if (row > 0 && row < 5 && col > 0 && col < 5) {
      return row % 2 === 0
        ? [
            blockAt(0, 0, tileId - 1),
            blockAt(0, 0, tileId - 6),
            blockAt(0, 0, tileId - 5),
            blockAt(0, 0, tileId + 1),
            blockAt(0, 0, tileId + 6),
            blockAt(0, 0, tileId + 7),
          ]
        : [
            blockAt(0, 0, tileId - 1),
            blockAt(0, 0, tileId - 7),
            blockAt(0, 0, tileId - 6),
            blockAt(0, 0, tileId + 1),
            blockAt(0, 0, tileId + 5),
            blockAt(0, 0, tileId + 6),
          ];
    }

    if (row === 0 && col === 0) {
      return [
        blockAt(-1, 0, 5),
        blockAt(0, -1, 30),
        blockAt(0, -1, 31),
        blockAt(0, 0, 1),
        blockAt(0, 0, 6),
        blockAt(0, 0, 7),
      ];
    }

    if (row === 0 && col === 5) {
      return [
        blockAt(0, 0, 4),
        blockAt(0, -1, 35),
        blockAt(1, -1, 30),
        blockAt(1, 0, 0),
        blockAt(0, 0, 11),
        blockAt(1, 0, 6),
      ];
    }

    if (row === 5 && col === 5) {
      return [
        blockAt(0, 0, 34),
        blockAt(0, 0, 28),
        blockAt(0, 0, 29),
        blockAt(1, 0, 30),
        blockAt(0, 1, 4),
        blockAt(0, 1, 5),
      ];
    }

    if (row === 5 && col === 0) {
      return [
        blockAt(-1, 0, 35),
        blockAt(-1, 0, 29),
        blockAt(0, 0, 24),
        blockAt(0, 0, 31),
        blockAt(0, 1, 0),
        blockAt(-1, 1, 5),
      ];
    }

    if (row === 0) {
      return [
        blockAt(0, 0, tileId - 1),
        blockAt(0, -1, tileId + 30),
        blockAt(0, -1, tileId + 31),
        blockAt(0, 0, tileId + 1),
        blockAt(0, 0, tileId + 7),
        blockAt(0, 0, tileId + 6),
      ];
    }

    if (col === 5) {
      return row % 2 === 0
        ? [
            blockAt(0, 0, tileId - 1),
            blockAt(0, 0, tileId - 6),
            blockAt(1, 0, tileId - 11),
            blockAt(1, 0, tileId - 5),
            blockAt(1, 0, tileId + 1),
            blockAt(0, 0, tileId + 6),
          ]
        : [
            blockAt(0, 0, tileId - 1),
            blockAt(0, 0, tileId - 7),
            blockAt(0, 0, tileId - 6),
            blockAt(1, 0, tileId - 5),
            blockAt(0, 0, tileId + 6),
            blockAt(0, 0, tileId + 5),
          ];
    }

    if (row === 5) {
      return [
        blockAt(0, 0, tileId - 1),
        blockAt(0, 0, tileId - 7),
        blockAt(0, 0, tileId - 6),
        blockAt(0, 0, tileId + 1),
        blockAt(0, -1, tileId - 30),
        blockAt(0, -1, tileId - 29),
      ];
    }

    if (col === 0) {
      return row % 2 === 0
        ? [
            blockAt(-1, 0, tileId + 5),
            blockAt(0, 0, tileId - 6),
            blockAt(0, 0, tileId - 5),
            blockAt(0, 0, tileId + 1),
            blockAt(0, 0, tileId + 6),
            blockAt(0, 0, tileId + 7),
          ]
        : [
            blockAt(-1, 0, tileId + 5),
            blockAt(-1, 0, tileId - 1),
            blockAt(0, 0, tileId - 6),
            blockAt(0, 0, tileId + 1),
            blockAt(0, 0, tileId + 5),
            blockAt(-1, 0, tileId + 11),
          ];
    }

    return [];
  }
}
