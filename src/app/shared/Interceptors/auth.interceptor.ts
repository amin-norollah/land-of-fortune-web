import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { JwtService } from '../services/jwt.service';
import { Subject, catchError, switchMap, throwError, timer } from 'rxjs';
import { UserService } from '../services/user.service';
import { Router } from '@angular/router';

export const AuthInterceptor: HttpInterceptorFn = (req, next) => {
  const jwtService = inject(JwtService);
  const router = inject(Router);
  const userService = inject(UserService);

  function addToken(req: HttpRequest<any>, token: string): HttpRequest<any> {
    return req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  //check access token
  return jwtService.getAccessToken().pipe(
    switchMap((token) => {
      if (token) {
        return next(addToken(req, token));
      } else {
        return next(req);
      }
    }),
    //if failed, check to get new access token based on refresh token
    catchError((error) => {
      if (error instanceof HttpErrorResponse && error.status === 403) {
        if (!jwtService.isRefreshTokenRequestSent) {
          //set the flag to indicate refresh is in progress
          jwtService.isRefreshTokenRequestSent = true;
          //resetting the subject
          jwtService.refreshTokenSubject.next(null);

          //try to get a new access token
          return jwtService.getRefreshToken().pipe(
            switchMap((refreshToken) => {
              return userService.refreshToken(refreshToken).pipe(
                switchMap((newToken) => {
                  if (newToken) {
                    jwtService.setToken(newToken, refreshToken!).subscribe(() => {});
                    //retry the original request with the new token
                    const authReq = req.clone({
                      setHeaders: {
                        Authorization: `Bearer ${newToken}`,
                      },
                    });

                    jwtService.isRefreshTokenRequestSent = false;
                    jwtService.refreshTokenSubject.next(newToken);
                    return next(addToken(req, newToken));
                  } else {
                    //if the token refresh failed, redirect to the login page
                    router.navigate(['/login']);
                    return throwError(() => error);
                  }
                }),
                catchError(() => {
                  //if the token refresh failed, redirect to the login page
                  jwtService.isRefreshTokenRequestSent = false;
                  jwtService.refreshTokenSubject.error('Refresh token failed');
                  router.navigate(['/login']);
                  return throwError(() => error);
                })
              );
            })
          );
        } else {
          //if a refresh token request is already in progress, wait for it to complete
          return jwtService.refreshTokenSubject.pipe(
            switchMap((newToken) => {
              if (newToken) {
                return next(addToken(req, newToken));
              } else {
                return throwError(() => error);
              }
            })
          );
        }
      } else {
        return throwError(() => error);
      }
    })
  );
};
