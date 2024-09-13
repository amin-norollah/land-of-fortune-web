import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'pr-map-dialog-options',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './icon-options.component.html',
  styleUrl: './icon-options.component.scss',
})
export class IconOptionsComponent {
  @Input() title = '';
  @Input() icon = '';
  @Input() width = 100;
  @Input() price?: string;
  @Input() time?: string;
  @Input() loading = false;
  @Input() showError = false;
  @Input() error = 'Not enough coins';
  @Input() disabled = false;

  @Output() clicked = new EventEmitter<void>();

  onClicked() {
    if (!this.disabled && !this.loading) this.clicked.emit();
  }
}
