import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InfoDialogComponent } from '../../shared/dialogs/info-dialog/info-dialog.component';

@Component({
  selector: 'pr-info-button',
  standalone: true,
  imports: [ButtonModule, InfoDialogComponent],
  templateUrl: './info-button.component.html',
  styleUrl: './info-button.component.scss',
})
export class InfoButtonComponent {
  @Input() top: string = '0.3rem';
  @Output() click = new EventEmitter<void>();

  dialogVisible = false;

  onClicked() {
    this.click.emit();
    this.dialogVisible = true;
  }
}
