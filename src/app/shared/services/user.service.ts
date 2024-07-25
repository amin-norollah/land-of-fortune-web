import { Injectable } from '@angular/core';
import { HttpService } from './http.service';
import { Observable, map, of, shareReplay } from 'rxjs';
import { IUser } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly cacheExpirationInMinutes = 30;
  private userCache: IUser | null = null;
  private lastFetchTimestamp: number | null = null;

  constructor(private httpService: HttpService) {}

  getUser(): Observable<IUser> {
    //check if the cache is valid
    if (this.userCache && this.lastFetchTimestamp && this.isCacheValid()) {
      return of(this.userCache);
    }

    //fetch the kiosk info from the backend
    return this.fetchUser().pipe(
      shareReplay(1) //cache the response for the next subscribers
    );
  }

  private fetchUser(): Observable<IUser> {
    return this.httpService.get(`user`).pipe(
      map((response) => {
        this.userCache = response.data;
        this.lastFetchTimestamp = Date.now();
        return response.data;
      })
    );
  }

  private isCacheValid(): boolean {
    const cacheExpirationTimestamp = this.lastFetchTimestamp! + this.cacheExpirationInMinutes * 60 * 1000;
    return cacheExpirationTimestamp > Date.now();
  }
}
