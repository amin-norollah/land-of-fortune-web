import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DialogButtonComponent } from '../../../../shared/components/dialog-button/dialog-button.component';
import { GreenButtonComponent } from '../../../../shared/components/green-button/green-button.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ITasks } from '../../../../shared/models/tasks.model';
import { IResource } from '../../../../shared/models/resource.model';
import { TasksService } from '../../../../shared/services/tasks.service';

@Component({
  selector: 'pr-task-item',
  standalone: true,
  imports: [DialogButtonComponent, GreenButtonComponent, TranslateModule],
  templateUrl: './task-item.component.html',
  styleUrl: './task-item.component.scss',
})
export class TaskItemComponent {
  @Input() task?: ITasks;
  @Input() friends?: number;
  @Input() resources?: { name: string; data: IResource }[];

  @Output() onClaim = new EventEmitter<void>();

  isLoading: boolean = false;
  error: string = '';

  constructor(
    private translateService: TranslateService,
    private taskService: TasksService
  ) {}

  /**
   *
   */
  getInfo() {
    if (!this.task) return { title: '', description: '' };

    let title: string = this.translateService.instant('tasks.' + this.task.code + '.title');
    let description: string = this.translateService.instant('tasks.' + this.task.code + '.description');

    if (!this.task.check) {
      const condition = this.task.condition ? JSON.parse(this.task.condition) : '';

      //front-end check
      switch (this.task.code) {
        case 'referral':
          title = title.replace('${1}', condition.invites);
          description = description.replace('${1}', condition.invites);
          break;
        case 'game.resource':
          //get resource title
          const firstKey = Object.keys(condition)[0];
          const resource = this.translateService.instant('general.' + firstKey);

          title = title.replace('${1}', condition[firstKey]);
          title = title.replace('${2}', resource);
          description = description.replace('${1}', condition[firstKey]);
          description = description.replace('${2}', resource);
          break;
      }
    }

    return { title, description };
  }

  checkLocalCondition() {
    if (!this.task) return false;

    if (!this.task.check) {
      const condition = this.task.condition ? JSON.parse(this.task.condition) : '';

      //front-end check
      switch (this.task.code) {
        case 'referral':
          return (this.friends || 0) >= condition.invites;
        case 'game.resource':
          //get resource title
          const firstKey = Object.keys(condition)[0];
          const resource = this.resources?.find((x) => x.name === firstKey);
          // if (firstKey === 'iron') {
          //   console.log(condition, resource);
          // }
          return (resource?.data.amount || 0) >= condition[firstKey];
      }
    }

    return false;
  }

  /**
   *
   */
  start() {
    this.isLoading = true;
    this.taskService.addUserTask(this.task!.id).subscribe((_) => {
      this.isLoading = false;
    });
  }

  /**
   *
   */
  claim() {
    this.error = '';
    this.isLoading = true;
    this.taskService.claimTask(this.task!.id).subscribe({
      next: (_) => {
        this.onClaim.emit();
        this.isLoading = false;
      },
      error: (error) => {
        this.error = error.error.message;
        this.isLoading = false;
      },
    });
  }
}
