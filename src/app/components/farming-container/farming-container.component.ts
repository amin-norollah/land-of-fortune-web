import { Component, EventEmitter, Input, Output, effect } from '@angular/core';
import { GeneralService } from '../../shared/services/general.service';
import { DecimalPipe } from '@angular/common';
import { IResource } from '../../shared/models/resource.model';
import { ResourceService } from '../../shared/services/resource.service';

@Component({
  selector: 'pr-farming-container',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './farming-container.component.html',
  styleUrl: './farming-container.component.scss',
})
export class FarmingContainerComponent {
  @Output() claimableAmount = new EventEmitter<number>();
  @Output() claimable = new EventEmitter<boolean>();

  value: number = 0;
  max: number = 800;
  factor: number = 0.01;

  interval: any | null = null;
  progress: number = 0;

  constructor(
    private gService: GeneralService,
    private resourceService: ResourceService
  ) {
    //signals
    effect(() => {
      const coin = this.resourceService.coinSignal();
      if (coin) {
        const amount = coin.rate + coin.extra;
        this.factor = amount / 3600;
        this.max = amount * 12;
        this.value = Math.min(
          (new Date().getTime() / 1000 - new Date(coin.updatedAt).getTime() / 1000) * this.factor,
          this.max
        );

        this.calcFarm();
      }
    });
  }

  ngOnInit(): void {
    this.interval = setInterval(() => {
      this.calcFarm();
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.interval) clearInterval(this.interval);
  }

  private calcFarm() {
    if (this.value < this.max) {
      this.value = this.gService.fixValue(this.value + this.factor);
    }
    const tmp = (this.value / this.max) * 100;
    this.progress = tmp > 3 ? tmp : 3;
    this.claimable.emit(this.progress > 10);
    this.claimableAmount.emit(this.value);
  }
}
