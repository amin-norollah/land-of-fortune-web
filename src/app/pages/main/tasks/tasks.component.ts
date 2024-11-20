import { Component, effect } from '@angular/core';
import { fadeAnimation } from '../../../shared/animations/fadeAnimation';
import { TabViewModule } from 'primeng/tabview';
import { TranslateModule } from '@ngx-translate/core';
import { TasksService } from '../../../shared/services/tasks.service';
import { ITasks } from '../../../shared/models/tasks.model';
import { TaskItemComponent } from './task-item/task-item.component';
import { FriendsService } from '../../../shared/services/friends.service';
import { ResourceService } from '../../../shared/services/resource.service';
import { IResource } from '../../../shared/models/resource.model';
import { ConfigService } from '../../../shared/services/config.service';
import { IResourceType } from '../../../shared/models/config.model';
import { RewardDialogComponent } from '../../../shared/dialogs/reward-dialog/reward-dialog.component';
import confetti from 'canvas-confetti';

@Component({
  selector: 'pr-tasks',
  standalone: true,
  imports: [TabViewModule, TranslateModule, TaskItemComponent, RewardDialogComponent],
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

  //others
  friendsNumber: number = 0;
  resources: { name: string; data: IResource }[] = [];
  rewardDialog: { visible: boolean; reward: number } = {
    visible: false,
    reward: 0,
  };
  activeIndex: number = 0;

  constructor(
    private tasksService: TasksService,
    private friendsService: FriendsService,
    private resourceService: ResourceService,
    private configService: ConfigService
  ) {
    effect(() => {
      const tasks = this.tasksService.tasksSignal();
      this.mainTasks = tasks.filter((x) => x.command === 'game' && !x.claimed);
      this.referralTasks = tasks.filter((x) => x.command === 'referral' && !x.claimed);
      this.socialMediaTasks = tasks.filter((x) => x.command === 'social_media' && !x.claimed);
      this.tutorialTasks = tasks.filter((x) => x.command === 'tutorial' && !x.claimed);
    });
  }

  ngOnInit(): void {
    this.isLoading = true;
    this.tasksService.getTasks().subscribe((_) => {
      this.isLoading = false;
    });

    //get number of friends
    this.friendsService.getFriends().subscribe((friends: any[]) => (this.friendsNumber = friends.length));

    //get resources
    this.configService.getConfig('resourceTypes').subscribe((types: IResourceType[]) => {
      this.resourceService.getResources().subscribe((resources: IResource[]) => {
        this.resources = resources.map((res) => {
          return { name: types.find((x) => x.id === res.resourceTypesId)?.name || '', data: res };
        });
      });
    });
  }

  /**
   *
   */
  onClaim(task: ITasks) {
    this.rewardDialog.reward = task.reward;
    this.rewardDialog.visible = true;

    //congrats animation
    setTimeout(() => {
      confetti({
        particleCount: 350,
        spread: 70,
        scalar: 0.85,
        startVelocity: 60,
        origin: { y: 0.9, x: 0 },
        zIndex: 100000,
      });

      confetti({
        particleCount: 150,
        spread: 90,
        scalar: 0.85,
        gravity: 0.6,
        startVelocity: 80,
        origin: { y: 1.05 },
        zIndex: 100000,
      });

      confetti({
        particleCount: 350,
        spread: 70,
        scalar: 0.85,
        startVelocity: 60,
        origin: { y: 0.9, x: 1 },
        zIndex: 100000,
      });
    }, 250);
  }
}
