import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'pr-red-button',
  standalone: true,
  imports: [ButtonModule],
  templateUrl: './red-button.component.html',
  styleUrl: './red-button.component.scss',
})
export class RedButtonComponent {
  @Input() label: string = '';
  @Input() image: string = '';
  @Input() disabled: boolean = false;
  @Input() loading: boolean = false;

  @Output() onClicked = new EventEmitter<void>();

  onClick() {
    this.onClicked.emit();
  }
}
