export interface ITasks {
  id: number;
  command: TaskCommands;
  image: string;
  title: string;
  description: string;
  reward: number;
  link?: string;
  condition?: string;
  userTasksId?: number;
  claimed?: boolean;
  finishedAt?: Date;
}

export type TaskCommands = 'social_media' | 'referral' | 'game' | 'tutorial';

export interface IUserTasks {
  id: number;
  finishedAt: Date;
  tasksId: number;
  usersConfigId: number;
}
