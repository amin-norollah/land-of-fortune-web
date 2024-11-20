import { Injectable, WritableSignal, signal } from '@angular/core';
import { HttpService } from './http.service';
import { Observable, map, of, shareReplay } from 'rxjs';
import { IResponse } from '../models/response.model';
import { ResourceService } from './resource.service';
import { IBank, IManageBankDto } from '../models/treasury.model';

@Injectable({
  providedIn: 'root',
})
export class TreasuryService {
  private readonly cacheExpirationInMinutes = 30;
  private treasuryCache?: IBank;
  private lastFetchTimestamp?: number;

  treasurySignal: WritableSignal<IBank | undefined> = signal(undefined);

  constructor(
    private httpService: HttpService,
    private resourceService: ResourceService
  ) {}

  /**
   *
   * @returns
   */
  getTreasury(firstCache: boolean = true): Observable<IBank | undefined> {
    //check if the cache is valid
    if (firstCache && this.treasuryCache && this.lastFetchTimestamp && this.isCacheValid()) {
      return of(this.treasuryCache);
    }

    //fetch the data from the backend
    return this.fetchTreasury().pipe(shareReplay(1));
  }

  /**
   *
   * @returns
   */
  createTreasury(): Observable<IBank | undefined> {
    return this.httpService.post('resource/bank', null).pipe(
      map((response: IResponse<IBank>) => {
        this.treasuryCache = response.data;

        //signals
        this.treasurySignal.set(response.data);

        //reload coins
        this.resourceService.getCoins(false).subscribe(() => {});

        return response.data;
      })
    );
  }

  /**
   *
   * @returns
   */
  upgrade(): Observable<IBank | undefined> {
    return this.httpService.put('resource/bank/upgrade', null).pipe(
      map((response: IResponse<IBank>) => {
        this.treasuryCache = response.data;

        //signals
        this.treasurySignal.set(response.data);

        //reload coins
        this.resourceService.getCoins(false).subscribe(() => {});

        return response.data;
      })
    );
  }

  /**
   *
   * @returns
   */
  manage(data: IManageBankDto): Observable<IBank | undefined> {
    return this.httpService.put('resource/bank/manage', data).pipe(
      map((response: IResponse<IBank>) => {
        this.treasuryCache = response.data;

        //signals
        this.treasurySignal.set(response.data);

        //reload coins
        this.resourceService.getCoins(false).subscribe(() => {});

        return response.data;
      })
    );
  }

  private fetchTreasury(): Observable<IBank | undefined> {
    return this.httpService.get('resource/bank').pipe(
      map((response: IResponse<IBank>) => {
        this.treasuryCache = response.data;
        this.lastFetchTimestamp = Date.now();

        //signals
        this.treasurySignal.set(response.data);

        return response.data;
      })
    );
  }

  private isCacheValid(): boolean {
    const cacheExpirationTimestamp = this.lastFetchTimestamp! + this.cacheExpirationInMinutes * 60 * 1000;
    return cacheExpirationTimestamp > Date.now();
  }
}
