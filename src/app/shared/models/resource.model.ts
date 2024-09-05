import { ICoin } from './coin.model';

export type ResourceFixTypes = 'wood' | 'stone' | 'iron' | 'food';

export interface IResource {
  id: number;
  amount: number;
  rate: number;
  maximum: number;
  price: number;
  updatedAt: Date;
  usersConfigId: number;
  resourceTypesId: number;
  resourceTypesName: string;
}

export interface ICreateTrade {
  type: string;
  resourceId: number;
  resourceTypeName: string;
  numBuckets: number;
}

export interface IResponseTrade {
  coin: ICoin;
  target: IResource;
}
