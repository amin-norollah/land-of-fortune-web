import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, switchMap, map, forkJoin, catchError, of } from 'rxjs';

export interface ICanvasImage {
  url: string;
  file: HTMLImageElement;
}

@Injectable({
  providedIn: 'root',
})
export class CanvasService {
  images: ICanvasImage[] = [];

  //map tile images prefetch list url
  //path to your manifest file
  private texturesManifestUrl = '/assets/textures/textures-manifest.json';

  //flag to track if images have been loaded
  private imagesLoaded = false;

  constructor(private http: HttpClient) {}

  /**
   * Prefetch all images from the textures manifest
   */
  preFetchImages(): Observable<ICanvasImage[]> {
    if (this.imagesLoaded) {
      //if images are already loaded, return them
      return of(this.images);
    }

    return this.http.get<string[]>(this.texturesManifestUrl).pipe(
      switchMap((imageFilenames: string[]) => {
        const imageUrlList = imageFilenames.map((filename) => `/assets/textures/${filename}`);
        const imageLoaders = imageUrlList.map((url) => this.loadImage(url).pipe(map((file) => ({ url, file }))));
        return forkJoin(imageLoaders);
      }),
      catchError((error) => {
        console.error('Failed to load textures manifest', error);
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

  ///////////////////////////
  //drawing part

  /**
   * draw rect with village title and level
   */
  drawVillageName(
    ctx: CanvasRenderingContext2D,
    rec: {
      x: number;
      y: number;
      width: number;
      height: number;
      radius: number;
    },
    text?: {
      level: string;
      title: string;
    }
  ) {
    ctx.fillStyle = '#ffffffa0';
    ctx.beginPath();
    ctx.moveTo(rec.x + rec.radius, rec.y);
    ctx.lineTo(rec.x + rec.width - rec.radius, rec.y);
    ctx.arcTo(rec.x + rec.width, rec.y, rec.x + rec.width, rec.y + rec.radius, rec.radius);
    ctx.lineTo(rec.x + rec.width, rec.y + rec.height - rec.radius);
    ctx.arcTo(rec.x + rec.width, rec.y + rec.height, rec.x + rec.width - rec.radius, rec.y + rec.height, rec.radius);
    ctx.lineTo(rec.x + rec.radius, rec.y + rec.height);
    ctx.arcTo(rec.x, rec.y + rec.height, rec.x, rec.y + rec.height - rec.radius, rec.radius);
    ctx.lineTo(rec.x, rec.y + rec.radius);
    ctx.arcTo(rec.x, rec.y, rec.x + rec.radius, rec.y, rec.radius);
    ctx.closePath();
    ctx.fill();

    // Add text
    if (text) {
      //village level
      ctx.font = `bold 12px 'Roboto', sans-serif, Helvetica`;
      ctx.fillStyle = '#000';
      const textWidth1 = ctx.measureText(text.level).width;
      const textX1 = rec.x + 10 - textWidth1 / 2;
      const textY1 = rec.y + rec.height / 2 + 4;
      ctx.fillText(text.level, textX1, textY1);

      //village title
      ctx.font = `bold 12px 'Roboto', sans-serif, Helvetica`;
      ctx.fillStyle = '#000';
      const textWidth2 = ctx.measureText(text.title).width;
      const textX2 = rec.x + rec.width / 2 + 8 - textWidth2 / 2;
      const textY2 = rec.y + rec.height / 2 + 4;
      ctx.fillText(text.title, textX2, textY2);
    }
  }

  /**
   * Draw rect for conquered tiles
   */
  drawConquerPolygon(
    ctx: CanvasRenderingContext2D,
    rec: {
      x: number;
      y: number;
      width: number;
      height: number;
      color: string;
      isGradient: boolean;
    }
  ) {
    // shadow
    ctx.shadowColor = 'rgb(0, 0, 0)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetX = -1;
    ctx.shadowOffsetY = 1;

    // gradient
    if (rec.isGradient) {
      const gradient = ctx.createLinearGradient(rec.x, rec.y, rec.x, rec.y + rec.height);

      gradient.addColorStop(0, '#00000000');
      gradient.addColorStop(0.25, '#00000000');
      gradient.addColorStop(0.35, rec.color);
      gradient.addColorStop(1, rec.color);

      ctx.fillStyle = gradient;
    } else {
      ctx.fillStyle = rec.color;
    }
    ctx.beginPath();

    //external hexagon path (outer border)
    ctx.moveTo(rec.x + rec.width / 2, rec.y); // Move to top center
    ctx.lineTo(rec.x, rec.y + rec.height * 0.25); // Top left
    ctx.lineTo(rec.x, rec.y + rec.height * 0.75); // Bottom left
    ctx.lineTo(rec.x + rec.width / 2, rec.y + rec.height); // Bottom center
    ctx.lineTo(rec.x + rec.width, rec.y + rec.height * 0.75); // Bottom right
    ctx.lineTo(rec.x + rec.width, rec.y + rec.height * 0.25); // Top right
    ctx.closePath(); //close the path for the outer hexagon

    //internal hexagon path (inner border)
    const innerXOffset = 4;
    const innerYOffset = 4;
    const innerWidth = rec.width - 2 * innerXOffset;
    const innerHeight = rec.height - 2 * innerYOffset;

    ctx.moveTo(rec.x + rec.width / 2, rec.y + innerYOffset); // Move to top center
    ctx.lineTo(rec.x + innerXOffset + innerWidth / 2, rec.y + innerYOffset); // Top right
    ctx.lineTo(rec.x + innerXOffset + innerWidth, rec.y + innerYOffset + innerHeight * 0.25); // Top right
    ctx.lineTo(rec.x + innerXOffset + innerWidth, rec.y + innerYOffset + innerHeight * 0.75); // Bottom right
    ctx.lineTo(rec.x + innerXOffset + innerWidth / 2, rec.y + innerYOffset + innerHeight); // Bottom center
    ctx.lineTo(rec.x + innerXOffset, rec.y + innerYOffset + innerHeight * 0.75); // Bottom left
    ctx.lineTo(rec.x + innerXOffset, rec.y + innerYOffset + innerHeight * 0.25); // Top left
    ctx.closePath(); //close the path for the inner hexagon

    ctx.fill(); //fill the inner hexagon with the specified color

    // Optionally reset the shadow properties after drawing if needed
    ctx.shadowColor = 'transparent';
  }
}
