import { Component, Input } from '@angular/core';
import { GeneralService } from '../../shared/services/general.service';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'pr-farming-container',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './farming-container.component.html',
  styleUrl: './farming-container.component.scss',
})
export class FarmingContainerComponent {
  @Input() value: number = 799;
  @Input() max: number = 800;
  @Input() factor: number = 0.01;

  interval: any | null = null;
  progress: number = 0;

  constructor(private gService: GeneralService) {
    this.interval = setInterval(() => {
      if (this.value < this.max) {
        this.value = this.gService.fixValue(this.value + this.factor);
        this.progress = (this.value / this.max) * 100;
      }
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.interval) clearInterval(this.interval);
  }
}
