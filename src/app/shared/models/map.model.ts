import { IResource } from './resource.model';

export type MapItemType = 'land' | 'mountain' | 'forest' | 'sea' | 'village';
export type MapItemCode =
  | 'fo1'
  | 'fo2'
  | 'fo3'
  | 'fo4'
  | 'fo5'
  | 'fo6'
  | 'fo7'
  | 'fo8'
  | 'fo9'
  | 'fo10'
  | 'fo11'
  | 'la'
  | 'mo1'
  | 'mo2'
  | 'mo3'
  | 'mo4'
  | 'mo5'
  | 'mo6'
  | 'mo7'
  | 'se1'
  | 'se2'
  | 'se3'
  | 'vi1'
  | 'vi2'
  | 'ci1'
  | 'ci2'
  | 'ci3'
  | 'ci4';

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
