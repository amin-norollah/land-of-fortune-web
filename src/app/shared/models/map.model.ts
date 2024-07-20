import { IResources } from './resource.model';

export type IMapItemType = 'land' | 'mountain' | 'forest' | 'sea' | 'village';

export interface IMapBlock{
  id: number;
  coordinate: IMapCoordinate;
  items: IMapItem[];
}

export interface IMapItem {
  id: number;
  image?: string;
  type: IMapItemType;
  neighbors: IMapItemType[];
  resources: IResources;
  seed: number;
  rotate: number;
}

export interface IMapCoordinate {
  lat: number;
  lng: number;
}
