import { Injectable, WritableSignal, signal } from '@angular/core';
import { HttpService } from './http.service';
import { Observable, catchError, map, of, shareReplay, switchMap, throwError } from 'rxjs';
import { ILoginToken, IUSerData, IUpdateUserConfig, IUserConfig, IUserScores } from '../models/user.model';
import { JwtService } from './jwt.service';
import { IResponse } from '../models/response.model';
import { TranslateService } from '@ngx-translate/core';

export interface IUserConfigResponse {
  user: IUSerData;
  config: IUserConfig;
  scores: IUserScores;
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly cacheExpirationInMinutes = 30;
  private userConfigCache?: IUserConfigResponse;
  private lastFetchTimestamp?: number;
  scoresSignal: WritableSignal<IUserScores | undefined> = signal(undefined);
  configSignal: WritableSignal<IUserConfig | undefined> = signal(undefined);
  userSignal: WritableSignal<IUSerData | undefined> = signal(undefined);

  constructor(
    private httpService: HttpService,
    private jwtService: JwtService,
    private translateService: TranslateService
  ) {}

  /**
   * Invalidate the cache
   */
  invalidateCache(): void {
    this.userConfigCache = undefined;
    this.lastFetchTimestamp = undefined;
  }

  /**
   * Logs the user in and returns the login token.
   * @param telObj - The login credentials object.
   * @returns An Observable that emits the login token.
   */
  login(telObj: any): Observable<string> {
    return this.httpService.post('auth/login', telObj).pipe(
      switchMap((response: IResponse<ILoginToken>) => {
        return this.jwtService
          .setToken(response.data!.accessToken, response.data!.refreshToken)
          .pipe(map(() => (response.data!.new ? 'new' : 'exist')));
      }),
      catchError((error: any) => {
        throw error;
      })
    );
  }

  /**
   * Refreshes the access token using the refresh token.
   * @param refreshToken - The refresh token.
   * @returns An Observable that emits the new access token.
   */
  refreshToken(refreshToken: string | null): Observable<string> {
    if (!refreshToken) {
      return throwError(() => new Error('Refresh token is null'));
    }

    return this.httpService.post('auth/refresh', { refreshToken }).pipe(
      map((response) => response.data.accessToken),
      catchError((error) => {
        throw error;
      })
    );
  }

  /**
   * Refreshes the access token using the refresh token.
   * @param refreshToken - The refresh token.
   * @returns An Observable that emits the new access token.
   */
  createUserConfig(config: IUpdateUserConfig): Observable<void> {
    return this.httpService.post('users/config', config).pipe(
      map((response) => {
        this.storeData(response.data);
      })
    );
  }

  /**
   * Refreshes the access token using the refresh token.
   * @param refreshToken - The refresh token.
   * @returns An Observable that emits the new access token.
   */
  updateUserConfig(config: IUpdateUserConfig): Observable<void> {
    return this.httpService.put('users/config', config).pipe(
      map((response: IResponse<IUserConfig>) => {
        if (this.userConfigCache && response.data) {
          this.userConfigCache.config = response.data;
          this.configSignal.set(response.data);

          //change language
          localStorage.setItem('def_lang', response.data.lang);
          this.translateService.use(response.data.lang);
        }
      })
    );
  }

  /**
   *
   * @returns
   */
  getUserConfig(firstCache: boolean = true): Observable<IUserConfigResponse> {
    //check if the cache is valid
    if (firstCache && this.userConfigCache && this.lastFetchTimestamp && this.isCacheValid()) {
      return of(this.userConfigCache);
    }

    //fetch the data from the backend
    return this.fetchUserConfig().pipe(
      shareReplay(1) //cache the response for the next subscribers
    );
  }

  /**
   * used to update coin from map dialog
   */
  internalSetNewUserConfig(config: IUserConfig) {
    if (this.userConfigCache) {
      this.userConfigCache.config = config;
      this.configSignal.set(config);
    }
  }

  private fetchUserConfig(): Observable<IUserConfigResponse> {
    return this.httpService.get('users/config').pipe(
      map((response) => {
        this.storeData(response.data);
        return response.data;
      })
    );
  }

  private storeData(data: any) {
    this.userConfigCache = data;
    this.scoresSignal.set(data.scores);
    this.configSignal.set(data.config);
    this.userSignal.set(data.user);
    this.lastFetchTimestamp = Date.now();

    //change language
    localStorage.setItem('def_lang', data.config.lang);
    this.translateService.use(data.config.lang);
  }

  private isCacheValid(): boolean {
    const cacheExpirationTimestamp = this.lastFetchTimestamp! + this.cacheExpirationInMinutes * 60 * 1000;
    return cacheExpirationTimestamp > Date.now();
  }
}
