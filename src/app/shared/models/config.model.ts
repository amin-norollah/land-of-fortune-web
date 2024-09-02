import { MapTileUpgradeTypes } from './map.model';

export type ConfigFixTypes =
  | 'coin'
  | 'resource'
  | 'people'
  | 'building'
  | 'defense'
  | 'traps'
  | 'happiness'
  | 'maxPeople'
  | 'maxResource';

export type PeopleFixTypes =
  | 'unemployed'
  | 'worker'
  | 'settler'
  | 'scout'
  | 'archer'
  | 'swordsman'
  | 'axe-man'
  | 'heavy axe-man'
  | 'cavalry'
  | 'heavy cavalry';

export interface IConfigData {
  userPrefix: string[];
  resourceTypes: IResourceType[];
  peopleTypes: IPeopleType[];
  peopleReqs: IPeopleReq[];
  buildingTypes: IBuildingType[];
  buildingGifts: IBuildingGift[];
  buildingReqs: IBuildingReq[];
  mapTileBenefits: IMapTileUpgradeBenefits[];
}

export interface IResourceType {
  id: number;
  name: string;
}

export interface IPeopleType {
  id: number;
  name: PeopleFixTypes;
  type: boolean;
  attack: number;
  defense: number;
  speed: number;
  time: number;
  food: number;
}

export interface IPeopleReq {
  id: number;
  value: number;
  type: ConfigFixTypes;
  peopleTypesId: number;
  resourceTypesId: number;
}

export interface IBuildingType {
  id: number;
  name: string;
  time: number;
}

export interface IBuildingGift {
  id: number;
  value: number;
  type: ConfigFixTypes;
  buildingTypesId: number;
  resourceTypesId?: number;
  peopleTypesId?: number;
}

export interface IBuildingReq {
  id: number;
  value: number;
  type: ConfigFixTypes;
  buildingTypesId: number;
  resourceTypesId?: number;
  peopleTypesId?: number;
}

export interface IMapTileUpgradeBenefits {
  id: number;
  name: MapTileUpgradeTypes;
  factor: number;
  min: number;
  price: number;
  time: number;
}

//RESPONSES
export interface IResponseConfigData {
  userPrefix: string[];
  resourceTypes: IResourceType[];
  peopleTypes: IResponsePeopleTypes[];
  peopleReqs: IResponsePeopleReqs[];
  buildingTypes: IResponseBuildingTypes[];
  buildingGifts: IResponseBuildingGifts[];
  buildingReqs: IResponseBuildingReqs[];
  mapTileBenefits: IResponseMapTileUpgradeBenefits[];
}

export interface IResponsePeopleTypes {
  id: number;
  na: string;
  ty: boolean;
  at: number;
  de: number;
  sp: number;
  ti: number;
  fo: number;
}

export interface IResponsePeopleReqs {
  id: number;
  val: number;
  typ: ConfigFixTypes;
  pTId: number;
  rTId: number;
}

export interface IResponseBuildingTypes {
  id: number;
  na: string;
  ti: number;
}

export interface IResponseBuildingGifts {
  id: number;
  va: number;
  typ: ConfigFixTypes;
  bTId: number;
  rTId?: number;
  pTId?: number;
}

export interface IResponseBuildingReqs {
  id: number;
  va: number;
  typ: ConfigFixTypes;
  bTId: number;
  rTId?: number;
  pTId?: number;
}

export interface IResponseMapTileUpgradeBenefits {
  id: number;
  na: string;
  fa: number;
  mi: number;
  pr: number;
  ti: number;
}
