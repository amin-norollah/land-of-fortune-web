import { Component } from '@angular/core';
import { fadeAnimation } from '../../../shared/animations/fadeAnimation';
import { TabViewModule } from 'primeng/tabview';
import { TranslateModule } from '@ngx-translate/core';
import { TasksService } from '../../../shared/services/tasks.service';
import { ITasks } from '../../../shared/models/tasks.model';
import { TaskItemComponent } from './task-item/task-item.component';

@Component({
  selector: 'pr-tasks',
  standalone: true,
  imports: [TabViewModule, TranslateModule, TaskItemComponent],
  templateUrl: './tasks.component.html',
  styleUrl: './tasks.component.scss',
  animations: [fadeAnimation],
})
export class TasksComponent {
  isLoading: boolean = true;
  mainTasks: ITasks[] = [];
  referralTasks: ITasks[] = [];
  socialMediaTasks: ITasks[] = [];
  tutorialTasks: ITasks[] = [];

  constructor(private tasksService: TasksService) {}

  ngOnInit(): void {
    this.isLoading = true;
    this.tasksService.getTasks().subscribe((tasks: ITasks[]) => {
      this.mainTasks = tasks.filter((x) => x.command === 'game' && !x.claimed);
      this.referralTasks = tasks.filter((x) => x.command === 'referral' && !x.claimed);
      this.socialMediaTasks = tasks.filter((x) => x.command === 'social_media' && !x.claimed);
      this.tutorialTasks = tasks.filter((x) => x.command === 'tutorial' && !x.claimed);
      this.isLoading = false;
    });
  }
}
