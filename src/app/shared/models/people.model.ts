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

export interface IPeople {
  id: number;
  amount: number;
  block: number;
  rate: number;
  updatedAt: Date;
  peopleTypesId: number;
  villageId: number;
}
