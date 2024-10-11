import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, switchMap, map, forkJoin, catchError, of } from 'rxjs';

export interface ILoadedImage {
  url: string;
  file: HTMLImageElement;
}

@Injectable({
  providedIn: 'root',
})
export class ImageLoaderService {
  images: ILoadedImage[] = [];

  //map tile images prefetch list url
  //path to your manifest file
  private imageManifestUrl = '/assets/login-manifest.json';

  //flag to track if images have been loaded
  private imagesLoaded = false;

  constructor(private http: HttpClient) {}

  /**
   * Prefetch all images from the textures manifest
   */
  preFetchImages(): Observable<ILoadedImage[]> {
    if (this.imagesLoaded) {
      //if images are already loaded, return them
      return of(this.images);
    }

    return this.http.get<string[]>(this.imageManifestUrl).pipe(
      switchMap((imageFilePaths: string[]) => {
        const imageUrlList = imageFilePaths.map((filePath) => `/assets/${filePath}`);
        const imageLoaders = imageUrlList.map((url) => this.loadImage(url).pipe(map((file) => ({ url, file }))));
        return forkJoin(imageLoaders);
      }),
      catchError((error) => {
        console.error('Failed to load login manifest', error);
        return of([]); //return an empty array in case of error
      }),
      map((images) => {
        this.images = images;
        this.imagesLoaded = true;
        return this.images;
      })
    );
  }

  /**
   *
   * @param url
   * @returns
   */
  getImage(url: string): HTMLImageElement | undefined {
    return this.images.find((x) => x.url === url)?.file;
  }

  /**
   *
   * @param src
   * @returns
   */
  private loadImage(src: string): Observable<HTMLImageElement> {
    return new Observable<HTMLImageElement>((observer) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        observer.next(img);
        observer.complete();
      };
      img.onerror = (err) => {
        observer.error(err);
      };
    });
  }
}
