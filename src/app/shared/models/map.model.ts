import { IResource } from './resource.model';

export type MapItemType = 'land' | 'mountain' | 'forest' | 'sea' | 'village';
export type MapItemCode =
  | 'fa1'
  | 'fa2'
  | 'fa3'
  | 'fa4'
  | 'fa5'
  | 'la'
  | 'mo1'
  | 'mo2'
  | 'mo3'
  | 'se0'
  | 'se1'
  | 'se2'
  | 'se3'
  | 'se4'
  | 'se5'
  | 'se6'
  | 'vi';

export interface IMapBlock {
  id: number;
  coordinate: IMapCoordinate;
  position?: { x: number; y: number };
  items: IMapItem[];
}

export interface IMapItem {
  id: number;
  coordinate: IMapCoordinate;
  code: MapItemCode;
  type: MapItemType;
  resources?: IResource[];
  extra?: string;
}

export interface IMapCoordinate {
  x: number;
  y: number;
}

export interface IMapDirection {
  left: boolean;
  right: boolean;
  top: boolean;
  bottom: boolean;
}

export interface IMapBlockCompressed {
  id: number;
  c: string;
  i: {
    id: number;
    c: string;
    co: MapItemCode;
    e?: string;
  }[];
}
