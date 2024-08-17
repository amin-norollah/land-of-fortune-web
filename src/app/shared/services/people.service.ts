import { Injectable } from '@angular/core';
import { HttpService } from './http.service';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';
import { IResponse } from '../models/response.model';
import { IPeopleQueue, IPeopleWithQueues } from '../models/people.model';
import { VillageService } from './village.service';

@Injectable({
  providedIn: 'root',
})
export class PeopleService {
  private readonly cacheExpirationInMinutes = 10;
  private peopleCache?: IPeopleWithQueues[];
  private settlerCache?: IPeopleWithQueues;
  private lastPeopleFetchTimestamp?: number;
  private lastSettlerFetchTimestamp?: number;

  constructor(
    private httpService: HttpService,
    private villageService: VillageService
  ) {}

  /**
   * Invalidate the cache
   */
  invalidateCache(): void {
    this.peopleCache = undefined;
    this.lastPeopleFetchTimestamp = undefined;
  }

  /**
   *
   * @returns
   */
  getPeopleWithQueues(vilId: number): Observable<IPeopleWithQueues[]> {
    //check if the cache is valid
    if (
      this.peopleCache &&
      this.lastPeopleFetchTimestamp &&
      this.isCacheValid('people') &&
      this.peopleCache.length > 0 &&
      this.peopleCache[0].villageId === vilId
    ) {
      return of(this.peopleCache);
    }

    //fetch the data from the backend
    return this.fetchPeople(vilId).pipe(shareReplay(1));
  }

  /**
   *
   * @returns
   */
  addNewPeople(body: {
    villageId: number;
    peopleId: number;
    peopleTypeId: number;
    num: number;
  }): Observable<IPeopleQueue | undefined> {
    return this.httpService.post('people', body).pipe(
      map((response: IResponse<IPeopleQueue>) => {
        const target = this.peopleCache?.find((x) => x.id === body.peopleId);
        if (target && response.data) {
          target.queue = response.data;
        }

        return response.data;
      }),
      catchError((error) => {
        console.error('Error add new people:', error);
        return of(undefined);
      })
    );
  }

  /**
   *
   * @returns
   */
  dismiss(body: { villageId: number; peopleId: number; num: number }): Observable<boolean> {
    return this.httpService.post('people/dismiss', body).pipe(
      map((_) => {
        //invalid people service cache
        this.invalidateCache();

        //invalid village cache
        this.villageService.invalidateCache();

        return true;
      }),
      catchError((error) => {
        console.error('Error dismiss unit:', error);
        return of(false);
      })
    );
  }

  /**
   *
   * @returns
   */
  getSettlerWithQueues(vilId: number): Observable<IPeopleWithQueues> {
    //check if the cache is valid
    if (
      this.settlerCache &&
      this.lastSettlerFetchTimestamp &&
      this.isCacheValid('settler') &&
      this.settlerCache.villageId === vilId
    ) {
      return of(this.settlerCache);
    }

    //fetch the data from the backend
    return this.fetchSettler(vilId).pipe(shareReplay(1));
  }

  /**
   *
   * @returns
   */
  addNewSettler(body: {
    villageId: number;
    peopleId: number;
    peopleTypeId: number;
    num: number;
  }): Observable<IPeopleQueue | undefined> {
    return this.httpService.post('people/settler', body).pipe(
      map((response: IResponse<IPeopleQueue>) => {
        const target = this.peopleCache?.find((x) => x.id === body.peopleId);
        if (target && response.data) target.queue = response.data;
        return response.data;
      }),
      catchError((error) => {
        console.error('Error add new settler:', error);
        return of(undefined);
      })
    );
  }

  private fetchPeople(vilId: number): Observable<IPeopleWithQueues[]> {
    return this.httpService.get(`people?villageId=${vilId}`).pipe(
      map((response: IResponse<IPeopleWithQueues[]>) => {
        this.peopleCache = response.data;
        this.lastPeopleFetchTimestamp = Date.now();

        return response.data || [];
      })
    );
  }

  private fetchSettler(vilId: number): Observable<IPeopleWithQueues> {
    return this.httpService.get(`people/settler?villageId=${vilId}`).pipe(
      map((response: IResponse<IPeopleWithQueues>) => {
        this.settlerCache = response.data;
        this.lastSettlerFetchTimestamp = Date.now();

        return response.data!;
      })
    );
  }

  private isCacheValid(type: 'people' | 'settler'): boolean {
    let cacheExpirationTimestamp: number;
    if (type === 'settler') {
      cacheExpirationTimestamp = this.lastSettlerFetchTimestamp! + this.cacheExpirationInMinutes * 60 * 1000;
    } else {
      cacheExpirationTimestamp = this.lastPeopleFetchTimestamp! + this.cacheExpirationInMinutes * 60 * 1000;
    }

    return cacheExpirationTimestamp > Date.now();
  }
}
