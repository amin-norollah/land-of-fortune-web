import { Injectable } from '@angular/core';
import { HttpService } from './http.service';
import {
  IMapBlock,
  IMapBlockCompressed,
  IMapCoordinate,
  IMapItem,
  MapItemCode,
  MapItemType,
} from '../models/map.model';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MapService {
  constructor(private httpService: HttpService) {}

  getBlocks(coordinates: IMapCoordinate[]): Observable<IMapBlock[]> {
    return this.httpService.post(`maps`, coordinates).pipe(map((result) => this.uncompressed(result.data)));
  }

  private uncompressed(data: IMapBlockCompressed[]): IMapBlock[] {
    return data.map((block) => {
      const coordinate = block.c.split(',');
      return {
        id: block.id,
        coordinate: {
          x: +coordinate[0],
          y: +coordinate[1],
        },
        items: block.i.map((item) => {
          const coordinate = item.c.split(',');
          return {
            id: item.id,
            code: item.co,
            coordinate: {
              x: +coordinate[0],
              y: +coordinate[1],
            },
            type: this.findType(item.co),
            extra: item.e,
          } as IMapItem;
        }),
      } as IMapBlock;
    });
  }

  private findType(code: MapItemCode): MapItemType {
    switch (code.substring(0, 2)) {
      case 'fa':
        return 'forest';
      case 'la':
        return 'land';
      case 'mo':
        return 'mountain';
      case 'se':
        return 'sea';
      case 'vi':
        return 'village';
      default:
        return 'land';
    }
  }
}
