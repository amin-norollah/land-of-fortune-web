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
    { id: 0, y: 39 * 1 - 10, image: `assets/chance/start.jpg`, opacity: '1', order: 1 },
    { id: 1, y: 39 * 2 - 10, image: `assets/chance/1.jpg`, opacity: '1', order: 2 },
    { id: 2, y: 39 * 3 - 10, image: `assets/chance/2.jpg`, opacity: '1', order: 3 },
    { id: 3, y: 39 * 4 - 10, image: `assets/chance/3.jpg`, opacity: '1', order: 4 },
    { id: 4, y: 39 * 5 - 10, image: `assets/chance/4.jpg`, opacity: '1', order: 5 },
    { id: 5, y: 39 * 6 - 10, image: `assets/chance/5.jpg`, opacity: '1', order: 6 },
    { id: 6, y: 39 * 7 - 10, image: `assets/chance/6.jpg`, opacity: '1', order: 7 },
    { id: 7, y: 39 * 8 - 10, image: `assets/chance/7.jpg`, opacity: '1', order: 8 },
    { id: 8, y: 39 * 9 - 10, image: `assets/chance/8.jpg`, opacity: '1', order: 9 },
    { id: 9, y: 39 * 10 - 10, image: `assets/chance/9.jpg`, opacity: '1', order: 10 },
    { id: 10, y: 39 * 11 - 10, image: `assets/chance/10.jpg`, opacity: '1', order: 11 },
    { id: 11, y: 39 * 12 - 10, image: `assets/chance/11.jpg`, opacity: '1', order: 12 },
    { id: 12, y: 39 * 13 - 10, image: `assets/chance/12.jpg`, opacity: '1', order: 13 },
    { id: 13, y: 39 * 14 - 10, image: `assets/chance/13.jpg`, opacity: '1', order: 14 },
    { id: 14, y: 39 * 0 - 10, image: `assets/chance/14.jpg`, opacity: '1', order: 0 },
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
            if (item.order === 2) {
              this.currentId = item.id;
            }
            item.order--;
            item.y = 39 * item.order - 10;
            item.opacity = '1';
          } else {
            item.order = 13;
            item.y = 39 * 12 - 10;
            item.opacity = '0';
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
