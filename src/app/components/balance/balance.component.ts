import { DecimalPipe } from '@angular/common';
import { Component, Input, effect } from '@angular/core';
import { CompactNumberPipe } from '../../shared/pipes/compact-number.pipe';
import { ResourceService } from '../../shared/services/resource.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'pr-balance',
  standalone: true,
  imports: [DecimalPipe, CompactNumberPipe, TranslateModule],
  templateUrl: './balance.component.html',
  styleUrl: './balance.component.scss',
})
export class BalanceComponent {
  @Input() balance: number = 0;

  constructor(private resourceService: ResourceService) {
    effect(() => {
      this.balance = this.resourceService.coinSignal()?.amount || 0;
    });
  }

  ngOnInit(): void {}
}
