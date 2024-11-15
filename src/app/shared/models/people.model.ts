import { IPeopleType } from './config.model';

export type PeopleFixTypes =
  | 'unemployed'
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
  training: number;
  updatedAt: Date;
  peopleTypesId: number;
  villageId: number;
}

export interface IArmySelected {
  name: PeopleFixTypes;
  available: number;
  selected: number;
  disabled: boolean;
  peopleId?: number;
  peopleType?: IPeopleType;
}
