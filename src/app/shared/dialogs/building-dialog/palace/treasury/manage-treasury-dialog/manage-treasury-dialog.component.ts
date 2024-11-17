import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { SliderModule } from 'primeng/slider';
import { InputNumberModule } from 'primeng/inputnumber';
import { GreenButtonComponent } from '../../../../../components/green-button/green-button.component';
import { RedButtonComponent } from '../../../../../components/red-button/red-button.component';
import { IBank } from '../../../../../models/treasury.model';
import { ICoin } from '../../../../../models/coin.model';

@Component({
  selector: 'pr-manage-treasury-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DialogModule,
    RedButtonComponent,
    GreenButtonComponent,
    TranslateModule,
    SliderModule,
    InputNumberModule,
  ],
  templateUrl: './manage-treasury-dialog.component.html',
  styleUrl: './manage-treasury-dialog.component.scss',
})
export class ManageTreasuryDialogComponent {
  @Input() treasury?: IBank;
  @Input() type: 'deposit' | 'withdrawal' = 'deposit';
  @Input() coin?: ICoin;

  private _visible = false;
  @Input()
  get visible(): boolean {
    return this._visible;
  }

  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(value);
  }
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() valueChange = new EventEmitter<number>();
  @Output() maximum = new EventEmitter<void>();

  value: number = 0;
  available: number = 1;
  ready: boolean = false;

  constructor() {}

  ngAfterViewInit(): void {
    this.ready = false;
    if (this.treasury) {
      this.available =
        this.type === 'deposit'
          ? Math.min(this.coin?.amount || 0, this.treasury.max - this.treasury.amount)
          : this.treasury.amount;
    } else this.available = 0;
    this.value = 0;

    setTimeout(() => {
      this.ready = true;
    }, 1000);
  }

  /**
   *
   */
  onShown() {
    // this.ready = false;
    // if (this.treasury) {
    //   this.available = this.type === 'deposit' ? this.treasury.max - this.treasury.amount : this.treasury.amount;
    // } else this.available = 0;
    // this.value = 0;
    // console.log('sdf', this.available, this.value);
    // this.ready = true;
  }

  /**
   *
   */
  onHidden() {
    this.visible = false;
  }

  /**
   *
   */
  onSubmit() {
    this.valueChange.emit(this.value);
    this.visible = false;
  }

  onMaximum() {
    this.maximum.emit();
    this.visible = false;
  }
}
