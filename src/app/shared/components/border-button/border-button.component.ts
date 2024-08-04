import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'pr-border-button',
  standalone: true,
  imports: [ButtonModule],
  templateUrl: './border-button.component.html',
  styleUrl: './border-button.component.scss',
})
export class BorderButtonComponent {
  @Input() label: string = '';
  @Input() image: string = '';
  @Input() disabled: boolean = false;
  @Input() loading: boolean = false;

  @Output() onClicked = new EventEmitter<void>();

  onClick() {
    this.onClicked.emit();
  }
}
