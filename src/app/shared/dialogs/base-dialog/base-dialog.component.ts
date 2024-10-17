import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ImageBorderComponent } from '../../components/img-border/img-border.component';

@Component({
  selector: 'pr-base-dialog',
  standalone: true,
  imports: [CommonModule, DialogModule, ButtonModule, ImageBorderComponent],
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
  @Output() onShow = new EventEmitter<void>();
  @Output() onHide = new EventEmitter<void>();

  @Input() height?: string;
  @Input() closable: boolean = true;
  @Input() image: string = '';
  @Input() position:
    | 'center'
    | 'top'
    | 'bottom'
    | 'left'
    | 'right'
    | 'topleft'
    | 'topright'
    | 'bottomleft'
    | 'bottomright' = 'bottom';

  backgroundColor: string = '#6c2874';
  backgroundImage: string = 'radial-gradient(circle farthest-corner at 15% 30%, #6c2874 0%, #132b35 100%)';

  constructor() {
    //To manage the Android phone's back button to close a dialog
    window.addEventListener('popstate', this.handleBackButton.bind(this));
  }

  ngOnInit(): void {}

  ngOnDestroy(): void {
    window.removeEventListener('popstate', this.handleBackButton.bind(this));
  }

  onShown() {
    this.onShow.emit();
  }

  onHidden() {
    this.visibleChange.emit(false);
    this.onHide.emit();
  }

  handleBackButton(event: PopStateEvent) {
    //close the dialog
    this.onHidden();

    //prevent the event from propagating and closing the app or navigating back
    event.preventDefault();
    event.stopPropagation();
  }
}
