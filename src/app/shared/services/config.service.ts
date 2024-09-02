import { Injectable, WritableSignal, signal } from '@angular/core';
import { HttpService } from './http.service';
import { Observable, map, of, shareReplay } from 'rxjs';
import {
  IBuildingGift,
  IBuildingReq,
  IBuildingType,
  IConfigData,
  IMapTileUpgradeBenefits,
  IPeopleReq,
  IPeopleType,
  IResourceType,
  IResponseConfigData,
} from '../models/config.model';
import { IResponse } from '../models/response.model';
import { MapTileUpgradeTypes } from '../models/map.model';

export type ConfigTypes =
  | 'userPrefix'
  | 'resourceTypes'
  | 'peopleTypes'
  | 'peopleReqs'
  | 'buildingTypes'
  | 'buildingGifts'
  | 'buildingReqs';

@Injectable({
  providedIn: 'root',
})
export class ConfigService {
  private readonly cacheExpirationInMinutes = 30;
  private configCache: IConfigData | null = null;
  private lastFetchTimestamp: number | null = null;

  buildingTypesSignal: WritableSignal<IBuildingType[] | undefined> = signal(undefined);
  buildingReqsSignal: WritableSignal<IBuildingReq[] | undefined> = signal(undefined);
  buildingGiftsSignal: WritableSignal<IBuildingGift[] | undefined> = signal(undefined);
  peopleReqsSignal: WritableSignal<IPeopleReq[] | undefined> = signal(undefined);
  peopleTypesSignal: WritableSignal<IPeopleType[] | undefined> = signal(undefined);
  resourceTypesSignal: WritableSignal<IResourceType[] | undefined> = signal(undefined);
  mapTileBenefitsSignal: WritableSignal<IMapTileUpgradeBenefits[] | undefined> = signal(undefined);

  constructor(private httpService: HttpService) {}

  /**
   *
   * @returns
   */
  getConfig(type: ConfigTypes): Observable<any | undefined> {
    return this.getConfigs().pipe(
      map((configs: IConfigData) => {
        switch (type) {
          case 'userPrefix':
            return configs.userPrefix;
          case 'resourceTypes':
            return configs.resourceTypes;
          case 'peopleTypes':
            return configs.peopleTypes;
          case 'peopleReqs':
            return configs.peopleReqs;
          case 'buildingTypes':
            return configs.buildingTypes;
          case 'buildingGifts':
            return configs.buildingGifts;
          case 'buildingReqs':
            return configs.buildingReqs;
          default:
            return undefined;
        }
      })
    );
  }

  /**
   *
   * @returns
   */
  getConfigs(): Observable<IConfigData> {
    //check if the cache is valid
    if (this.configCache && this.lastFetchTimestamp && this.isCacheValid()) {
      return of(this.configCache);
    }

    //fetch the data from the backend
    return this.fetchConfig().pipe(
      shareReplay(1) //cache the response for the next subscribers
    );
  }

  private fetchConfig(): Observable<IConfigData> {
    return this.httpService.get('configs/statics').pipe(
      map((response: IResponse<IResponseConfigData>) => {
        this.configCache = {
          userPrefix: response.data!.userPrefix,
          resourceTypes: response.data!.resourceTypes,
          peopleTypes: response.data!.peopleTypes.map((data) => {
            return {
              id: data.id,
              name: data.na,
              type: data.ty,
              attack: data.at,
              defense: data.de,
              speed: data.sp,
              time: data.ti,
              food: data.fo,
            } as IPeopleType;
          }),
          peopleReqs: response.data!.peopleReqs.map((data) => {
            return {
              id: data.id,
              value: data.val,
              type: data.typ,
              peopleTypesId: data.pTId,
              resourceTypesId: data.rTId,
            } as IPeopleReq;
          }),
          buildingTypes: response.data!.buildingTypes.map((data) => {
            return {
              id: data.id,
              name: data.na,
              time: data.ti,
            } as IBuildingType;
          }),
          buildingGifts: response.data!.buildingGifts.map((data) => {
            return {
              id: data.id,
              value: data.va,
              type: data.typ,
              buildingTypesId: data.bTId,
              resourceTypesId: data.rTId,
              peopleTypesId: data.pTId,
            } as IBuildingGift;
          }),
          buildingReqs: response.data!.buildingReqs.map((data) => {
            return {
              id: data.id,
              value: data.va,
              type: data.typ,
              buildingTypesId: data.bTId,
              resourceTypesId: data.rTId,
              peopleTypesId: data.pTId,
            } as IBuildingReq;
          }),
          mapTileBenefits: response.data!.mapTileBenefits.map((data) => {
            return {
              id: data.id,
              name: data.na as MapTileUpgradeTypes,
              factor: data.fa,
              min: data.mi,
              price: data.pr,
              time: data.ti,
            } as IMapTileUpgradeBenefits;
          }),
        };
        this.lastFetchTimestamp = Date.now();

        //signals
        this.buildingTypesSignal.set(this.configCache.buildingTypes);
        this.buildingReqsSignal.set(this.configCache.buildingReqs);
        this.buildingGiftsSignal.set(this.configCache.buildingGifts);
        this.peopleTypesSignal.set(this.configCache.peopleTypes);
        this.peopleReqsSignal.set(this.configCache.peopleReqs);
        this.resourceTypesSignal.set(this.configCache.resourceTypes);
        this.mapTileBenefitsSignal.set(this.configCache.mapTileBenefits);

        return this.configCache;
      })
    );
  }

  private isCacheValid(): boolean {
    const cacheExpirationTimestamp = this.lastFetchTimestamp! + this.cacheExpirationInMinutes * 60 * 1000;
    return cacheExpirationTimestamp > Date.now();
  }
}
