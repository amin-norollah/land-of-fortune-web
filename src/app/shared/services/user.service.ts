import { Injectable, WritableSignal, signal } from '@angular/core';
import { HttpService } from './http.service';
import { Observable, catchError, map, of, shareReplay, switchMap, throwError } from 'rxjs';
import { ILoginToken, IRivalConfig, IUpdateUserConfig, IUserConfig } from '../models/user.model';
import { JwtService } from './jwt.service';
import { IResponse } from '../models/response.model';
import { IChanceMachine } from '../models/chanceMachine.model';
import { ResourceService } from './resource.service';
import { GeneralService } from './general.service';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly cacheExpirationInMinutes = 30;
  private userConfigCache?: IUserConfig;
  private lastFetchTimestamp?: number;
  configSignal: WritableSignal<IUserConfig | undefined> = signal(undefined);

  constructor(
    private httpService: HttpService,
    private jwtService: JwtService,
    private resourceService: ResourceService,
    private generalService: GeneralService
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
  loginUsingTelegram(telObj: any): Observable<string> {
    return this.httpService.post('auth/login/telegram', telObj).pipe(
      switchMap((response: IResponse<ILoginToken>) => {
        return this.jwtService
          .setToken(response.data!.accessToken, response.data!.refreshToken)
          .pipe(map(() => (response.data!.new ? 'new' : 'exist')));
      })
    );
  }

  /**
   * Logs the user in and returns the login token.
   */
  loginUsingGoogle(token: string): Observable<string> {
    return this.httpService.post('auth/login/google', { token }).pipe(
      switchMap((response: IResponse<ILoginToken>) => {
        return this.jwtService
          .setToken(response.data!.accessToken, response.data!.refreshToken)
          .pipe(map(() => (response.data!.new ? 'new' : 'exist')));
      })
    );
  }

  /**
   * Logs the user in and returns the login token.
   */
  createManually(email: string, password: string): Observable<string> {
    return this.httpService.post('auth/manual/signup', { email, password }).pipe(
      switchMap((response: IResponse<ILoginToken>) => {
        return this.jwtService
          .setToken(response.data!.accessToken, response.data!.refreshToken)
          .pipe(map(() => (response.data!.new ? 'new' : 'exist')));
      })
    );
  }

  /**
   * Logs the user in and returns the login token.
   */
  loginManually(email: string, password: string): Observable<void> {
    return this.httpService
      .post('auth/manual/login', { email, password })
      .pipe(
        switchMap((response: IResponse<ILoginToken>) =>
          this.jwtService.setToken(response.data!.accessToken, response.data!.refreshToken)
        )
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

    return this.httpService.post('auth/refresh', { refreshToken }).pipe(map((response) => response.data.accessToken));
  }

  /**
   * Refreshes the access token using the refresh token.
   * @param refreshToken - The refresh token.
   * @returns An Observable that emits the new access token.
   */
  createUserConfig(config: IUpdateUserConfig): Observable<void> {
    return this.httpService.post('users/config', config).pipe(
      map((response) => {
        this.userConfigCache = response.data;
        this.configSignal.set(response.data);
        this.lastFetchTimestamp = Date.now();

        //change language
        localStorage.setItem('def_lang', response.data.lang);
        this.generalService.langSignal.set(response.data.lang);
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
          this.userConfigCache = {
            ...response.data,
            sourceType: this.userConfigCache.sourceType,
            isPremium: this.userConfigCache.isPremium,
            email: this.userConfigCache.email,
            emailVerified: this.userConfigCache.emailVerified,
            hasPassword: this.userConfigCache.hasPassword,
          };
          this.configSignal.set(this.userConfigCache);

          //change language
          localStorage.setItem('def_lang', this.userConfigCache.lang);
          this.generalService.langSignal.set(this.userConfigCache.lang);
        }
      })
    );
  }

  /**
   * Refreshes the access token using the refresh token.
   * @param refreshToken - The refresh token.
   * @returns An Observable that emits the new access token.
   */
  updateUserAvatar(code: string): Observable<void> {
    return this.httpService
      .put('users/config/avatar', {
        code: code,
      })
      .pipe(
        map((response: IResponse<IUserConfig>) => {
          if (this.userConfigCache && response.data) {
            this.userConfigCache = {
              ...response.data,
              sourceType: this.userConfigCache.sourceType,
              isPremium: this.userConfigCache.isPremium,
              email: this.userConfigCache.email,
              emailVerified: this.userConfigCache.emailVerified,
              hasPassword: this.userConfigCache.hasPassword,
            };
            this.configSignal.set(this.userConfigCache);

            //update coin
            this.resourceService.getCoins(false).subscribe(() => {});
          }
        })
      );
  }

  /**
   *
   * @returns
   */
  getUserConfig(firstCache: boolean = true): Observable<IUserConfig> {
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
   *
   * @returns
   */
  clearNotification(): Observable<void> {
    return this.httpService.post('users/notification/reset', null).pipe(
      map((response: IResponse<Date>) => {
        if (response.data && this.userConfigCache && this.lastFetchTimestamp && this.isCacheValid()) {
          this.userConfigCache.notification = { count: 0, lastCheck: new Date(response.data) };
          this.lastFetchTimestamp = Date.now();
          this.configSignal.set(this.userConfigCache);
        }
      })
    );
  }

  /**
   *
   */
  tryChance(): Observable<IChanceMachine> {
    return this.httpService.get('users/chance').pipe(
      map((response: IResponse<IChanceMachine>) => {
        if (this.userConfigCache && response.data) {
          this.userConfigCache = {
            ...response.data.config,
            sourceType: this.userConfigCache.sourceType,
            isPremium: this.userConfigCache.isPremium,
            email: this.userConfigCache.email,
            emailVerified: this.userConfigCache.emailVerified,
            hasPassword: this.userConfigCache.hasPassword,
          };
          this.configSignal.set(this.userConfigCache);

          //set new coin
          this.resourceService.internalSetNewCoin(response.data.coin);
        }

        return response.data!;
      })
    );
  }

  /**
   * used to update coin from map dialog
   */
  internalSetNewUserConfig(config: IUserConfig) {
    if (this.userConfigCache) {
      this.userConfigCache = config;
      this.configSignal.set(config);
    }
  }

  /**
   *
   */
  rivalUserConfig(configId: number): Observable<IRivalConfig> {
    return this.httpService.get('users/config/rival/' + configId).pipe(
      map((response: IResponse<IRivalConfig>) => {
        return response.data!;
      })
    );
  }

  private fetchUserConfig(): Observable<IUserConfig> {
    return this.httpService.get('users/config').pipe(
      map((response) => {
        this.userConfigCache = response.data;
        this.configSignal.set(response.data);
        this.lastFetchTimestamp = Date.now();

        //change language
        localStorage.setItem('def_lang', response.data.lang);
        this.generalService.langSignal.set(response.data.lang);

        return response.data;
      })
    );
  }

  private isCacheValid(): boolean {
    const cacheExpirationTimestamp = this.lastFetchTimestamp! + this.cacheExpirationInMinutes * 60 * 1000;
    return cacheExpirationTimestamp > Date.now();
  }
}
