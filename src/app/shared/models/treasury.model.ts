export interface IBank {
  id: number;
  amount: number;
  max: number;
  usersConfigId: number;
}

export interface IManageBankDto {
  type: 'deposit' | 'withdrawal';
  complete: boolean;
  amount: number;
}
