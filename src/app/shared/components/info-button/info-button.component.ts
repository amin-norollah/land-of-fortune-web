import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InfoDialogComponent } from '../../dialogs/info-dialog/info-dialog.component';

@Component({
  selector: 'pr-info-button',
  standalone: true,
  imports: [ButtonModule, InfoDialogComponent],
  templateUrl: './info-button.component.html',
  styleUrl: './info-button.component.scss',
})
export class InfoButtonComponent {
  @Input() top: string = '0.3rem';
  @Input() height: string = '85%';

  @Input() image: string = '';
  @Input() translateKey: string = '';
  @Output() click = new EventEmitter<MouseEvent>();

  dialogVisible = false;

  onClicked(event: MouseEvent) {
    this.click.emit(event);
    this.dialogVisible = true;
  }
}
