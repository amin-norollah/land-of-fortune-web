import { Injectable } from '@angular/core';
import { HttpService } from './http.service';
import { Observable, catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { VillageService } from './village.service';
import { ResourceService } from './resource.service';

@Injectable({
  providedIn: 'root',
})
export class PeopleService {
  constructor(
    private httpService: HttpService,
    private villageService: VillageService,
    private resourceService: ResourceService
  ) {}

  /**
   *
   * @returns
   */
  addNewUnits(body: { villageId: number; peopleId: number; peopleTypeId: number; num: number }): Observable<void> {
    return this.httpService.post('people', body).pipe(
      switchMap(() =>
        forkJoin([
          this.villageService.getVillages(false),
          this.resourceService.getResources(false),
          this.resourceService.getCoins(false),
        ])
      ),
      map(() => void 0) //ensures the observable returns void
    );
  }

  /**
   *
   * @returns
   */
  addNewSettler(body: { villageId: number; peopleId: number }): Observable<void> {
    return this.httpService.post('people/settler', body).pipe(
      switchMap(() =>
        forkJoin([
          this.villageService.getVillages(false),
          this.resourceService.getResources(false),
          this.resourceService.getCoins(false),
        ])
      ),
      map(() => void 0) //ensures the observable returns void
    );
  }

  /**
   *
   * @returns
   */
  buySettler(vilId: number): Observable<void> {
    return this.httpService.put('people/settler/complete/' + vilId, null).pipe(
      switchMap(() => forkJoin([this.villageService.getVillages(false), this.resourceService.getCoins(false)])),
      map(() => void 0) //ensures the observable returns void
    );
  }

  /**
   *
   * @returns
   */
  dismiss(body: { villageId: number; peopleId: number; num: number }): Observable<boolean> {
    return this.httpService.post('people/dismiss', body).pipe(
      switchMap(() =>
        forkJoin([
          this.villageService.getVillages(false),
          this.resourceService.getResources(false),
          this.resourceService.getCoins(false),
        ])
      ),
      map((_) => {
        return true;
      })
    );
  }
}
