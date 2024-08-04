import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { StorageMap } from '@ngx-pwa/local-storage';
import { Observable, catchError, forkJoin, map, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class JwtService {
  constructor(private jwtHelper: JwtHelperService, private storage: StorageMap) {}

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
