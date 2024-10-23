import { Injectable, WritableSignal, signal } from '@angular/core';
import { HttpService } from './http.service';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';
import { IResponse } from '../models/response.model';
import { ICreateTrade, IResource, IResponseTrade } from '../models/resource.model';
import { ConfigService } from './config.service';
import { ICoin } from '../models/coin.model';
import { GeneralService } from './general.service';

@Injectable({
  providedIn: 'root',
})
export class ResourceService {
  private resTimeout: any;
  private readonly cacheExpirationInMinutes = 30;
  private coinCache?: ICoin;
  private resourceCache?: IResource[];
  private lastCoinFetchTimestamp?: number;
  private lastResourceFetchTimestamp?: number;
  coinSignal: WritableSignal<ICoin | undefined> = signal(undefined);
  woodSignal: WritableSignal<IResource | undefined> = signal(undefined);
  ironSignal: WritableSignal<IResource | undefined> = signal(undefined);
  stoneSignal: WritableSignal<IResource | undefined> = signal(undefined);
  foodSignal: WritableSignal<IResource | undefined> = signal(undefined);

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
    private generalService: GeneralService
  ) {}

  /**
   * Invalidate the cache
   */
  invalidateCache(): void {
    this.coinCache = undefined;
    this.lastCoinFetchTimestamp = undefined;
    this.resourceCache = undefined;
    this.lastResourceFetchTimestamp = undefined;
  }

  /**
   *
   * @returns
   */
  getResource(resourceTypesId: number): Observable<IResource | undefined> {
    return this.getResources().pipe(
      map((resources) => resources.find((resource) => resource.resourceTypesId === resourceTypesId)),
      catchError((error) => {
        console.error('Error getting resource:', error);
        return of(undefined);
      })
    );
  }

  /**
   *
   * @returns
   */
  getResources(firstCache: boolean = true): Observable<IResource[]> {
    //check if the cache is valid
    if (firstCache && this.resourceCache && this.lastResourceFetchTimestamp && this.isCacheValid('resources')) {
      return of(this.resourceCache);
    }

    //fetch the data from the backend
    return this.fetchResource().pipe(
      shareReplay(1) //cache the response for the next subscribers
    );
  }

  /**
   *
   * @returns
   */
  getCoins(firstCache: boolean = true): Observable<ICoin> {
    //check if the cache is valid
    if (firstCache && this.coinCache && this.lastCoinFetchTimestamp && this.isCacheValid('coin')) {
      return of(this.coinCache);
    }

    //fetch the data from the backend
    return this.fetchCoin().pipe(
      shareReplay(1) //cache the response for the next subscribers
    );
  }

  /**
   *
   * @returns
   */
  createTrade(trade: ICreateTrade): Observable<boolean> {
    return this.httpService.post('resource/trade', trade).pipe(
      map((response: IResponse<IResponseTrade>) => {
        if (!response.data) {
          return false;
        }
        let targetIndex = this.resourceCache?.findIndex((resource) => resource.id === response.data?.target.id);

        //assign data and generate signal
        if (response.data.coin) {
          this.coinCache = response.data.coin;
          this.lastCoinFetchTimestamp = Date.now();
          this.coinSignal.set(response.data.coin);
        }

        //reset timeout before get new resource
        clearTimeout(this.resTimeout);

        if (this.resourceCache && targetIndex !== undefined && targetIndex >= 0) {
          this.resourceCache[targetIndex] = response.data.target;
          switch (this.resourceCache[targetIndex].resourceTypesName) {
            case 'wood':
              this.woodSignal.set(this.resourceCache[targetIndex]);
              break;
            case 'iron':
              this.ironSignal.set(this.resourceCache[targetIndex]);
              break;
            case 'stone':
              this.stoneSignal.set(this.resourceCache[targetIndex]);
              break;
            case 'food':
              this.foodSignal.set(this.resourceCache[targetIndex]);
              break;
          }
        }

        //run timeout to update res amount each sec
        this.calcNewResourceAmounts();

        return true;
      }),
      catchError((error) => {
        console.error('Error creating trade:', error);
        return of(false);
      })
    );
  }

  /**
   * used to update coin from map dialog
   */
  internalSetNewCoin(coin: ICoin) {
    this.coinCache = coin;
    this.coinSignal.set(coin);
    this.lastCoinFetchTimestamp = Date.now();
  }

  /**
   *
   * @returns
   */
  claimCoins(): Observable<number> {
    return this.httpService.post('resource/coin/claim', undefined).pipe(
      map((response: IResponse<{ coin: ICoin | null; reward: number }>) => {
        if (!response.data || !response.data.coin) {
          return 0;
        }
        this.coinCache = response.data.coin;
        this.lastCoinFetchTimestamp = Date.now();
        this.coinSignal.set(response.data.coin);
        return Math.floor(response.data.reward * 1000) / 1000;
      })
    );
  }

  private fetchResource(): Observable<IResource[]> {
    //reset timeout before get new resource
    clearTimeout(this.resTimeout);
    return this.httpService.get('resource').pipe(
      map((response: IResponse<IResource[]>) => {
        this.resourceCache = response.data;
        this.lastResourceFetchTimestamp = Date.now();

        //signals
        response.data!.forEach((updatedResource) => {
          switch (updatedResource.resourceTypesName) {
            case 'wood':
              this.woodSignal.set(updatedResource);
              break;
            case 'iron':
              this.ironSignal.set(updatedResource);
              break;
            case 'stone':
              this.stoneSignal.set(updatedResource);
              break;
            case 'food':
              this.foodSignal.set(updatedResource);
              break;
            default:
              console.error('signal error', updatedResource);
          }
        });

        //run timeout to update res amount each sec
        this.calcNewResourceAmounts();

        return this.resourceCache!;
      })
    );
  }

  private fetchCoin(): Observable<ICoin> {
    return this.httpService.get('resource/coin').pipe(
      map((response: IResponse<ICoin>) => {
        this.coinCache = response.data;
        this.lastCoinFetchTimestamp = Date.now();
        this.coinSignal.set(response.data);

        return this.coinCache!;
      })
    );
  }

  private isCacheValid(type: 'coin' | 'resources'): boolean {
    let cacheExpirationTimestamp: number;
    if (type === 'coin') {
      cacheExpirationTimestamp = this.lastCoinFetchTimestamp! + this.cacheExpirationInMinutes * 60 * 1000;
    } else {
      cacheExpirationTimestamp = this.lastResourceFetchTimestamp! + this.cacheExpirationInMinutes * 60 * 1000;
    }

    return cacheExpirationTimestamp > Date.now();
  }

  private calcNewResourceAmounts() {
    clearTimeout(this.resTimeout);

    if (!this.resourceCache) {
      this.resTimeout = setTimeout(() => {
        this.calcNewResourceAmounts();
      }, 1000);
      return;
    }

    const ironIndex = this.resourceCache?.findIndex((x) => x.resourceTypesName === 'iron');
    if (ironIndex >= 0) {
      this.resourceCache[ironIndex].amount = this.generalService.calcResource(this.ironSignal());
      this.ironSignal.set(this.resourceCache[ironIndex]);
    }

    const foodIndex = this.resourceCache?.findIndex((x) => x.resourceTypesName === 'food');
    if (foodIndex >= 0) {
      this.resourceCache[foodIndex].amount = this.generalService.calcResource(this.foodSignal());
      this.foodSignal.set(this.resourceCache[foodIndex]);
    }

    const stoneIndex = this.resourceCache?.findIndex((x) => x.resourceTypesName === 'stone');
    if (stoneIndex >= 0) {
      this.resourceCache[stoneIndex].amount = this.generalService.calcResource(this.stoneSignal());
      this.stoneSignal.set(this.resourceCache[stoneIndex]);
    }

    const woodIndex = this.resourceCache?.findIndex((x) => x.resourceTypesName === 'wood');
    if (woodIndex >= 0) {
      this.resourceCache[woodIndex].amount = this.generalService.calcResource(this.woodSignal());
      this.woodSignal.set(this.resourceCache[woodIndex]);
    }

    this.resTimeout = setTimeout(() => {
      this.calcNewResourceAmounts();
    }, 1000);
  }
}
