import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { StorageMap } from '@ngx-pwa/local-storage';
import { Observable, Subject, catchError, forkJoin, map, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class JwtService {
  /** used in auth inspector */
  //flag to track if refresh token request has already been sent
  public isRefreshTokenRequestSent: boolean = false;
  //subject to queue up requests while refresh token is being processed
  public refreshTokenSubject = new Subject<string | null>();

  constructor(
    private jwtHelper: JwtHelperService,
    private storage: StorageMap
  ) {}

  //check if the user is authenticated
  isAuthenticated(): Observable<boolean> {
    return this.getAccessToken().pipe(
      map((token) => {
        return token !== null && !this.jwtHelper.isTokenExpired(token);
      })
    );
  }

  //get the access token
  getAccessToken(): Observable<string | null> {
    return (this.storage.get('accessToken') as Observable<string | null>).pipe(
      catchError(() => {
        return of(null);
      })
    );
  }

  //get the access token
  getRefreshToken(): Observable<string | null> {
    return (this.storage.get('refreshToken') as Observable<string | null>).pipe(
      catchError(() => {
        return of(null);
      })
    );
  }

  //set the token in the local storage
  setToken(accessToken: string, refreshToken: string): Observable<void> {
    this.decodeToken(accessToken);
    return forkJoin([
      this.storage.set('accessToken', accessToken),
      this.storage.set('refreshToken', refreshToken),
    ]).pipe(map(() => {}));
  }

  decodeToken(token: string) {
    if (token) {
      const decodedToken = this.jwtHelper.decodeToken(token);
      this.storage.set('decodedToken', decodedToken).subscribe(() => {});
    }
  }

  //remove the token from the local storage
  removeToken(): void {
    this.storage.clear().subscribe(() => {});
  }
}
