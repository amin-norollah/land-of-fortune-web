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
import { ICoin } from '../../models/coin.model';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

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
  selector: 'pr-trade-dialog',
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
    TranslateModule,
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

  coinSignal?: ICoin;
  woodSignal?: IResource;
  ironSignal?: IResource;
  stoneSignal?: IResource;
  foodSignal?: IResource;
  targetResource?: IResource;

  constructor(
    protected generalService: GeneralService,
    private resourceService: ResourceService,
    private translateService: TranslateService
  ) {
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
    this.trade = {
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

    switch (this.resourceType) {
      case 'wood':
        if (this.mode === 'buy') {
          this.max = this.woodSignal
            ? Math.ceil((this.woodSignal?.maximum - this.woodSignal?.amount) / this.bucketSize)
            : 0;
        } else this.max = this.woodSignal ? Math.ceil(this.woodSignal?.amount / this.bucketSize) : 0;

        this.trade.prices.initial = this.woodSignal?.price || 1;
        this.targetResource = this.woodSignal;
        break;
      case 'stone':
        if (this.mode === 'buy') {
          this.max = this.stoneSignal
            ? Math.ceil((this.stoneSignal?.maximum - this.stoneSignal?.amount) / this.bucketSize)
            : 0;
        } else this.max = this.stoneSignal ? Math.ceil(this.stoneSignal?.amount / this.bucketSize) : 0;

        this.trade.prices.initial = this.stoneSignal?.price || 1;
        this.targetResource = this.stoneSignal;
        break;
      case 'iron':
        if (this.mode === 'buy') {
          this.max = this.ironSignal
            ? Math.ceil((this.ironSignal?.maximum - this.ironSignal?.amount) / this.bucketSize)
            : 0;
        } else this.max = this.ironSignal ? Math.ceil(this.ironSignal?.amount / this.bucketSize) : 0;

        this.trade.prices.initial = this.ironSignal?.price || 1;
        this.targetResource = this.ironSignal;
        break;
      case 'food':
        if (this.mode === 'buy') {
          this.max = this.foodSignal
            ? Math.ceil((this.foodSignal?.maximum - this.foodSignal?.amount) / this.bucketSize)
            : 0;
        } else this.max = this.foodSignal ? Math.ceil(this.foodSignal?.amount / this.bucketSize) : 0;

        this.trade.prices.initial = this.foodSignal?.price || 1;
        this.targetResource = this.foodSignal;
        break;
      default:
        this.max = 0;
        break;
    }
    this.addButtonBucketSize = Math.ceil(this.max / 10);

    //first calculation
    this.calcTrade();
  }

  bucketClicked(mode: 'normal' | 'max') {
    if (mode === 'normal') {
      const tmp = this.addButtonBucketSize + this.trade.buckets;
      this.trade.buckets = Math.min(tmp, this.max);
    } else this.trade.buckets = this.max;

    this.calcTrade();
  }

  // calcPrice() {
  //   const priceChange = this.mode === 'buy' ? 0.0075 : -0.0075;

  //   //new price
  //   this.trade.prices.end = this.trade.prices.initial + this.trade.prices.initial * priceChange * this.trade.buckets;
  //   this.trade.prices.end = Math.max(0.1, Math.floor(this.trade.prices.end * 1000) / 1000);
  // }

  calcTrade() {
    if (!this.targetResource || !this.coinSignal) return;

    let numItemInTrade = 0;
    let worth = 0;
    let newPrice = this.targetResource.price;
    for (let i = 1; i <= this.trade.buckets; i++) {
      if (this.mode === 'buy') {
        if (i * this.bucketSize + this.targetResource.amount <= this.targetResource.maximum) {
          numItemInTrade += this.bucketSize;
          worth += this.bucketSize * (newPrice + this.trade.coin.commission);
          newPrice = newPrice + newPrice * 0.0075;
        } else {
          worth +=
            (this.targetResource.maximum - this.targetResource.amount - numItemInTrade) *
            (newPrice + this.trade.coin.commission);
          numItemInTrade = this.targetResource.maximum - this.targetResource.amount;
          break;
        }
      } else {
        numItemInTrade += this.bucketSize;
        if (numItemInTrade <= this.targetResource.amount) {
          worth += this.bucketSize * (newPrice - this.trade.coin.commission);
        } else {
          numItemInTrade = this.targetResource.amount;
          worth += numItemInTrade * (newPrice - this.trade.coin.commission);
        }
        newPrice = newPrice - newPrice * 0.0075;
        newPrice = newPrice < 0.1 ? 0.1 : newPrice;
      }
    }

    this.trade.prices.end = newPrice;
    this.trade.coin.value = worth;
    this.trade.coin.valid = this.mode === 'sell' || this.coinSignal.amount >= worth;
    this.trade.target.value = Math.floor(numItemInTrade);
    this.trade.valid =
      ((this.mode === 'sell' && numItemInTrade > 100) || (this.mode === 'buy' && numItemInTrade > 0)) &&
      this.trade.coin.valid;
  }

  sendTrade() {
    this.isLoading = true;
    if (this.targetResource) {
      const createTrade: ICreateTrade = {
        type: this.mode,
        resourceId: this.targetResource?.id,
        resourceTypeName: this.targetResource.resourceTypesName,
        numBuckets: this.trade.buckets,
      };
      this.resourceService.createTrade(createTrade).subscribe((result: boolean) => {
        if (result) {
          this.visible = false;
          this.isLoading = false;
        } else {
          //error management
        }
      });
    }
  }

  getDescriptionTranslate(mode: boolean) {
    const descriptionKey = mode ? 'page.resource.dialog.description1' : 'page.resource.dialog.description2';
    const output = this.translateService.instant(descriptionKey);
    const resource = this.translateService.instant('general.' + this.resourceType);
    return output.replace('${1}', resource);
  }

  getPriceTranslate(mode: boolean) {
    const descriptionKey = mode ? 'page.resource.dialog.price-text1' : 'page.resource.dialog.price-text2';
    let output = this.translateService.instant(descriptionKey);
    const resource = this.translateService.instant('general.' + this.resourceType);
    output = output.replace('${1}', resource);
    if (mode) {
      const mode =
        this.mode === 'buy'
          ? this.translateService.instant('page.resource.dialog.increased')
          : this.translateService.instant('page.resource.dialog.decreased');
      output = output.replace('${2}', mode);
    }
    output = output.replace('${3}', this.generalService.formatNumber(this.trade.prices.initial, 2, 3));
    if (mode) {
      output = output.replace('${4}', this.generalService.formatNumber(this.trade.prices.end, 2, 3));
    }

    return output;
  }

  getCommissionTranslate() {
    const output = this.translateService.instant('page.resource.dialog.commission');
    const resource = this.translateService.instant('general.' + this.resourceType);
    return output.replace('${1}', resource);
  }
}
