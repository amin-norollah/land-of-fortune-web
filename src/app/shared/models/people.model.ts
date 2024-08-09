export type PeopleFixTypes =
  | 'unemployed'
  | 'worker'
  | 'settler'
  | 'scout'
  | 'swordsman'
  | 'axe-man'
  | 'archer'
  | 'cavalry'
  | 'heavy cavalry';

export interface IPeople {
  id: number;
  amount: number;
  block: number;
  rate: number;
  updatedAt: Date;
  peopleTypesId: number;
  villageId: number;
}
