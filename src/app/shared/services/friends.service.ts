import { Injectable, WritableSignal, signal } from '@angular/core';
import { HttpService } from './http.service';
import { Observable, map, of, shareReplay } from 'rxjs';
import { IFriends } from '../models/friends.model';
import { IResponse } from '../models/response.model';

@Injectable({
  providedIn: 'root',
})
export class FriendsService {
  private readonly cacheExpirationInMinutes = 30;
  private friendsCache: IFriends[] = [];
  private lastFetchTimestamp?: number;

  friendsSignal: WritableSignal<IFriends[]> = signal([]);

  constructor(private httpService: HttpService) {}

  /**
   *
   * @returns
   */
  getFriends(firstCache: boolean = true): Observable<IFriends[]> {
    //check if the cache is valid
    if (firstCache && this.friendsCache && this.lastFetchTimestamp && this.isCacheValid()) {
      return of(this.friendsCache);
    }

    //fetch the data from the backend
    return this.fetchFriends().pipe(shareReplay(1));
  }

  private fetchFriends(): Observable<IFriends[]> {
    return this.httpService.get('configs/statics').pipe(
      map((response: IResponse<IFriends[]>) => {
        this.friendsCache = response.data || [];
        this.lastFetchTimestamp = Date.now();

        //signals
        this.friendsSignal.set(this.friendsCache);

        return this.friendsCache;
      })
    );
  }

  private isCacheValid(): boolean {
    const cacheExpirationTimestamp = this.lastFetchTimestamp! + this.cacheExpirationInMinutes * 60 * 1000;
    return cacheExpirationTimestamp > Date.now();
  }
}
