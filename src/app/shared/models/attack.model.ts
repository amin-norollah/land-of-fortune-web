import { IBattleNewsDetails } from './battleNews';
import { IBattleReportDetails } from './battleReport.model';
import { IMapAddress } from './map.model';
import { IPeople } from './people.model';

export type AttackType = 'capture' | 'destroy' | 'raiding';

export interface ICreateAttack {
  agents: IAttackPeople[];
  type: AttackType;
  src: {
    villageId: number;
    address: IMapAddress;
    userConfigId: number;
  };
  des: {
    villageId?: number;
    address: IMapAddress;
    userConfigId: number;
  };
}

export interface IAttackPeople {
  num: number;
  peopleId: number;
}

export interface IAttacks {
  id: number;
  type: AttackType;
  finishedAt: Date;
  createAt: Date;
  members: string;
  srcVillageId: number;
  destVillageId?: number;
  srcUserConfigId: number;
  desUserConfigId: number;
  srcAddress: IMapAddress;
  desAddress: IMapAddress;
  attackPeople?: IAttackPeoplesWithPeople[];
}

export interface IAttackPeoplesWithPeople {
  id: number;
  num: number;
  peopleId: number;
  villageAttackId: number;
  createdAt: Date;
  people: IPeople;
}

export interface IReceivedBattleReports {
  id: number;
  mode: 'src' | 'des';
  claim: boolean;
  report: number[];
  members: string;
  srcUserConfigId: number;
  desUserConfigId: number;
}

export interface IBattleReports {
  id: number;
  mode: 'src' | 'des';
  claim: boolean;
  report: IBattleReportDetails;
  members: string;
  srcUserConfigId: number;
  desUserConfigId: number;
  createAt: Date;
}

export interface IBattleNews {
  time: Date;
  coordinate: string;
  report: IBattleNewsDetails;
}
