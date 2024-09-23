import { IMapAddress } from './map.model';

export type BattleResultType = 'captured' | 'destroyed' | 'raided' | 'failed';

export interface IBattleScores {
  attack: number;
  defense: number;
}

export interface ILootItem {
  amount: number;
  resourceTypesId: number;
}

export interface ICapturedPerson {
  num: number;
  peopleTypeId: number;
}

export interface IDeadPerson {
  num: number;
  peopleTypeId: number;
}

export interface IPeopleInvolved {
  num: number;
  peopleId: number;
  peopleTypeId: number;
}

export interface IAttacker {
  coins: number;
  loots: ILootItem[];
  captives: ICapturedPerson[];
  dead: IDeadPerson[];
}

export interface IDefender {
  captives: ICapturedPerson[];
  dead: IDeadPerson[];
}

export interface IBattleReportDetails {
  type: string;
  srcVillageId: number;
  desVillageId?: number;
  srcAddress: IMapAddress;
  desAddress: IMapAddress;
  peopleInvolved: IPeopleInvolved[];

  result: BattleResultType;
  scores: IBattleScores;
  attacker: IAttacker;
  defender?: IDefender;
}
