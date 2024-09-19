import { Component, EventEmitter, Input, Output } from '@angular/core';
import { fadeAnimation } from '../../../../shared/animations/fadeAnimation';

@Component({
  selector: 'pr-world-item',
  standalone: true,
  imports: [],
  templateUrl: './world-item.component.html',
  styleUrl: './world-item.component.scss',
  animations: [fadeAnimation],
})
export class WorldItemComponent {
  @Input() icon: string = '';
  @Input() title: string = '';
  @Input() selected: boolean = false;

  @Output() modeChanged = new EventEmitter<void>();

  constructor() {}

  changeMode(event: Event) {
    this.modeChanged.emit();

    event.stopPropagation();
  }
}
