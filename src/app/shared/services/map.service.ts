import { Injectable } from '@angular/core';
import { HttpService } from './http.service';
import { IMapBlockCompressed, IMapBlocks, IMapCoordinate } from '../models/map.model';
import { Observable, map, of } from 'rxjs';
import { MapProtobufService } from './protobuf/map-protobuf.service';
import { IResponse } from '../models/response.model';

@Injectable({
  providedIn: 'root',
})
export class MapService {
  private readonly cacheExpirationInMinutes = 30;
  private blocksCache: IMapBlocks[] = [];
  private lastBlocksFetchTimestamp?: number;

  constructor(
    private httpService: HttpService,
    private mapProtobufService: MapProtobufService
  ) {}

  /**
   * Invalidates the cached map blocks, clearing the stored blocks and the last fetch timestamp.
   */
  invalidateCache(): void {
    this.blocksCache = [];
    this.lastBlocksFetchTimestamp = undefined;
  }

  /**
   * Retrieves the map blocks for the specified coordinates. If the cache is valid, it attempts to return the blocks from the cache.
   * Otherwise, it fetches the missing blocks from the backend.
   */
  getBlocks(mapId: number, coordinates: IMapCoordinate[], firstCache: boolean = true): Observable<IMapBlocks[]> {
    if (firstCache && this.isCacheValid()) {
      const { cachedBlocks, missingCoordinates } = this.extractFromCache(mapId, coordinates);
      if (missingCoordinates.length === 0) {
        return of(cachedBlocks);
      } else {
        return this.fetchNewBlocks(mapId, missingCoordinates).pipe(
          map((fetchedBlocks) => {
            const combinedBlocks = [...cachedBlocks, ...fetchedBlocks];
            this.updateCache(fetchedBlocks);
            return combinedBlocks;
          })
        );
      }
    } else {
      return this.fetchNewBlocks(mapId, coordinates).pipe(
        map((fetchedBlocks) => {
          this.updateCache(fetchedBlocks);
          return fetchedBlocks;
        })
      );
    }
  }

  /**
   * Extracts the blocks for the given coordinates from the cache. Identifies which coordinates are missing from the cache.
   *
   */
  private extractFromCache(
    mapId: number,
    coordinates: IMapCoordinate[]
  ): {
    cachedBlocks: IMapBlocks[];
    missingCoordinates: IMapCoordinate[];
  } {
    const cachedBlocks: IMapBlocks[] = [];
    const missingCoordinates: IMapCoordinate[] = [];

    for (const coord of coordinates) {
      const cachedBlock = this.blocksCache.find(
        (block) => block.mapId === mapId && block.coordinate.x === coord.x && block.coordinate.y === coord.y
      );
      if (cachedBlock) {
        cachedBlocks.push(cachedBlock);
      } else {
        missingCoordinates.push(coord);
      }
    }

    return { cachedBlocks, missingCoordinates };
  }

  /**
   * Fetches the missing map blocks from the backend based on the given coordinates.
   *
   */
  private fetchNewBlocks(mapId: number, coordinates: IMapCoordinate[]): Observable<IMapBlocks[]> {
    return this.httpService
      .post('maps', {
        mapId: mapId,
        coordinates: coordinates.map((co) => `${co.x},${co.y}`),
      })
      .pipe(
        map((response: IResponse<IMapBlockCompressed[]>) => {
          if (!response.data) return [];

          const decodedBlocks = this.uncompressed(mapId, response.data);
          return decodedBlocks;
        })
      );
  }

  /**
   * Updates the cache with the newly fetched map blocks and resets the cache expiration timer.
   *
   */
  private updateCache(newBlocks: IMapBlocks[]): void {
    this.blocksCache.push(...newBlocks);
    this.lastBlocksFetchTimestamp = Date.now();
  }

  /**
   * Checks if the cache is still valid based on the cache expiration time.
   *
   */
  private isCacheValid(): boolean {
    if (!this.lastBlocksFetchTimestamp) return false;

    const cacheExpirationTimestamp = this.lastBlocksFetchTimestamp + this.cacheExpirationInMinutes * 60 * 1000;
    return cacheExpirationTimestamp > Date.now();
  }

  /**
   * Decompresses and decodes the map blocks received from the backend.
   *
   */
  private uncompressed(mapId: number, data: IMapBlockCompressed[]): IMapBlocks[] {
    return data.map((block) => {
      const coordinate = block.c.split(',');
      return {
        mapId: mapId,
        coordinate: {
          x: +coordinate[0],
          y: +coordinate[1],
        },
        tiles: this.mapProtobufService.decode(block.t),
      } as IMapBlocks;
    });
  }
}
