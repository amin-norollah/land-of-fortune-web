import { IBuildingsWithUpdateRequests } from './building.model';
import { IPeople } from './people.model';

export interface IVillageWithBuildingAndPeople {
  id: number;
  mapId: number;
  coordinate: string;
  tileId: number;
  title: string;
  capital: boolean;
  level: number;
  defense: number;
  traps: number;
  peopleRate: number;
  maxPeople: number;
  createdAt: Date;
  usersConfigId: number;
  buildings: IBuildingsWithUpdateRequests[];
  people: IPeople[];
}

export interface ICreateVillageAttack {
  agents: IVillageAttackPeople[];
  srcVillageId: number;
  destVillageId: number;
}

export interface IVillageAttackPeople {
  num: number;
  peopleId: number;
}

export interface IGetVillageAttacks {
  src: IVillageAttacksWithPeople[];
  dest: IVillageAttacks[];
}

export interface IVillageAttacks {
  id: number;
  time: Date;
  createAt: Date;
  claim: boolean;
  report: string;
  srcVillageId: number;
  destVillageId: number;
}

export interface IVillageAttacksWithPeople {
  id: number;
  time: Date;
  claim: boolean;
  report: string;
  srcVillageId: number;
  destVillageId: number;
  createAt: Date;
  villagePeopleAttack: IVillagePeopleAttacksWithPeople[];
}

export interface IVillagePeopleAttacksWithPeople {
  id: number;
  num: number;
  peopleId: number;
  villageAttackId: number;
  people: IPeople;
}
