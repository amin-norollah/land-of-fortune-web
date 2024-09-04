export interface ICoin {
  id: number;
  amount: number;
  rate: number;
  extra: number;
  updatedAt: Date;
  usersConfigId: number;
}
