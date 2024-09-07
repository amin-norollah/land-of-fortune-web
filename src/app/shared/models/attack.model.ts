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
  mapId: number;
  coordinate: string;
  tileId: number;
  srcVillageId: number;
  destVillageId?: number;
  srcUserConfigId: number;
  desUserConfigId: number;
  villagePeopleAttack?: IAttackPeoplesWithPeople[];
}

export interface IAttackPeoplesWithPeople {
  id: number;
  num: number;
  peopleId: number;
  villageAttackId: number;
  people: IPeople;
}

export interface IBattleReports {
  id: number;
  claim: boolean;
  report: string;
  mapId: number;
  coordinate: string;
  tileId: number;
  srcUserConfigId: number;
  desUserConfigId: number;
}
