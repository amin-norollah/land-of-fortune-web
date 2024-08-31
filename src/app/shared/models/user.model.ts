export type UserPrefix = 'king' | 'queen' | 'monarch' | 'overlord';

export interface ILoginToken {
  new: boolean;
  accessToken: string;
  refreshToken: string;
}

export interface IUSerData {
  name: string;
  username: string;
  coordinate: string;
}

export interface IUserScores {
  rank: number;
  attack: number;
  defense: number;
}

export interface IUserConfig {
  id: number;
  prefix: UserPrefix;
  image: string;
  level: number;
  lang: string;
  color: string;
  happiness: number;
  conquered: number;
  usersId: string;
}

export interface IDecodedToken {
  sub: string;
  username: string;
  iat: number;
  exp: number;
}

export interface IUpdateUserConfig {
  prefix: UserPrefix;
  image: string;
  lang: string;
}
