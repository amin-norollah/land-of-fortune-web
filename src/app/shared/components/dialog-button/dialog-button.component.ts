import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'pr-dialog-button',
  standalone: true,
  imports: [ButtonModule],
  templateUrl: './dialog-button.component.html',
  styleUrl: './dialog-button.component.scss',
})
export class DialogButtonComponent {
  @Input() label: string = '';
  @Input() loading: boolean = false;
  @Input() disabled: boolean = false;

  @Output() onClicked = new EventEmitter<void>();

  onClick() {
    this.onClicked.emit();
  }
}
