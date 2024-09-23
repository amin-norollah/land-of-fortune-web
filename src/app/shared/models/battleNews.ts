export type BattleNewsType = 'ca' | 'ra-s' | 'ra-f' | 'ro-k' | 'ro-s' | 'ro-f';

export interface IUserProfile {
  prefix: string;
  image: string;
  name: string;
  village?: string;
}

export interface IBattleNewsDetails {
  profile: IUserProfile;
  messageType: BattleNewsType;
  messageData?: number;
}
