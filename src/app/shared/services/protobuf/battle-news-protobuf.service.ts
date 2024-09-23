import { Injectable } from '@angular/core';
import * as protobuf from 'protobufjs';
import { IBattleNewsDetails } from '../../models/battleNews';

@Injectable({
  providedIn: 'root',
})
export class BattleNewsProtobufService {
  private root!: protobuf.Root;
  private BattleNewsBuf?: protobuf.Type;

  constructor() {
    this.loadSchema();
  }

  private async loadSchema() {
    //load the .proto schema
    this.root = await protobuf.load('assets/protobuf/battleNewsData.proto');

    //access the BattleNewsBuf message type
    this.BattleNewsBuf = this.root.lookupType('BattleNewsDetails');
    if (!this.BattleNewsBuf) {
      throw new Error('BattleNewsDetails type not found. Ensure the .proto file is loaded correctly.');
    }
  }

  public decode(buffer: number[]): IBattleNewsDetails {
    try {
      const data = new Uint8Array(buffer);

      //decode the Protobuf data
      const decodedMessage = this.BattleNewsBuf!.decode(data);

      //convert to a plain object
      const output = this.BattleNewsBuf!.toObject(decodedMessage, {
        longs: String,
        enums: String,
        bytes: String,
      }) as IBattleNewsDetails;

      return output;
    } catch (error) {
      console.error('Error decoding Protobuf data:', error);
      throw error;
    }
  }
}
