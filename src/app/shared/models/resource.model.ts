import { ICoin } from './coin.model';

export type ResourceFixTypes = 'wood' | 'stone' | 'iron' | 'food';

export interface IResource {
  id: number;
  amount: number;
  rate: number;
  maximum: number;
  price: number;
  updatedAt: Date;
  resourceTypesId: number;
  resourceTypesName: string;
  consumption?: number;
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
