import { Injectable } from '@angular/core';
import * as protobuf from 'protobufjs';
import { IBattleReportDetails } from '../../models/battleReport.model';

@Injectable({
  providedIn: 'root',
})
export class BattleReportProtobufService {
  private root!: protobuf.Root;
  private BattleReportBuf?: protobuf.Type;

  constructor() {
    this.loadSchema();
  }

  private async loadSchema() {
    //load the .proto schema
    this.root = await protobuf.load('assets/protobuf/battleReportsData.proto');

    //access the BattleReportBuf message type
    this.BattleReportBuf = this.root.lookupType('BattleReportDetails');
    if (!this.BattleReportBuf) {
      throw new Error('BattleReportBuf type not found. Ensure the .proto file is loaded correctly.');
    }
  }

  public decode(buffer: number[]): IBattleReportDetails {
    try {
      const data = new Uint8Array(buffer);

      //decode the Protobuf data
      const decodedMessage = this.BattleReportBuf!.decode(data);

      //convert to a plain object
      const output = this.BattleReportBuf!.toObject(decodedMessage, {
        longs: String,
        enums: String,
        bytes: String,
      }) as IBattleReportDetails;

      return output;
    } catch (error) {
      console.error('Error decoding Protobuf data:', error);
      throw error;
    }
  }
}
