import { Component } from '@angular/core';
import { fadeAnimation } from '../../../shared/animations/fadeAnimation';

@Component({
  selector: 'pr-tasks',
  standalone: true,
  imports: [],
  templateUrl: './tasks.component.html',
  styleUrl: './tasks.component.scss',
  animations: [fadeAnimation],
})
export class TasksComponent {}
