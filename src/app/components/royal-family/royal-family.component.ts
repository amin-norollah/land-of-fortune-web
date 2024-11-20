import { Component } from '@angular/core';
import { fadeAnimation } from '../../shared/animations/fadeAnimation';

@Component({
  selector: 'pr-royal-family',
  standalone: true,
  imports: [],
  templateUrl: './royal-family.component.html',
  styleUrl: './royal-family.component.scss',
  animations: [fadeAnimation],
})
export class RoyalFamilyComponent {}
