import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'pr-hexagon',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hexagon.component.html',
  styleUrl: './hexagon.component.scss',
})
export class HexagonComponent {
  @Input() image: string = '';
  @Input() rotate: number = 0;
  @Output() click = new EventEmitter();

  constructor() {}

  oneClick(event: Event) {
    event.stopPropagation();
    this.click.emit();
  }
}
