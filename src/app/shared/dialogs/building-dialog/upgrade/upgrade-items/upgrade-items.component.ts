import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'pr-upgrade-items',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './upgrade-items.component.html',
  styleUrl: './upgrade-items.component.scss',
})
export class UpgradeItemsComponent {
  @Input() image: string = '';
  @Input() alt: string = '';
  @Input() input1: string = '';
  @Input() input2: string = '';
  @Input() small: string = '';
  @Input() invalid: boolean = false;
}
