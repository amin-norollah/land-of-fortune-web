import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
import { TranslateModule } from '@ngx-translate/core';
import { GreenButtonComponent } from '../../components/green-button/green-button.component';

@Component({
  selector: 'pr-reward-dialog',
  standalone: true,
  imports: [BaseDialogComponent, TranslateModule, GreenButtonComponent],
  templateUrl: './reward-dialog.component.html',
  styleUrl: './reward-dialog.component.scss',
})
export class RewardDialogComponent {
  private _visible = false;
  @Input()
  get visible(): boolean {
    return this._visible;
  }
  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(value);
  }
  @Input() reward: number = 0;

  @Output() visibleChange = new EventEmitter<boolean>();
}
