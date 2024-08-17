export type PeopleFixTypes =
  | 'unemployed'
  | 'worker'
  | 'settler'
  | 'scout'
  | 'archer'
  | 'swordsman'
  | 'axe-man'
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
  queue: IPeopleQueue;
}

export interface IPeopleQueue {
  endAt: Date;
  updatedAt: Date;
  num: number;
}
