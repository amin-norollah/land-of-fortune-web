import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { HttpClient, provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { AuthInterceptor } from './shared/Interceptors/auth.interceptor';
import { JWT_OPTIONS, JwtHelperService } from '@auth0/angular-jwt';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { Observable, forkJoin, map } from 'rxjs';

export function createTranslateLoader(http: HttpClient) {
  return new MultiTranslateHttpLoader(http, [
    { prefix: './assets/i18n/', suffix: '-general.json' },
    { prefix: './assets/i18n/', suffix: '-pages.json' },
    { prefix: './assets/i18n/', suffix: '-components.json' },
    { prefix: './assets/i18n/', suffix: '-info.json' },
  ]);
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withFetch()),
    provideAnimations(),
    { provide: JWT_OPTIONS, useValue: JWT_OPTIONS },
    JwtHelperService,
    provideHttpClient(withInterceptors([AuthInterceptor])),
    importProvidersFrom(
      TranslateModule.forRoot({
        loader: {
          provide: TranslateLoader,
          useFactory: createTranslateLoader,
          deps: [HttpClient],
        },
        isolate: false,
      })
    ),
  ],
};

/**
 * Custom TranslateLoader to load multiple translation files
 */
export class MultiTranslateHttpLoader implements TranslateLoader {
  constructor(
    private http: HttpClient,
    public resources: { prefix: string; suffix: string }[]
  ) {}

  /**
   * Load all translation files and merge them into a single object
   */
  public getTranslation(lang: string): Observable<any> {
    const requests = this.resources.map((config) => {
      const path = `${config.prefix}${lang}${config.suffix}`;
      return this.http.get(path);
    });

    return forkJoin(requests).pipe(
      map((response: any[]) => {
        return response.reduce((acc, res) => ({ ...acc, ...res }), {});
      })
    );
  }
}
