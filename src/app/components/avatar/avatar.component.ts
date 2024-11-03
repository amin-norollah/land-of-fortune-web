import { Component, Input } from '@angular/core';
import { BaseDialogComponent } from '../../shared/dialogs/base-dialog/base-dialog.component';

@Component({
  selector: 'pr-avatar',
  standalone: true,
  imports: [BaseDialogComponent],
  templateUrl: './avatar.component.html',
  styleUrl: './avatar.component.scss',
})
export class AvatarComponent {
  @Input() image: string = '';
  @Input() imageWidth: string = '70px';

  dialogVisible = false;

  constructor() {}

  /**
   *
   */
  openSelectAvatar() {
    this.dialogVisible = true;
  }
}
