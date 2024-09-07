import { Injectable, effect } from '@angular/core';
import { ICoin } from '../../models/coin.model';
import { IUserConfig } from '../../models/user.model';
import { ResourceService } from '../../services/resource.service';
import { UserService } from '../../services/user.service';
import { IVillageWithBuildingAndPeople } from '../../models/village.model';
import { VillageService } from '../../services/village.service';
import { ConfigService } from '../../services/config.service';
import { IMapTileUpgradeBenefits, IPeopleType, IResourceType } from '../../models/config.model';
import { MapNeighborsService } from '../../services/mapNeighbors.service';
import { IMapCoordinate, IMapExtraData, IMapNeighborsBlocks, IMapTiles, MapConquerTypes } from '../../models/map.model';
import { Observable, map } from 'rxjs';
import { IArmySelected } from '../../models/people.model';

@Injectable({
  providedIn: 'root',
})
export class MapDialogService {
  readonly tilePrice = 125;

  //signals
  peopleTypesSignal?: IPeopleType[];
  resourceTypesSignal?: IResourceType[];
  userConfigSignal?: IUserConfig;
  coinSignal?: ICoin;
  villagesSignal?: IVillageWithBuildingAndPeople[];
  mapBenefits: IMapTileUpgradeBenefits[] = [];

  constructor(
    private configService: ConfigService,
    private mapNeighborsService: MapNeighborsService,
    private resourceService: ResourceService,
    private userService: UserService,
    private vilService: VillageService
  ) {
    //effects
    effect(() => {
      this.peopleTypesSignal = this.configService.peopleTypesSignal();
      this.resourceTypesSignal = this.configService.resourceTypesSignal();
      this.coinSignal = this.resourceService.coinSignal();
      this.userConfigSignal = this.userService.configSignal();
      this.villagesSignal = this.vilService.villageSignal();
      this.mapBenefits = this.configService.mapTileBenefitsSignal();
    });
  }

  /**
   *
   */
  isNewLandClaimable(mapId: number, blockCo: IMapCoordinate, tileId: number): Observable<boolean> {
    return this.mapNeighborsService.findNeighborsBlocks(mapId, blockCo, tileId).pipe(
      map((data: IMapNeighborsBlocks) => {
        const extracted = this.mapNeighborsService.extractTiles(data, tileId);

        //check if user has at least conquered one tile in neighbors
        return extracted.otherTiles.some((tile) => tile.extra?.conquer?.userConfigId === this.userConfigSignal?.id);
      })
    );
  }

  getUpgradeBenefits(type: MapConquerTypes) {
    return this.mapBenefits.find((x) => x.name === type);
  }

  /**
   *
   */
  hasEnoughCoinForNewLand() {
    const price = this.calculateNewLandPrice();
    return price <= (this.coinSignal?.amount || 0);
  }

  /**
   *
   */
  hasEnoughCoinForDevelop(type: MapConquerTypes) {
    const developPrice = this.getUpgradeBenefits(type)?.price || 0;
    return developPrice <= (this.coinSignal?.amount || 0);
  }

  /**
   *
   */
  isSettlerAvailable() {
    const capital = this.villagesSignal?.find((x) => x.capital === true);
    if (capital) {
      const settlerType = this.peopleTypesSignal?.find((x) => x.name === 'settler');
      const settler = capital.people.find((x) => x.peopleTypesId === settlerType?.id);

      if (settler) return settler.amount > 0;
      else return false;
    } else return false;
  }

  /**
   *
   */
  getAvailableResources(extra: IMapExtraData | undefined) {
    if (!extra || !extra.resource || extra.resource.length === 0) {
      return [];
    }

    const develop = extra.conquer?.type ? this.getUpgradeBenefits(extra.conquer.type as MapConquerTypes) : undefined;

    //get resources type
    const output: any[] = [];
    for (const resource of extra.resource) {
      const type = this.resourceTypesSignal?.find((x) => x.id === resource.typeId);
      if (type) {
        output.push({
          name: type.name,
          value: resource.rate * (develop?.factor || 1),
        });
      }
    }
    return output;
  }

  /**
   *
   */
  calculateNewLandPrice(): number {
    if (this.userConfigSignal)
      return Math.floor(this.tilePrice + this.tilePrice * Math.pow(1.3, this.userConfigSignal.conquered - 1));
    else return 0;
  }

  /**
   *
   */
  calcBattleStates(
    tile: IMapTiles,
    army: IArmySelected[],
    srcAddress: {
      mapId: number;
      blockCo: IMapCoordinate;
    },
    desAddress: {
      mapId: number;
      blockCo: IMapCoordinate;
    }
  ) {
    const villageLevel = tile.extra?.village?.level || -1;

    const defense =
      villageLevel === -1
        ? (tile.extra?.properties?.filter((x) => x.userConfigId === tile.extra?.conquer?.userConfigId) || []).reduce(
            (acc, x) => acc + x.value,
            0
          )
        : villageLevel * 100 + Math.floor(Math.random() * villageLevel * 10);

    //calculate chance
    const attackStrength = army.map((x) => x.selected * (x.peopleType?.attack || 0)).reduce((acc, x) => acc + x, 0);
    const defenseStrength = army.map((x) => x.selected * (x.peopleType?.defense || 0)).reduce((acc, x) => acc + x, 0);
    const chance = Math.min(Math.floor((attackStrength / (defense + 50)) * 10000) / 100, 100);

    //calculate ambush
    const lossAmbush = this.calcLossByAmbush(defenseStrength, srcAddress, desAddress);

    //calculate battle
    const lossBattle = chance < 50 ? 100 - chance : 0;

    return { defense, chance, lossAmbush, lossBattle };
  }

  /**
   *
   */
  private calcLossByAmbush(
    defenseStrength: number,
    srcAddress: {
      mapId: number;
      blockCo: IMapCoordinate;
    },
    desAddress: {
      mapId: number;
      blockCo: IMapCoordinate;
    }
  ) {
    const distance = this.calcDistanceFactor(srcAddress, desAddress);
    const ambushFactor = this.calcAmbushFactor(defenseStrength);
    return distance > 1 ? Math.min(100, Math.floor(ambushFactor * (distance - 1) * 100)) : 0;
  }

  /**
   *
   */
  private calcAmbushFactor(defenseStrength: number) {
    return 1 / Math.pow(1.0008, defenseStrength);
  }

  /**
   *
   */
  private calcDistanceFactor(
    srcAddress: {
      mapId: number;
      blockCo: IMapCoordinate;
    },
    desAddress: {
      mapId: number;
      blockCo: IMapCoordinate;
    }
  ) {
    if (srcAddress.mapId !== desAddress.mapId) {
      return 10;
    }

    const diffX = Math.abs(srcAddress.blockCo.x - desAddress.blockCo.x);
    const diffY = Math.abs(srcAddress.blockCo.y - desAddress.blockCo.y);
    const diffMax = Math.max(diffX, diffY);

    return diffMax > 1 ? 0 : diffMax;
  }
}
