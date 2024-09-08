import { IPeopleType } from './config.model';

export type PeopleFixTypes =
  | 'unemployed'
  | 'worker'
  | 'settler'
  | 'scout'
  | 'archer'
  | 'swordsman'
  | 'axeman'
  | 'spearman'
  | 'cavalry'
  | 'heavy cavalry';

export interface IPeople {
  id: number;
  amount: number;
  block: number;
  updatedAt: Date;
  peopleTypesId: number;
  villageId: number;
}

export interface IPeopleWithQueues {
  id: number;
  amount: number;
  block: number;
  updatedAt: Date;
  peopleTypesId: number;
  villageId: number;
  queue?: IPeopleQueue;
}

export interface IPeopleQueue {
  num: number;
  createdAt: Date;
}

export interface IArmySelected {
  name: PeopleFixTypes;
  available: number;
  selected: number;
  disabled: boolean;
  peopleId?: number;
  peopleType?: IPeopleType;
}
