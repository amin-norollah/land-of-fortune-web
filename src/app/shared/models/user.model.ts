export type UserPrefix = 'king' | 'queen' | 'monarch' | 'overlord';

export interface IUser {
  id: number;
  name: string;
  image: string;
  prefix: UserPrefix;
  telegramId: string;
  username: string;
  coordinate: string;
  rank: number;
  level: number;
  scores: IUserScores;
}

export interface IUserScores {
  total: number;
  attack: number;
  defense: number;
}
