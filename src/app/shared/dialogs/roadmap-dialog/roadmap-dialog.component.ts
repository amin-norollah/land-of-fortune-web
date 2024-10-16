import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BaseDialogComponent } from '../base-dialog/base-dialog.component';
import { TranslateService } from '@ngx-translate/core';
import { TimelineModule } from 'primeng/timeline';
import { SpinnerComponent } from '../../../components/spinner/spinner.component';

interface IEventItem {
  title: string;
  deadline?: Date;
  deadlinePassed?: boolean;
  descriptions: string[];
}

@Component({
  selector: 'pr-roadmap-dialog',
  standalone: true,
  imports: [BaseDialogComponent, TimelineModule, SpinnerComponent],
  templateUrl: './roadmap-dialog.component.html',
  styleUrl: './roadmap-dialog.component.scss',
})
export class RoadmapDialogComponent {
  private _visible = false;
  @Input()
  get visible(): boolean {
    return this._visible;
  }

  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(value);
  }
  @Output() visibleChange = new EventEmitter<boolean>();

  //internals
  loaded: boolean = false;
  title: string = '';
  description: string = '';
  events: IEventItem[] = [];

  constructor(private translateService: TranslateService) {}

  onShow() {
    const value = this.translateService.instant('info.road-map');
    this.title = value.title;
    this.description = value.description;
    this.events = value.items.map((x: any) => {
      const deadline = x.deadline !== '' ? new Date(x.deadline) : null;
      return {
        title: x.title,
        deadline: deadline,
        deadlinePassed: deadline ? Date.now() > deadline.getTime() : false,
        descriptions: x.descriptions,
      } as IEventItem;
    });
    this.loaded = true;
  }

  onHide() {
    this.title = '';
    this.events = [];
    this.loaded = false;
  }

  formatDate(date: Date | null): string {
    if (!date) {
      return 'Deadline Pending';
    }

    const year = date.getFullYear();
    const month = date.toLocaleString('default', { month: 'short' });
    const day = String(date.getDate()).padStart(2, '0');

    return `${year} - ${month} - ${day}`;
  }
}
