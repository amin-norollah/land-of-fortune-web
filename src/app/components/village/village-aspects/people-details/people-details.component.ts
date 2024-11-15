import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'pr-people-details',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './people-details.component.html',
  styleUrl: './people-details.component.scss',
})
export class PeopleDetailsComponent {
  @Input() isSettler = false;
  @Input() title: string = '';
  @Input() image: string = '';

  @Input() data: {
    available: number;
    training: number;
    blocks: number;
  } = { available: 0, training: 0, blocks: 0 };

  mode: 'data' | 'info' = 'data';

  /**
   *
   */
  changeMode() {
    console.log('ddddd');
    this.mode = this.mode === 'data' ? 'info' : 'data';
  }
}
