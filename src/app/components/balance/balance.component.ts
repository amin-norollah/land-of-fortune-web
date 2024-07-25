import { DecimalPipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { CompactNumberPipe } from '../../shared/pipes/compact-number.pipe';

@Component({
  selector: 'pr-balance',
  standalone: true,
  imports: [DecimalPipe, CompactNumberPipe],
  templateUrl: './balance.component.html',
  styleUrl: './balance.component.scss',
})
export class BalanceComponent {
  @Input() balance: number = 0;


}
