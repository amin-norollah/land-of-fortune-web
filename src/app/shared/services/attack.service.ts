import { Injectable, WritableSignal, signal } from '@angular/core';
import { HttpService } from './http.service';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';
import { IResponse } from '../models/response.model';
import { AttackType, IAttacks, IBattleReports, ICreateAttack } from '../models/attack.model';
import { ResourceService } from './resource.service';
import { VillageService } from './village.service';

@Injectable({
  providedIn: 'root',
})
export class AttackService {
  private readonly cacheExpirationInMinutes = 10;
  private attackCache?: IAttacks[];
  private historyReportCache?: IBattleReports[];
  private lastAttackFetchTimestamp?: number;
  private lastHistoryFetchTimestamp?: number; //3 times more time set in isHistoryCacheValid()

  attackSignal: WritableSignal<IAttacks[]> = signal([]);
  historyReportSignal: WritableSignal<IBattleReports[]> = signal([]);

  constructor(
    private httpService: HttpService,
    private resourceService: ResourceService,
    private vilService: VillageService
  ) {}

  /**
   * Invalidate the cache
   */
  invalidateCache(): void {
    this.attackCache = undefined;
    this.lastAttackFetchTimestamp = undefined;
    this.historyReportCache = undefined;
    this.lastHistoryFetchTimestamp = undefined;
  }

  /**
   *
   */
  createAttack(attack: ICreateAttack): Observable<boolean> {
    return this.httpService.post('attacks', attack).pipe(
      map((response: IResponse<IAttacks>) => {
        if (this.attackCache) {
          this.attackCache.push(response.data!);
          this.lastAttackFetchTimestamp = Date.now();

          //signal
          this.attackSignal.set(this.attackCache);
        }

        //update village people
        this.vilService.getVillages(false).subscribe(() => {});

        return true;
      }),
      catchError((error) => {
        console.error('Error creating attack:', error);
        return of(false);
      })
    );
  }

  /**
   *
   */
  getAttacks(firstCache: boolean = true): Observable<IAttacks[] | undefined> {
    //check if the cache is valid
    if (firstCache && this.attackCache && this.lastAttackFetchTimestamp && this.isAttackCacheValid()) {
      return of(this.attackCache);
    }

    //fetch the data from the backend
    return this.fetchAttacks().pipe(shareReplay(1));
  }

  /**
   *
   */
  getHistoryReports(firstCache: boolean = true): Observable<IBattleReports[] | undefined> {
    //check if the cache is valid
    if (firstCache && this.historyReportCache && this.lastHistoryFetchTimestamp && this.isHistoryCacheValid()) {
      return of(this.historyReportCache);
    }

    //fetch the data from the backend
    return this.fetchBattleReports().pipe(shareReplay(1));
  }

  /**
   *
   */
  claimRewards(reportId: number, type: AttackType): Observable<boolean> {
    return this.httpService.put(`attacks/claim/${reportId}`, undefined).pipe(
      map((_) => {
        //update coin
        this.resourceService.getCoins(false).subscribe(() => {});

        //update resources
        this.resourceService.getResources(false).subscribe(() => {});

        //update village
        if (type === 'raiding') {
          this.vilService.getVillages(false).subscribe(() => {});
        }

        return true;
      }),
      catchError((error) => {
        console.error('Error claim attack:', error);
        return of(false);
      })
    );
  }

  /**
   *
   */
  private fetchAttacks(): Observable<IAttacks[] | undefined> {
    return this.httpService.get('attacks').pipe(
      map((response: IResponse<IAttacks[]>) => {
        this.attackCache = response.data?.sort((a, b) => b.id - a.id);
        this.lastAttackFetchTimestamp = Date.now();

        //signal
        this.attackSignal.set(this.attackCache!);

        return response.data;
      })
    );
  }

  /**
   *
   */
  private fetchBattleReports(): Observable<IBattleReports[] | undefined> {
    return this.httpService.get('attacks/history').pipe(
      map((response: IResponse<IBattleReports[]>) => {
        this.historyReportCache = response.data?.sort((a, b) => b.id - a.id);
        this.lastHistoryFetchTimestamp = Date.now();

        //signal
        this.historyReportSignal.set(this.historyReportCache!);

        return response.data;
      })
    );
  }

  private isAttackCacheValid(): boolean {
    const cacheExpirationTimestamp = this.lastAttackFetchTimestamp! + this.cacheExpirationInMinutes * 60 * 1000;
    return cacheExpirationTimestamp > Date.now();
  }

  private isHistoryCacheValid(): boolean {
    const cacheExpirationTimestamp = this.lastHistoryFetchTimestamp! + this.cacheExpirationInMinutes * 3 * 60 * 1000;
    return cacheExpirationTimestamp > Date.now();
  }
}
