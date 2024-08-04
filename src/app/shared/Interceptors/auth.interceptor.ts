import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { JwtService } from '../services/jwt.service';
import { catchError, switchMap, throwError } from 'rxjs';
import { UserService } from '../services/user.service';
import { Router } from '@angular/router';

export const AuthInterceptor: HttpInterceptorFn = (req, next) => {
  const jwtService = inject(JwtService);
  const router = inject(Router);
  const userService = inject(UserService);

  //check access token
  return jwtService.getAccessToken().pipe(
    switchMap((token) => {
      if (token) {
        const authReq = req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
          },
        });
        return next(authReq);
      } else {
        return next(req);
      }
    }),
    //if failed, check to get new access token based on refresh token
    catchError((error) => {
      if (error instanceof HttpErrorResponse && error.status === 403) {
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
                  return next(authReq);
                } else {
                  //if the token refresh failed, redirect to the login page
                  router.navigate(['/login']);
                  return throwError(() => error);
                }
              }),
              catchError(() => {
                //if the token refresh failed, redirect to the login page
                router.navigate(['/login']);
                return throwError(() => error);
              })
            );
          })
        );
      } else {
        return throwError(() => error);
      }
    })
  );
};
