import { Injectable, WritableSignal, signal } from '@angular/core';
import { HttpService } from './http.service';
import {
  IInputMapBlocks,
  IMapBlockCompressed,
  IMapBlocks,
  IMapCoordinate,
  IMapTileUpgradeQueues,
  MapConquerTypes,
} from '../models/map.model';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';
import { MapProtobufService } from './protobuf/map-protobuf.service';
import { IResponse } from '../models/response.model';
import { ICoin } from '../models/coin.model';
import { ResourceService } from './resource.service';
import { IUserConfig } from '../models/user.model';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root',
})
export class MapService {
  private readonly cacheExpirationInMinutes = 30;
  private blocksCache: IMapBlocks[] = [];
  private lastBlocksFetchTimestamp?: number;
  private queuesCache: IMapTileUpgradeQueues[] = [];
  private lastQueuesFetchTimestamp?: number;

  mapReloadSignal: WritableSignal<boolean> = signal(false);

  constructor(
    private httpService: HttpService,
    private mapProtobufService: MapProtobufService,
    private resourceService: ResourceService,
    private userService: UserService
  ) {}

  /**
   * Invalidates the cached map blocks, clearing the stored blocks and the last fetch timestamp.
   */
  invalidateCache(): void {
    this.blocksCache = [];
    this.lastBlocksFetchTimestamp = undefined;
    this.queuesCache = [];
    this.lastQueuesFetchTimestamp = undefined;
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
   *
   */
  conquerNewLand(data: { mapId: number; blockCo: string; tileId: number }) {
    return this.httpService.post('maps/conquer', data).pipe(
      map((response: IResponse<{ coin: ICoin; block: IInputMapBlocks; userConfig: IUserConfig }>) => {
        //update target block
        const newBlock = {
          ...response.data!.block,
          coordinate: this.convertStringToMapCoordinate(response.data!.block.coordinate),
        };

        let target = this.blocksCache.find(
          (x) => x.coordinate.x === newBlock.coordinate.x && x.coordinate.y === newBlock.coordinate.y
        );

        if (target) {
          this.blocksCache = this.blocksCache.filter(
            (x) => x.coordinate.x !== newBlock.coordinate.x || x.coordinate.y !== newBlock.coordinate.y
          );
        }
        this.blocksCache.push(newBlock);

        //update coin in resource service with new amount
        this.resourceService.internalSetNewCoin(response.data!.coin);

        //send signal to fetch new resources
        this.resourceService.getResources(false).subscribe(() => {});

        //update user config in user service
        this.userService.internalSetNewUserConfig(response.data!.userConfig);

        return true;
      }),
      catchError((error) => {
        console.error('Error develop new tile:', error);
        return of(false);
      })
    );
  }

  /**
   * to update map blocks with upgrades and get all other queues
   * after this api needs to fetch map blocks again
   */
  getAndUpdateMapTileQueues() {
    //check if the cache is valid
    if (this.queuesCache && this.lastQueuesFetchTimestamp && this.isQueueCacheValid()) {
      return of(this.queuesCache);
    }

    //fetch the data from the backend
    return this.fetchMapTileUpgrades().pipe(shareReplay(1));
  }

  /**
   *
   */
  developLand(data: { mapId: number; blockCo: string; tileId: number; type: MapConquerTypes }) {
    return this.httpService.put('maps/develop', data).pipe(
      map((response: IResponse<IMapTileUpgradeQueues | null>) => {
        if (response.data) {
          //receive new queue and add to queueCache
          this.queuesCache.push(response.data);
        } else {
          //update target block with none in its conquer tile
          const coo = this.convertStringToMapCoordinate(data.blockCo);
          let target = this.blocksCache.find((x) => x.coordinate.x === coo.x && x.coordinate.y === coo.y);

          if (target) {
            const tile = target.tiles.find((x) => x.id === data.tileId);
            if (tile && tile.extra && tile.extra.conquer) {
              tile.extra.conquer.type = 'none';
            }
          }
        }
        return true;
      }),
      catchError((error) => {
        console.error('Error develop tile:', error);
        return of(false);
      })
    );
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
   * Fetches the map tile queues
   *
   */
  private fetchMapTileUpgrades(): Observable<IMapTileUpgradeQueues[]> {
    return this.httpService.get('maps/check-develop').pipe(
      map((response: IResponse<{ reload: boolean; queues: IMapTileUpgradeQueues[] }>) => {
        this.queuesCache = response.data!.queues;

        //if reload received, we should reload map page using signal
        this.mapReloadSignal.set(response.data!.reload);

        //send signal to fetch new resources
        if (response.data!.reload) {
          this.resourceService.getResources(false).subscribe(() => {});
        }

        return this.queuesCache;
      }),
      catchError((error) => {
        console.error('Error map tile queue:', error);
        return of([]);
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
  private isQueueCacheValid(): boolean {
    if (!this.lastQueuesFetchTimestamp) return false;

    const cacheExpirationTimestamp = this.lastQueuesFetchTimestamp + this.cacheExpirationInMinutes * 60 * 1000;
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

  private convertStringToMapCoordinate(coo: string) {
    const tmp = coo.split(',');
    return { x: +tmp[0], y: +tmp[1] } as IMapCoordinate;
  }
}
