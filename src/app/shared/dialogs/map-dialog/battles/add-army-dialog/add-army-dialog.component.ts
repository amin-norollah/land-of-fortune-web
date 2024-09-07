import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RedButtonComponent } from '../../../../components/red-button/red-button.component';
import { GreenButtonComponent } from '../../../../components/green-button/green-button.component';
import { DialogModule } from 'primeng/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { SliderModule } from 'primeng/slider';
import { InputNumberModule } from 'primeng/inputnumber';

@Component({
  selector: 'pr-add-army-dialog',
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
  templateUrl: './add-army-dialog.component.html',
  styleUrl: './add-army-dialog.component.scss',
})
export class AddArmyDialogComponent {
  @Input() available: number = 0;
  @Input() initialValue: number = 0;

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

  value: number = 0;

  constructor() {}

  /**
   *
   */
  onShown() {
    this.value = this.initialValue;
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
}
