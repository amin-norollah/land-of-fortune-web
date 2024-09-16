import { Component, Input } from '@angular/core';
import { DialogButtonComponent } from '../../../../shared/components/dialog-button/dialog-button.component';
import { GreenButtonComponent } from '../../../../shared/components/green-button/green-button.component';
import { TranslateModule } from '@ngx-translate/core';
import { ITasks } from '../../../../shared/models/tasks.model';

@Component({
  selector: 'pr-task-item',
  standalone: true,
  imports: [DialogButtonComponent, GreenButtonComponent, TranslateModule],
  templateUrl: './task-item.component.html',
  styleUrl: './task-item.component.scss',
})
export class TaskItemComponent {
  @Input() task?: ITasks;

  constructor() {}

  /**
   *
   */
  start() {}

  /**
   *
   */
  claim() {}
}
