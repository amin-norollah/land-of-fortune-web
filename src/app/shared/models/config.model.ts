export interface IConfigData {
  userPrefix: string[];
  resourceTypes: IResourceType[];
  peopleTypes: IPeopleType[];
  peopleReqs: IPeopleReq[];
  buildingTypes: IBuildingType[];
  buildingGifts: IBuildingGift[];
  buildingReqs: IBuildingReq[];
}

export interface IResourceType {
  id: number;
  name: string;
}

export interface IPeopleType {
  id: number;
  name: string;
  type: boolean;
  factor: number;
  attack: number;
  defense: number;
  speed: number;
  time: number;
  food: number;
}

export interface IPeopleReq {
  id: number;
  value: number;
  peopleTypesId: number;
  resourceTypesId: number;
}

export interface IBuildingType {
  id: number;
  name: string;
  factor: number;
  time: number;
}

export interface IBuildingGift {
  id: number;
  value: number;
  buildingTypesId: number;
  resourceTypesId?: number;
  peopleTypesId?: number;
}

export interface IBuildingReq {
  id: number;
  value: number;
  buildingTypesId: number;
  resourceTypesId?: number;
  peopleTypesId?: number;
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
}

export interface IResponsePeopleTypes {
  id: number;
  na: string;
  ty: boolean;
  fa: number;
  at: number;
  de: number;
  sp: number;
  ti: number;
  fo: number;
}

export interface IResponsePeopleReqs {
  id: number;
  val: number;
  pTId: number;
  rTId: number;
}

export interface IResponseBuildingTypes {
  id: number;
  na: string;
  fa: number;
  ti: number;
}

export interface IResponseBuildingGifts {
  id: number;
  va: number;
  bTId: number;
  rTId?: number;
  pTId?: number;
}

export interface IResponseBuildingReqs {
  id: number;
  va: number;
  bTId: number;
  rTId?: number;
  pTId?: number;
}
