import { Injectable } from '@angular/core';
import { HttpService } from './http.service';
import { IMapBlock, IMapCoordinate, MapItemCode, MapItemType } from '../models/map.model';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MapService {
  constructor(private httpService: HttpService) {}

  getBlocks(coordinates: IMapCoordinate[]): Observable<IMapBlock[]> {
    return this.httpService.post(`maps`, coordinates).pipe(
      map((result) =>
        result.data.map((block: any) => {
          return {
            id: block.id,
            coordinate: block.coordinate,
            items: block.items.map((item: { id: number; code: MapItemCode; rotate: number }) => {
              return {
                id: item.id,
                code: item.code,
                type: this.findType(item.code),
                rotate: item.rotate,
              };
            }),
          };
        })
      )
    );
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
