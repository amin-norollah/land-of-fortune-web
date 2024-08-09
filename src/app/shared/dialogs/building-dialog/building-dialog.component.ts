import { Component, EventEmitter, Input, Output, effect } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
import { IUpdateUserConfig } from '../../models/user.model';
import { DialogButtonComponent } from '../../components/dialog-button/dialog-button.component';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ICreateTrade, IResource, ResourceFixTypes } from '../../models/resource.model';
import { ResourceService } from '../../services/resource.service';
import { InputNumberModule } from 'primeng/inputnumber';
import { GeneralService } from '../../services/general.service';
import { DividerModule } from 'primeng/divider';
import { GreenButtonComponent } from '../../components/green-button/green-button.component';
import { RedButtonComponent } from '../../components/red-button/red-button.component';
import { BuildingFixTypes, IBuildingsWithUpdateRequests } from '../../models/building.model';

export interface ITrade {
  valid: boolean;
  buckets: number;
  coin: {
    valid: boolean;
    value: number;
    commission: number;
  };
  target: {
    value: number;
  };
  prices: {
    initial: number;
    end: number;
  };
}

@Component({
  selector: 'pr-building-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TitleCasePipe,
    BaseDialogComponent,
    DialogButtonComponent,
    GreenButtonComponent,
    RedButtonComponent,
    InputNumberModule,
    DividerModule,
  ],
  templateUrl: './building-dialog.component.html',
  styleUrl: './building-dialog.component.scss',
})
export class BuildingDialogComponent {
  private _visible = false;
  @Input()
  get visible(): boolean {
    return this._visible;
  }

  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(value);
  }

  @Input() buildingType: BuildingFixTypes = 'farm';
  @Input() building: IBuildingsWithUpdateRequests | null = null;
  @Input() buttonLoading: boolean = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() userConfigChange = new EventEmitter<IUpdateUserConfig>();

  readonly bucketSize: number = 250;

  isLoading: boolean = false;
  max: number = 0;
  addButtonBucketSize: number = 1;
  trade: ITrade = {
    valid: false,
    buckets: 0,
    coin: {
      valid: true,
      value: 0,
      commission: 0.02,
    },
    target: {
      value: 0,
    },
    prices: {
      initial: 1,
      end: 1,
    },
  };

  coinSignal: IResource | null = null;
  woodSignal: IResource | null = null;
  ironSignal: IResource | null = null;
  stoneSignal: IResource | null = null;
  foodSignal: IResource | null = null;
  targetResource: IResource | null = null;

  constructor(protected generalService: GeneralService, private resourceService: ResourceService) {
    effect(() => {
      this.coinSignal = this.resourceService.coinSignal();
      this.woodSignal = this.resourceService.woodSignal();
      this.ironSignal = this.resourceService.ironSignal();
      this.stoneSignal = this.resourceService.stoneSignal();
      this.foodSignal = this.resourceService.foodSignal();
    });
  }

  /**
   *
   */
  onShow() {
    //initial
    this.isLoading = false;
  }
}
