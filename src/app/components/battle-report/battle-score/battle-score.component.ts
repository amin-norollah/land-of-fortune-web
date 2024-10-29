import { DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output, effect } from '@angular/core';
import { GeneralService } from '../../../shared/services/general.service';
import { ResourceService } from '../../../shared/services/resource.service';

@Component({
  selector: 'pr-battle-score',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './battle-score.component.html',
  styleUrl: './battle-score.component.scss',
})
export class BattleScoreComponent {
  @Input() progress: number = 0;
  @Input() mode: 'attack' | 'defense' = 'attack';

  private basePath: string = '/assets/icons/battle';
  getImageUrl(type: 'left' | 'right'): string {
    if (type === 'left') {
      if (this.mode === 'attack') {
        return `url('${this.basePath}/score-red-left.svg')`;
      } else {
        return `url('${this.basePath}/score-green-left.svg')`;
      }
    } else {
      if (this.mode === 'attack') {
        return `url('${this.basePath}/score-green-right.svg')`;
      } else {
        return `url('${this.basePath}/score-red-right.svg')`;
      }
    }
  }

  constructor(private gService: GeneralService) {}
}
