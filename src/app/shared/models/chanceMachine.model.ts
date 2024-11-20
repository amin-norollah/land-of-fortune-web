import { ICoin } from './coin.model';
import { IUserConfig } from './user.model';

export interface IChanceMachine {
  chances: number[];
  selectedId: number;
  rewards: number;
  config: IUserConfig;
  coin: ICoin;
}
