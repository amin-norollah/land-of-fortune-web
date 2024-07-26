import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';

@Component({
  selector: 'pr-base-dialog',
  standalone: true,
  imports: [CommonModule, DialogModule, ButtonModule],
  templateUrl: './base-dialog.component.html',
  styleUrl: './base-dialog.component.scss',
})
export class BaseDialogComponent {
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

  @Input() colors: string[] = [];
  @Input() image: string = '';

  backgroundColor: string = '#6c2874';
  backgroundImage: string = 'radial-gradient(circle farthest-corner at 15% 30%, #6c2874 0%, #132b35 100%)';

  ngOnInit(): void {
    if (this.colors.length === 2) {
      this.backgroundColor = this.colors[0];
      this.backgroundImage = `radial-gradient(circle farthest-corner at 15% 30%, ${this.colors[0]} 0%,  ${this.colors[1]} 100%)`;
    }
  }

  onShow() {}

  onHide() {
    this.visibleChange.emit(false);
  }
}
