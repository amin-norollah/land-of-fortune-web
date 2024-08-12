import { Injectable, WritableSignal, signal } from '@angular/core';
import { HttpService } from './http.service';
import { BehaviorSubject, Observable, catchError, forkJoin, map, of, shareReplay } from 'rxjs';
import { IResponse } from '../models/response.model';
import { ICreateTrade, IResource, IResponseTrade } from '../models/resource.model';
import { ConfigService } from './config.service';
import { IResourceType } from '../models/config.model';

@Injectable({
  providedIn: 'root',
})
export class ResourceService {
  private readonly cacheExpirationInMinutes = 30;
  private resourceCache?: IResource[];
  private lastFetchTimestamp?: number;
  coinSignal: WritableSignal<IResource | undefined> = signal(undefined);
  woodSignal: WritableSignal<IResource | undefined> = signal(undefined);
  ironSignal: WritableSignal<IResource | undefined> = signal(undefined);
  stoneSignal: WritableSignal<IResource | undefined> = signal(undefined);
  foodSignal: WritableSignal<IResource | undefined> = signal(undefined);

  constructor(private httpService: HttpService, private configService: ConfigService) {}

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
  getResources(): Observable<IResource[]> {
    //check if the cache is valid
    if (this.resourceCache && this.lastFetchTimestamp && this.isCacheValid()) {
      return of(this.resourceCache);
    }

    //fetch the kiosk info from the backend
    return this.fetchResource().pipe(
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
        let coin = this.resourceCache?.find((resource) => resource.resourceTypesName === 'coin');
        let target = this.resourceCache?.find((resource) => resource.id === response.data?.target.id);

        //assign data and generate signal
        if (coin) {
          coin = response.data.coin;
          this.coinSignal.set(coin);
        }
        if (target) {
          target = response.data.target;
          switch (target.resourceTypesName) {
            case 'coin':
              this.coinSignal.set(target);
              break;
            case 'wood':
              this.woodSignal.set(target);
              break;
            case 'iron':
              this.ironSignal.set(target);
              break;
            case 'stone':
              this.stoneSignal.set(target);
              break;
            case 'food':
              this.foodSignal.set(target);
              break;
          }
        }

        return true;
      }),
      catchError((error) => {
        console.error('Error creating trade:', error);
        return of(false);
      })
    );
  }

  /**
   *
   * @returns
   */
  claimCoins(): Observable<boolean> {
    return this.httpService.post('resource/coin/claim', undefined).pipe(
      map((response: IResponse<IResource>) => {
        if (!response.data) {
          return false;
        }
        let coin = this.resourceCache?.find(
          (resource) => resource.resourceTypesName === response.data?.resourceTypesName
        );
        if (coin) coin = response.data;

        //generate signal
        this.coinSignal.set(response.data);

        return true;
      }),
      catchError((error) => {
        console.error('Error creating trade:', error);
        return of(false);
      })
    );
  }

  private fetchResource(): Observable<IResource[]> {
    return this.httpService.get('resource').pipe(
      map((response: IResponse<IResource[]>) => {
        this.resourceCache = response.data;
        this.lastFetchTimestamp = Date.now();

        //signals
        response.data!.forEach((updatedResource) => {
          switch (updatedResource.resourceTypesName) {
            case 'coin':
              this.coinSignal.set(updatedResource);
              break;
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
              console.log('signal error', updatedResource);
          }
        });
        return this.resourceCache!;
      })
    );
  }

  private isCacheValid(): boolean {
    const cacheExpirationTimestamp = this.lastFetchTimestamp! + this.cacheExpirationInMinutes * 60 * 1000;
    return cacheExpirationTimestamp > Date.now();
  }
}
