import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Subscription, interval, takeWhile } from 'rxjs';

@Component({
  selector: 'pr-chance-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chance-item.component.html',
  styleUrl: './chance-item.component.scss',
})
export class ChanceItemComponent {
  private _continues: boolean = false;
  @Input()
  set continues(value: boolean) {
    this._continues = value;
  }
  get continues(): boolean {
    return this._continues;
  }

  private _selectedId: number = 0;
  @Input()
  set selectedId(value: number | undefined) {
    if (!value) return;

    this._selectedId = value;
    console.log('value', value);
  }
  get selectedId(): number | undefined {
    return this._selectedId;
  }

  @Input() highlight?: boolean = false;
  @Output() stopped = new EventEmitter<void>();

  items: { id: number; y: number; image: string; opacity: string; order: number }[] = [
    { id: 0, y: 45 * 1 - 15, image: `assets/chance/start.jpg`, opacity: '1', order: 1 },
    { id: 1, y: 45 * 2 - 15, image: `assets/chance/1.jpg`, opacity: '1', order: 2 },
    { id: 2, y: 45 * 3 - 15, image: `assets/chance/2.jpg`, opacity: '1', order: 3 },
    { id: 3, y: 45 * 4 - 15, image: `assets/chance/3.jpg`, opacity: '1', order: 4 },
    { id: 4, y: 45 * 5 - 15, image: `assets/chance/4.jpg`, opacity: '1', order: 5 },
    { id: 5, y: 45 * 6 - 15, image: `assets/chance/5.jpg`, opacity: '1', order: 6 },
    { id: 6, y: 45 * 7 - 15, image: `assets/chance/6.jpg`, opacity: '1', order: 7 },
    { id: 7, y: 45 * 8 - 15, image: `assets/chance/7.jpg`, opacity: '1', order: 8 },
    { id: 8, y: 45 * 9 - 15, image: `assets/chance/8.jpg`, opacity: '1', order: 9 },
    { id: 9, y: 45 * 10 - 15, image: `assets/chance/9.jpg`, opacity: '1', order: 10 },
    { id: 10, y: 45 * 11 - 15, image: `assets/chance/10.jpg`, opacity: '1', order: 11 },
    { id: 11, y: 45 * 12 - 15, image: `assets/chance/11.jpg`, opacity: '1', order: 12 },
    { id: 12, y: 45 * 13 - 15, image: `assets/chance/12.jpg`, opacity: '1', order: 13 },
    { id: 13, y: 45 * 14 - 15, image: `assets/chance/13.jpg`, opacity: '1', order: 14 },
    { id: 14, y: 45 * 0 - 15, image: `assets/chance/14.jpg`, opacity: '1', order: 0 },
  ];

  animationTimeout?: any;
  transitionTime: number = 200;

  currentId: number = -1;

  constructor() {
    //animation
    this.animation();
  }

  ngOnDestroy(): void {
    clearTimeout(this.animationTimeout);
  }

  /**
   *
   */
  animation(): void {
    this.animationTimeout = setTimeout(() => {
      if (this.continues || (this._selectedId && this.currentId !== this._selectedId)) {
        this.items.forEach((item) => {
          if (item.order >= 0) {
            if (item.order === 3) {
              this.currentId = item.id;
            }
            item.y = item.y - 45;
            item.opacity = '1';
            item.order--;
          } else {
            item.y = 45 * 13 - 15;
            item.opacity = '0';
            item.order = 14;
          }
        });
      }

      if (this._selectedId && this.currentId === this._selectedId) {
        this.stopped.emit();
      } else {
        this.animation();
      }
    }, this.transitionTime);
  }
}
