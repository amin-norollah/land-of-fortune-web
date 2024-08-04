import { Component, EventEmitter, Input, Output, effect } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
import { IUpdateUserConfig } from '../../models/user.model';
import { DialogButtonComponent } from '../../components/dialog-button/dialog-button.component';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IResource, ResourceFixTypes } from '../../models/resource.model';
import { ResourceService } from '../../services/resource.service';
import { InputNumberModule } from 'primeng/inputnumber';
import { GeneralService } from '../../services/general.service';
import { DividerModule } from 'primeng/divider';
import { GreenButtonComponent } from '../../components/green-button/green-button.component';

@Component({
  selector: 'pr-trade-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TitleCasePipe,
    BaseDialogComponent,
    DialogButtonComponent,
    GreenButtonComponent,
    InputNumberModule,
    DividerModule,
  ],
  templateUrl: './trade-dialog.component.html',
  styleUrl: './trade-dialog.component.scss',
})
export class TradeDialogComponent {
  private _visible = false;
  @Input()
  get visible(): boolean {
    return this._visible;
  }

  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(value);
  }

  @Input() mode: 'sell' | 'buy' = 'buy';
  @Input() resourceType: ResourceFixTypes = 'wood';
  @Input() buttonLoading: boolean = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() userConfigChange = new EventEmitter<IUpdateUserConfig>();

  readonly bucketSize: number = 250;

  buckets: number = 1;
  max: number = 1;
  addButtonBucketSize: number = 1;
  prices: {
    initial: number;
    end: number;
  } = {
    initial: 1,
    end: 1,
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
    switch (this.resourceType) {
      case 'wood':
        this.max = this.woodSignal
          ? Math.ceil((this.woodSignal?.maximum - this.woodSignal?.amount) / this.bucketSize)
          : 0;
        this.prices.initial = this.woodSignal?.price || 1;
        this.targetResource = this.woodSignal;
        break;
      case 'stone':
        this.max = this.stoneSignal
          ? Math.ceil((this.stoneSignal?.maximum - this.stoneSignal?.amount) / this.bucketSize)
          : 0;
        this.prices.initial = this.stoneSignal?.price || 1;
        this.targetResource = this.stoneSignal;
        break;
      case 'iron':
        this.max = this.ironSignal
          ? Math.ceil((this.ironSignal?.maximum - this.ironSignal?.amount) / this.bucketSize)
          : 0;
        this.prices.initial = this.ironSignal?.price || 1;
        this.targetResource = this.ironSignal;
        break;
      case 'food':
        this.max = this.foodSignal
          ? Math.ceil((this.foodSignal?.maximum - this.foodSignal?.amount) / this.bucketSize)
          : 0;
        this.prices.initial = this.foodSignal?.price || 1;
        this.targetResource = this.foodSignal;
        break;
      default:
        this.max = 0;
        break;
    }
    this.addButtonBucketSize = Math.ceil(this.max / 10);

    //first calculation
    this.calcPrice();
  }

  bucketClicked(mode: 'normal' | 'max') {
    if (mode === 'normal') {
      const tmp = this.addButtonBucketSize + this.buckets;
      this.buckets = Math.min(tmp, this.max);
    } else this.buckets = this.max;

    this.calcPrice();
  }

  calcPrice() {
    if (this.mode === 'buy') {
      //new price
      this.prices.end = this.prices.initial + this.prices.initial * 0.0075 * this.buckets;
      this.prices.end = Math.floor(this.prices.end * 1000) / 1000;
    } else {
      //new price
      this.prices.end = this.prices.initial - this.prices.initial * 0.0075 * this.buckets;
      this.prices.end = this.prices.end < 0.1 ? 0.1 : this.prices.end;
      this.prices.end = Math.floor(this.prices.end * 1000) / 1000;
    }
  }

  sendTrade() {
    //todo:
  }
}
