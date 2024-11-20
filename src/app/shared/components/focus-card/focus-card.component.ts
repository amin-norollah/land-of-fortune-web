import { Component, Input } from '@angular/core';

@Component({
  selector: 'pr-focus-card',
  standalone: true,
  imports: [],
  templateUrl: './focus-card.component.html',
  styleUrl: './focus-card.component.scss',
})
export class FocusCardComponent {
  @Input() header: string = '';
  @Input() background: string[] = ['#000', '#000'];

  getGradient() {
    return 'linear-gradient(to top, ' + this.background[0] + ', ' + this.background[1] + ')';
  }
}
