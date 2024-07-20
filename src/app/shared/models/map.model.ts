import { IResources } from './resource.model';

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
  | 'vi-l1'
  | 'vi-l2'
  | 'vi-l3-1'
  | 'vi-l3-2'
  | 'vi-l4';

export interface IMapBlock {
  id: number;
  coordinate: IMapCoordinate;
  position?: { x: number; y: number };
  items: IMapItem[];
}

export interface IMapItem {
  id: number;
  coordinate?: IMapCoordinate;
  code: MapItemCode;
  type: MapItemType;
  resources?: IResources;
  rotate: number;
}

export interface IMapCoordinate {
  x: number;
  y: number;
}



export interface IMapDirection{
  
  left: boolean;
  right: boolean;
  top: boolean;
  bottom: boolean;

}