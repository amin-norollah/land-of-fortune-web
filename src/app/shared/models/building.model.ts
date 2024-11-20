export type BuildingFixTypes =
  | 'palace'
  | 'farm'
  | 'barracks'
  | 'granary'
  | 'sawmill'
  | 'blacksmith'
  | 'embassy'
  | 'bakery'
  | 'fortress'
  | 'prison'
  | 'mine'
  | 'walls';

export interface IBuildings {
  id: number;
  mode: boolean;
  level: number;
  buildingTypeId: number;
  villageId: number;
}

export interface IBuildingUpdate {
  id: number;
  finishAt: Date;
  createdAt: Date;
  buildingId: number;
}

export interface IBuildingsWithUpdateRequests {
  id: number;
  level: number;
  buildingTypeId: number;
  villageId: number;
  buildingUpdate?: IBuildingUpdate;
  isUpdated?: boolean;
}
