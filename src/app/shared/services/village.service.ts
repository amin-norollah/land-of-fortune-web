import { Injectable, WritableSignal, signal } from '@angular/core';
import { HttpService } from './http.service';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';
import { IResponse } from '../models/response.model';
import { ConfigService } from './config.service';
import {
  ICreateVillageAttack,
  IGetVillageAttacks,
  IVillageAttacks,
  IVillageWithBuildingAndPeople,
} from '../models/village.model';
import { IBuildingUpdate } from '../models/building.model';
import { IMapCoordinate } from '../models/map.model';
import { IUserConfig } from '../models/user.model';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root',
})
export class VillageService {
  private readonly cacheExpirationInMinutes = 10;
  private villageCache?: IVillageWithBuildingAndPeople[];
  private lastFetchTimestamp?: number;
  villageSignal: WritableSignal<IVillageWithBuildingAndPeople[] | undefined> = signal(undefined);

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
    private userService: UserService
  ) {}

  /**
   * Invalidate the cache
   */
  invalidateCache(): void {
    this.villageCache = undefined;
    this.lastFetchTimestamp = undefined;
  }

  /**
   *
   * @returns
   */
  getVillage(villageId: number): Observable<IVillageWithBuildingAndPeople | undefined> {
    return this.getVillages().pipe(
      map((villages) => villages.find((vil) => vil.id === villageId)),
      catchError((error) => {
        console.error('Error getting village:', error);
        return of(undefined);
      })
    );
  }

  /**
   *
   * @returns
   */
  getVillages(firstCache: boolean = true): Observable<IVillageWithBuildingAndPeople[]> {
    //check if the cache is valid
    if (firstCache && this.villageCache && this.lastFetchTimestamp && this.isCacheValid()) {
      return of(this.villageCache);
    }

    //fetch the data from the backend
    return this.fetchVillages().pipe(
      shareReplay(1) //cache the response for the next subscribers
    );
  }

  /**
   *
   */
  updateTitle(vilId: number, name: string): Observable<boolean> {
    return this.httpService
      .put(`village/${vilId}`, {
        name: name,
      })
      .pipe(
        map((response: IResponse<IVillageWithBuildingAndPeople>) => {
          const vil = this.villageCache?.find((vil) => vil.id === vilId);
          if (vil) {
            vil.title = name;
            return true;
          } else return false;
        }),
        catchError((error) => {
          console.error('Error updating village name:', error);
          return of(false);
        })
      );
  }

  /**
   *
   */
  useSettler(data: { title: string; mapId: number; coordinate: string; tileId: number }): Observable<boolean> {
    return this.httpService.post('villages/new', data).pipe(
      map((response: IResponse<IVillageWithBuildingAndPeople>) => {
        //add village to villages
        this.villageCache?.push(response.data!);
        this.villageSignal.set(this.villageCache);

        //update userConfig after level up
        this.userService.getUserConfig(false).subscribe(() => {});

        return true;
      }),
      catchError((error) => {
        console.error('Error updating village name:', error);
        return of(false);
      })
    );
  }

  /**
   *
   */
  getRandomVillageName() {
    return this.httpService.get('villages/random-name').pipe(
      map((response: IResponse<string>) => {
        return response.data!;
      }),
      catchError((error) => {
        console.error('Error updating village name:', error);
        return of('Village');
      })
    );
  }

  /**
   *
   */
  createAttack(attack: ICreateVillageAttack): Observable<IVillageAttacks | undefined> {
    return this.httpService.post('villages/attack', attack).pipe(
      map((response: IResponse<IVillageAttacks>) => response.data),
      catchError((error) => {
        console.error('Error creating village attack:', error);
        return of(undefined);
      })
    );
  }

  /**
   *
   */
  getAttacks(vilId: number): Observable<IGetVillageAttacks | undefined> {
    return this.httpService.get(`villages/${vilId}/attack`).pipe(
      map((response: IResponse<IGetVillageAttacks>) => response.data),
      catchError((error) => {
        console.error('Error get village attacks:', error);
        return of(undefined);
      })
    );
  }

  /**
   *
   */
  claimRewards(vilId: number, attackId: number): Observable<boolean> {
    return this.httpService.get(`villages/${vilId}/attack/${attackId}`).pipe(
      map((_) => true),
      catchError((error) => {
        console.error('Error claim village attack:', error);
        return of(false);
      })
    );
  }

  /**
   *
   */
  upgradeBuilding(vilId: number, buildingId: number): Observable<boolean> {
    return this.httpService.post('buildings', { vilId, buildingId }).pipe(
      map((response: IResponse<IBuildingUpdate>) => {
        //update village data with new building update
        const building = this.villageCache?.find((x) => x.id === vilId)?.buildings.find((x) => x.id === buildingId);
        if (building) building.buildingUpdate = response.data;

        return true;
      }),
      catchError((error) => {
        console.error('Error upgrade building:', error);
        return of(false);
      })
    );
  }

  /**
   *
   */
  claimBuildingGifts(vilId: number, buildingId: number): Observable<boolean> {
    return this.httpService.put(`buildings/${buildingId}?villageId=${vilId}`, null).pipe(
      map((_) => {
        this.villageCache = undefined; //invalid cache
        return true;
      }),
      catchError((error) => {
        console.error('Error upgrade building:', error);
        return of(false);
      })
    );
  }

  private fetchVillages(): Observable<IVillageWithBuildingAndPeople[]> {
    return this.httpService.get('villages').pipe(
      map((response: IResponse<IVillageWithBuildingAndPeople[]>) => {
        this.villageCache = response.data?.sort((a, b) => a.id - b.id);
        this.lastFetchTimestamp = Date.now();

        //signals
        this.villageSignal.set(undefined); //to reset
        setTimeout(() => {
          this.villageSignal.set(this.villageCache);
        }, 0);

        return this.villageCache!;
      })
    );
  }

  private isCacheValid(): boolean {
    const cacheExpirationTimestamp = this.lastFetchTimestamp! + this.cacheExpirationInMinutes * 60 * 1000;
    return cacheExpirationTimestamp > Date.now();
  }

  /**
   *
   */
  changePeopleInVillage(vilId: number, peopleTypeId: number, action: 'add' | 'sub', num: number) {
    const person = this.villageCache?.find((x) => x.id === vilId)?.people.find((x) => x.peopleTypesId === peopleTypeId);
    if (person) {
      person.amount = action === 'add' ? person.amount + num : person.amount - num;
    }
    this.villageSignal.set(undefined);
    setTimeout(() => {
      this.villageSignal.set(this.villageCache);
    }, 0);
  }
}
