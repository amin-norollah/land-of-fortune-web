import { Component } from '@angular/core';
import { fadeAnimation } from '../../shared/animations/fadeAnimation';

@Component({
  selector: 'pr-squad',
  standalone: true,
  imports: [],
  templateUrl: './squad.component.html',
  styleUrl: './squad.component.scss',
  animations: [fadeAnimation],
})
export class SquadComponent {}
