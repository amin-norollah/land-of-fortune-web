import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';

@Component({
  selector: 'pr-info-dialog',
  standalone: true,
  imports: [BaseDialogComponent],
  templateUrl: './info-dialog.component.html',
  styleUrl: './info-dialog.component.scss',
})
export class InfoDialogComponent {
  @Input() image: string = 'assets/test.jpg';
  @Input() texts: string[] = [
    'In this example, the showDialog method is called to open the dialog and display the selectedItem, while the hideDialog method is called to close the dialog.',
    'Style the Dialog component: You can customize the appearance of the PrimeNG Dialog component by adding CSS styles to your component or the global styles.',
  ];

  private _visible = false;
  @Input()
  get visible(): boolean {
    return this._visible;
  }

  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(value);
  }

  @Input() height: string = '80%';
  @Input() closable: boolean = true;
  @Output() visibleChange = new EventEmitter<boolean>();

  readonly colors: string[] = ['#285874', '#13352d'];
}
