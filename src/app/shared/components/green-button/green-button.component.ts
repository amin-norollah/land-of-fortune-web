import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'pr-green-button',
  standalone: true,
  imports: [ButtonModule],
  templateUrl: './green-button.component.html',
  styleUrl: './green-button.component.scss',
})
export class GreenButtonComponent {
  @Input() label: string = '';
  @Input() image: string = '';
  @Input() disabled: boolean = false;
  @Input() loading: boolean = false;

  @Output() onClicked = new EventEmitter<void>();

  onClick() {
    this.onClicked.emit();
  }
}
