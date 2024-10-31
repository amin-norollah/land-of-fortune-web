export type UserPrefix = 'king' | 'queen' | 'monarch' | 'overlord';

export interface ILoginToken {
  new: boolean;
  accessToken: string;
  refreshToken: string;
}

export interface IUserConfig {
  id: number;
  username: string;
  isPremium: boolean;
  prefix: UserPrefix;
  name: string;
  image: string;
  level: number;
  progress: number;
  lang: string;
  color: string;
  happiness: number;
  conquered: number;
  lastTryChance?: Date;
  notification: {
    count: number;
    lastCheck: Date;
  };
  scores: { rank: number; attack: number; defense: number };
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

export interface IRivalConfig {
  image: string;
  prefix: string;
  name: string;
  level: string;
  scores: { rank: number; overall: number };
}
