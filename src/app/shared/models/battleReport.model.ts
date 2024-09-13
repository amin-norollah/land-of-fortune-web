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

export interface IBattleReportDetails {
  type: string;
  srcVillageId: number;
  desVillageId?: number;
  peopleInvolved: IPeopleInvolved[];

  result: BattleResultType;
  scores: IBattleScores;
  attacker: {
    coins: number;
    loots: ILootItem[];
    captives: ICapturedPerson[];
    dead: IDeadPerson[];
  };
  defender?: {
    captives: ICapturedPerson[];
    dead: IDeadPerson[];
  };
}

export type BattleResultType = 'captured' | 'destroyed' | 'raided' | 'failed';
