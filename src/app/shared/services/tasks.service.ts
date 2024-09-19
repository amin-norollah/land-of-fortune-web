import { Injectable, WritableSignal, signal } from '@angular/core';
import { HttpService } from './http.service';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';
import { IResponse } from '../models/response.model';
import { ITasks, IUserTasks } from '../models/tasks.model';
import { ResourceService } from './resource.service';

@Injectable({
  providedIn: 'root',
})
export class TasksService {
  private readonly cacheExpirationInMinutes = 30;
  private tasksCache: ITasks[] = [];
  private lastFetchTimestamp?: number;

  tasksSignal: WritableSignal<ITasks[]> = signal([]);

  constructor(
    private httpService: HttpService,
    private resourceService: ResourceService
  ) {}

  /**
   *
   * @returns
   */
  getTasks(firstCache: boolean = true): Observable<ITasks[]> {
    //check if the cache is valid
    if (firstCache && this.tasksCache && this.lastFetchTimestamp && this.isCacheValid()) {
      return of(this.tasksCache);
    }

    //fetch the data from the backend
    return this.fetchTasks().pipe(shareReplay(1));
  }

  /**
   *
   * @returns
   */
  addUserTask(taskId: number): Observable<void> {
    return this.httpService.post(`tasks/${taskId}`, null).pipe(
      map((response: IResponse<IUserTasks>) => {
        const index = this.tasksCache?.findIndex((x) => x.id === taskId);
        if (index >= 0) {
          this.tasksCache[index].claimed = false;
          this.tasksCache[index].finishedAt = new Date(Date.now() + 15 * 60 * 1000);
          this.tasksCache[index].userTasksId = response.data?.id;
        }
      })
    );
  }

  /**
   *
   * @returns
   */
  claimTask(taskId: number): Observable<void> {
    return this.httpService.put(`tasks/${taskId}`, null).pipe(
      map(() => {
        const index = this.tasksCache?.findIndex((x) => x.id === taskId);
        if (index >= 0) {
          this.tasksCache[index].claimed = true;
          //get new coins
          this.resourceService.getCoins(false).subscribe(() => {});
        }

        //signal
        this.tasksSignal.set([]);
        setTimeout(() => {
          this.tasksSignal.set(this.tasksCache);
        }, 0);
      })
    );
  }

  private fetchTasks(): Observable<ITasks[]> {
    return this.httpService.get('tasks').pipe(
      map((response: IResponse<ITasks[]>) => {
        this.tasksCache = response.data || [];
        this.lastFetchTimestamp = Date.now();

        //signals
        this.tasksSignal.set(this.tasksCache);

        return this.tasksCache;
      })
    );
  }

  private isCacheValid(): boolean {
    const cacheExpirationTimestamp = this.lastFetchTimestamp! + this.cacheExpirationInMinutes * 60 * 1000;
    return cacheExpirationTimestamp > Date.now();
  }
}
