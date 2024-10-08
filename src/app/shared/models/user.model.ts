export type UserPrefix = 'king' | 'queen' | 'monarch' | 'overlord';

export interface ILoginToken {
  new: boolean;
  accessToken: string;
  refreshToken: string;
}

export interface IUSerData {
  username: string;
  isPremium: boolean;
}

export interface IUserScores {
  rank: number;
  attack: number;
  defense: number;
}

export interface IUserConfig {
  id: number;
  prefix: UserPrefix;
  name: string;
  image: string;
  level: number;
  progress: number;
  lang: string;
  color: string;
  happiness: number;
  conquered: number;
  usersId: string;
}

export interface IDecodedToken {
  sub: string;
  username: string;
  configId: number;
  lang: string;
  iat: number;
  exp: number;
}

export interface IUpdateUserConfig {
  prefix?: UserPrefix;
  name?: string;
  image?: string;
  lang?: string;
  refCode?: string;
}
