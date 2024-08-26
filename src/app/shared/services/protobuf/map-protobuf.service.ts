import { Injectable } from '@angular/core';
import * as protobuf from 'protobufjs';
import { IMapBlockTiles, IMapTiles } from '../../models/map.model';

@Injectable({
  providedIn: 'root',
})
export class MapProtobufService {
  private root!: protobuf.Root;
  private MapBlockTiles?: protobuf.Type;

  constructor() {
    this.loadSchema();
  }

  private async loadSchema() {
    //load the .proto schema
    this.root = await protobuf.load('assets/protobuf/mapTileData.proto');

    //access the MapBlockTiles message type
    this.MapBlockTiles = this.root.lookupType('MapBlockTiles');
    if (!this.MapBlockTiles) {
      throw new Error('MapBlockTiles type not found. Ensure the .proto file is loaded correctly.');
    }
  }

  public decode(buffer: number[]): IMapTiles[] {
    try {
      const data = new Uint8Array(buffer);

      //decode the Protobuf data
      const decodedMessage = this.MapBlockTiles!.decode(data);

      //convert to a plain object
      const tiles = this.MapBlockTiles!.toObject(decodedMessage, {
        longs: String,
        enums: String,
        bytes: String,
      }) as IMapBlockTiles;

      return tiles.tiles;
    } catch (error) {
      console.error('Error decoding Protobuf data:', error);
      throw error; // Re-throw the error after logging it
    }
  }
}
