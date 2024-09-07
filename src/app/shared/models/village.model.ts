import { IBuildingsWithUpdateRequests } from './building.model';
import { IPeople } from './people.model';

export interface IVillageWithBuildingAndPeople {
  id: number;
  mapId: number;
  coordinate: string;
  tileId: number;
  title: string;
  capital: boolean;
  level: number;
  defense: number;
  traps: number;
  peopleRate: number;
  maxPeople: number;
  createdAt: Date;
  usersConfigId: number;
  buildings: IBuildingsWithUpdateRequests[];
  people: IPeople[];
}
